import { useEffect, useRef, useState } from 'react';
import { isMqttMode } from '@/services/runtime';
import type { Fence } from './geofence';
import type { PortfolioAsset } from './types';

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

/**
 * Com o dashboard no modo MQTT, lê a posição que o ESP32 publica no status (latitude e longitude) e
 * alimenta a mesma ação `position` da simulação, para a cerca mudar a etapa com a posição real.
 */
export function useDevicePosition(assets: PortfolioAsset[], fences: Fence[], dispatch: (a: { type: 'position'; id: string; lat: number; lng: number; fences: Fence[]; source: 'dispositivo' }) => void) {
  const latest = useRef({ assets, fences });
  latest.current = { assets, fences };
  const seen = useRef('');
  useEffect(() => {
    if (!isMqttMode) return;
    let alive = true;
    const tick = async () => {
      try {
        const { mqttApi } = await import('@/services/mqtt');
        const snap = await mqttApi.snapshot();
        const dev = snap.assets[0];
        const pos = dev?.position;
        if (!alive || !pos || typeof pos.lat !== 'number' || typeof pos.lng !== 'number') return;
        const stamp = `${pos.lat},${pos.lng},${pos.at ?? ''}`;
        if (stamp === seen.current) return;
        const id = linkedAssetId(latest.current.assets, dev.tag);
        if (!id) return;
        seen.current = stamp;
        dispatch({ type: 'position', id, lat: pos.lat, lng: pos.lng, fences: latest.current.fences, source: 'dispositivo' });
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
  }, [dispatch]);
}

export type DeviceSignal = { mode: 'demo' | 'mqtt'; connection: string; lastContact: string | null; position: { lat: number; lng: number; at: string | null; label: string } | null; tag: string | null };

/** Lê, de segundo em segundo, o sinal do dispositivo no modo MQTT: conexão, último contato e última posição. */
export function useDeviceSignal(): DeviceSignal {
  const [sig, setSig] = useState<DeviceSignal>({ mode: isMqttMode ? 'mqtt' : 'demo', connection: 'unknown', lastContact: null, position: null, tag: null });
  useEffect(() => {
    if (!isMqttMode) return;
    let alive = true;
    const tick = async () => {
      try {
        const { mqttApi } = await import('@/services/mqtt');
        const snap = await mqttApi.snapshot();
        const d = snap.assets[0];
        if (alive && d) setSig({ mode: 'mqtt', connection: d.connection, lastContact: d.lastContact, position: d.position ? { lat: d.position.lat, lng: d.position.lng, at: d.position.at, label: d.position.label } : null, tag: d.tag ?? null });
      } catch {
        if (alive) setSig(x => ({ ...x, connection: 'unknown' }));
      }
    };
    const t = setInterval(tick, 1000);
    void tick();
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);
  return sig;
}
