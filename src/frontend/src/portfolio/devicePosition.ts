import { useEffect, useRef, useState } from 'react';
import { isMqttMode } from '@/services/runtime';
import { getHybridDevice, useHybrid } from './hybrid';
import { getFenceConfirmations, setFenceConfirmations } from './geofence';
import { shouldAskPosition } from './positionPolicy';
import type { Fence } from './geofence';
import { isObserver } from './observer';
import type { PortfolioAsset, SealState } from './types';
import type { Asset } from '@/services/types';
import { isFreshFix, positionsToApply } from './devicePositions';

const KEY = 'guaratracking.ativo-vinculado';

/** Liga (ou desliga, com null) o dispositivo a um ativo; vale neste navegador. Só um ativo por dispositivo. */
export function setLinkedAsset(id: string | null) {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento */
  }
}
export function getLinkedAsset(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** Ativo da carteira ligado ao dispositivo: VITE_MQTT_ASSET_ID, ou o escolhido no navegador, ou o de mesma TAG. */
export function linkedAssetId(assets: PortfolioAsset[], deviceTag: string | undefined): string | null {
  const fromEnv = import.meta.env.VITE_MQTT_ASSET_ID as string | undefined;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    /* sem armazenamento */
  }
  const wanted = fromEnv || saved;
  if (wanted && assets.some(a => a.id === wanted)) return wanted;
  return (deviceTag && assets.find(a => a.tag === deviceTag)?.id) || null;
}

// Instante (ms) da leitura de posição mais recente aplicada ao ativo, vinda do status ou da resposta ao comando `posicao`.
let lastReadingAt = 0;
export const getLastReadingAt = () => lastReadingAt;

const SEAL: Partial<Record<Asset['seal'], SealState>> = { intact: 'integro', violated: 'violado' };

/**
 * Dispositivo que o painel acompanha: o escolhido no painel, depois o do `VITE_MQTT_DEVICE_ID` do .env.local e, por último,
 * o que falou por último (ignora o espaço reservado sem sinal). Com vários dispositivos no mesmo broker, o do .env.local
 * não é trocado por outro que ligue depois.
 */
export function pickDevice(assets: Asset[]): Asset | null {
  const real = assets.filter(a => a.lastContact);
  const wanted = getHybridDevice() || (import.meta.env.VITE_MQTT_DEVICE_ID as string | undefined);
  return (wanted && real.find(a => a.tag === wanted)) || real.sort((a, b) => Date.parse(b.lastContact!) - Date.parse(a.lastContact!))[0] || null;
}

export type DeviceAction =
  | { type: 'position'; id: string; lat: number; lng: number; fences: Fence[]; source: 'dispositivo'; at?: string | null }
  | { type: 'observe_position'; id: string; lat: number; lng: number; at?: string | null }
  | { type: 'device_update'; id: string; seal?: SealState; battery?: number | null; lastSignalAt?: string | null };

/**
 * Com o dashboard no modo MQTT ou no híbrido, lê o que o ESP32 publica e aplica ao ativo ligado a ele: a posição
 * (mesma ação `position` da simulação, para a cerca mudar a etapa), o lacre (íntegro ou violado) e a bateria.
 */
export function useDevicePosition(assets: PortfolioAsset[], fences: Fence[], dispatch: (a: DeviceAction) => void) {
  const hybrid = useHybrid();
  const latest = useRef({ assets, fences });
  latest.current = { assets, fences };
  const seen = useRef({ pos: '', seal: '', battery: '', contact: '' });
  const others = useRef(new Map<string, string>()); // posição já aplicada das demais placas, por ativo
  useEffect(() => {
    if (!isMqttMode && !hybrid) return;
    // Dados reais do dispositivo: a posição chega a cada ~15 s (comando `posicao`) ou 60 s (status), então por padrão 2 leituras
    // seguidas confirmam a cerca, a menos que a pessoa tenha escolhido outra coisa no painel.
    try {
      if (localStorage.getItem('guaratracking.leituras-cerca') === null && getFenceConfirmations() > 2) setFenceConfirmations(2);
    } catch {
      /* sem armazenamento */
    }
    let alive = true;
    let lastAsk = 0;
    let lastFreshReplyAt = 0;
    const tick = async () => {
      try {
        const { mqttApi } = await import('@/services/mqtt');
        const snap = await mqttApi.snapshot();
        const dev = pickDevice(snap.assets);
        if (!alive) return;
        // As demais placas do broker também passam pelo motor da cerca (só no modo dados reais, em que cada placa é um ativo):
        // a cerca vale para todas, sem configurar o .env.local. Pedido de posição e lacre/bateria seguem só para a acompanhada.
        if (isMqttMode) {
          for (const o of positionsToApply(snap.assets, latest.current.assets, others.current, dev?.tag)) {
            others.current.set(o.id, o.stamp);
            dispatch(isObserver ? { type: 'observe_position', id: o.id, lat: o.lat, lng: o.lng, at: o.at } : { type: 'position', id: o.id, lat: o.lat, lng: o.lng, fences: latest.current.fences, source: 'dispositivo', at: o.at });
          }
        }
        if (!dev) return;
        const id = linkedAssetId(latest.current.assets, dev.tag);
        if (!id) return;
        const s = seen.current;
        // Leitura rápida: o firmware só manda a posição no status (a cada 60 s); o comando `posicao` a devolve na hora.
        // Cada resposta com posição atual conta como uma leitura (mesmo sem a lat/lng mudar).
        if (shouldAskPosition({ observer: isObserver, fastOn: fastPositionOn(), connection: dev.connection, gnss: dev.gnss, now: Date.now(), lastAsk, lastFreshReplyAt, fastMs: POSITION_EVERY_MS, slowMs: POSITION_SLOW_MS })) {
          lastAsk = Date.now();
          void mqttApi.requestPosition(dev.tag);
        }
        for (const r of mqttApi.takePositionReplies()) {
          const m = r.message as Record<string, unknown>;
          const lat = typeof m.latitude === 'number' ? m.latitude : null;
          const lng = typeof m.longitude === 'number' ? m.longitude : null;
          const idade = typeof m.idade_s === 'number' ? m.idade_s : null;
          if (r.deviceId !== dev.tag || m.posicao !== 'atual' || lat === null || lng === null || idade === null || idade > 45) continue;
          lastReadingAt = Math.max(lastReadingAt, Date.parse(r.at) - idade * 1000);
          lastFreshReplyAt = Date.now();
          const at = new Date(Date.parse(r.at) - idade * 1000).toISOString();
          // O observador vê as respostas aos pedidos do painel motor, mas só move o ponto (sem cercas).
          dispatch(isObserver ? { type: 'observe_position', id, lat, lng, at } : { type: 'position', id, lat, lng, fences: latest.current.fences, source: 'dispositivo', at });
        }
        const pos = dev.position;
        if (pos && typeof pos.lat === 'number' && typeof pos.lng === 'number' && isFreshFix(pos.at, Date.now())) {
          const stamp = `${id}|${pos.lat},${pos.lng},${pos.at ?? ''}`;
          if (stamp !== s.pos) {
            s.pos = stamp;
            if (pos.at) lastReadingAt = Math.max(lastReadingAt, Date.parse(pos.at));
            dispatch(isObserver ? { type: 'observe_position', id, lat: pos.lat, lng: pos.lng, at: pos.at } : { type: 'position', id, lat: pos.lat, lng: pos.lng, fences: latest.current.fences, source: 'dispositivo', at: pos.at });
          }
        }
        // Lacre, bateria e último contato: só se mudaram desde a última leitura aplicada a este ativo.
        const seal = SEAL[dev.seal];
        const update: { seal?: SealState; battery?: number | null; lastSignalAt?: string | null } = {};
        if (seal && `${id}|${seal}` !== s.seal) { s.seal = `${id}|${seal}`; update.seal = seal; }
        const battery = typeof dev.battery === 'number' ? Math.round(dev.battery) : null;
        if (battery !== null && `${id}|${battery}` !== s.battery) { s.battery = `${id}|${battery}`; update.battery = battery; }
        if (dev.lastContact && `${id}|${dev.lastContact}` !== s.contact) { s.contact = `${id}|${dev.lastContact}`; update.lastSignalAt = dev.lastContact; }
        if (Object.keys(update).length) dispatch({ type: 'device_update', id, ...update });
      } catch {
        /* sem broker: tenta de novo no próximo ciclo */
      }
    };
    const t = setInterval(tick, 2000); // cada status novo conta como uma leitura para a confirmação de 3 leituras seguidas
    void tick();
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [dispatch, hybrid]);
}

export const POSITION_EVERY_MS = 15000; // intervalo entre pedidos de posição com fix
export const POSITION_SLOW_MS = 60000; // intervalo sem fix (só para descobrir quando o fix volta)
/** Pedir a posição ao dispositivo (15 s com fix, 60 s sem fix). Desligar: localStorage guaratracking.posicao-rapida = 0. */
export function fastPositionOn(): boolean {
  try {
    return localStorage.getItem('guaratracking.posicao-rapida') !== '0';
  } catch {
    return true;
  }
}

export type DeviceSignal = {
  mode: 'demo' | 'mqtt';
  broker: boolean; // o dashboard está conectado ao broker
  connection: string; // o dispositivo está online no broker
  lastContact: string | null;
  position: { lat: number; lng: number; at: string | null; label: string } | null;
  tag: string | null;
  seal: Asset['seal'] | null;
  battery: number | null;
  devices: string[]; // dispositivos que já falaram no broker
};
const IDLE: DeviceSignal = { mode: 'demo', broker: false, connection: 'unknown', lastContact: null, position: null, tag: null, seal: null, battery: null, devices: [] };

/** Lê, de segundo em segundo, o sinal do dispositivo (modo MQTT ou híbrido): broker, conexão, último contato, posição, lacre e bateria. */
export function useDeviceSignal(): DeviceSignal {
  const hybrid = useHybrid();
  const active = isMqttMode || hybrid;
  const [sig, setSig] = useState<DeviceSignal>({ ...IDLE, mode: active ? 'mqtt' : 'demo' });
  useEffect(() => {
    if (!active) {
      setSig(IDLE);
      return;
    }
    let alive = true;
    const tick = async () => {
      try {
        const { mqttApi } = await import('@/services/mqtt');
        const snap = await mqttApi.snapshot();
        const d = pickDevice(snap.assets);
        const devices = snap.assets.filter(a => a.lastContact).map(a => a.tag).filter(Boolean);
        if (alive) setSig({ mode: 'mqtt', broker: mqttApi.isConnected(), connection: d?.connection ?? 'unknown', lastContact: d?.lastContact ?? null, position: d?.position ? { lat: d.position.lat, lng: d.position.lng, at: d.position.at, label: d.position.label } : null, tag: d?.tag ?? null, seal: d?.seal ?? null, battery: d?.battery ?? null, devices });
      } catch {
        if (alive) setSig(x => ({ ...x, mode: 'mqtt', broker: false }));
      }
    };
    const t = setInterval(tick, 1000);
    void tick();
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [active]);
  return sig;
}
