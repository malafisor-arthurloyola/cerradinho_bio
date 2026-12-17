import { mqttActive } from './hybrid';
import { getHybridDevice } from './hybrid';
import type { AlarmRequest } from './types';
import { isObserver } from './observer';
import { alarmKey, deliverAlarm, pastStartupGrace } from './alarmGap';
import { makeCommandId } from '@/services/cmdContract';

// Último alarme confirmado por placa (deviceId): o intervalo mínimo vale para cada placa, não para o painel todo.
const lastByDevice = new Map<string, number>();
let attemptSeq = 0;
const startedAt = Date.now();

// Pedidos já publicados neste navegador: o mesmo pedido nunca sai duas vezes.
const sent = new Set<string>();

/**
 * Envia o comando `alarme` ao dispositivo (buzzer por alguns segundos) em `guaratracking/<device_id>/cmd`, com o
 * `device_id` do dispositivo acompanhado (o escolhido no painel, ou o que falou por último). Só publica no modo MQTT ou
 * no híbrido e com o broker conectado; fora disso o pedido fica registrado no histórico do ativo.
 */
export async function sendAlarm(req: AlarmRequest): Promise<'enviado' | 'registrado'> {
  if (isObserver || !mqttActive()) return 'registrado'; // o observador nunca publica no cmd
  if ((import.meta as { env?: Record<string, string | undefined> }).env?.VITE_ALARME_AUTOMATICO === '0') return 'registrado'; // opção de configuração: 0 só registra no histórico, sem enviar à placa
  if (sent.has(req.id)) return 'enviado';
  sent.add(req.id);
  if (!pastStartupGrace(Date.now(), startedAt)) return 'registrado'; // painel recém-aberto: só fica no histórico
  try {
    const { mqttApi } = await import('@/services/mqtt');
    const { pickDevice } = await import('./devicePosition');
    const snap = await mqttApi.snapshot();
    // A placa do próprio ativo (dados reais: o ativo DEVICE-… é a placa); sem isso o alarme de um ativo tocaria na placa acompanhada.
    const own = snap.assets.find(a => a.id === req.assetId)?.tag || undefined;
    const deviceId = getHybridDevice() ?? own ?? pickDevice(snap.assets)?.tag ?? undefined;
    if (!deviceId) return 'registrado';
    // `chave`: a placa descarta o mesmo alarme vindo de outro painel (ver alarmKey).
    // Uma tentativa: publica e espera a resposta da placa (executado, inclusive "duplicado"). Falha de publicação,
    // recusa ou sem resposta em 12 s contam como falha, e o deliverAlarm tenta de novo.
    const send = async () => {
      try {
        // Id novo a cada tentativa (único mesmo no mesmo milissegundo): a resposta da placa volta com ele.
        const raw = JSON.stringify({ id: makeCommandId('al', Date.now(), ++attemptSeq), acao: 'alarme', segundos: req.seconds, chave: alarmKey(req.assetId, req.reason) });
        const rec = await mqttApi.command({ deviceId, assetId: req.assetId, type: 'raw', payload: { raw }, scenario: 'normal' });
        const until = Date.now() + 12000;
        while (Date.now() < until) {
          const cur = (await mqttApi.snapshot()).commands?.find(c => c.id === rec.id);
          if (cur?.status === 'executed') return 'ok' as const;
          if (cur && cur.status !== 'created' && cur.status !== 'published' && cur.status !== 'received') return 'falhou' as const;
          await new Promise(r => setTimeout(r, 400));
        }
        return 'falhou' as const;
      } catch (e) {
        console.warn('[alarme] não foi possível publicar no cmd', e);
        return 'falhou' as const;
      }
    };
    const result = await deliverAlarm(deviceId, lastByDevice, { now: () => Date.now(), wait: ms => new Promise(r => setTimeout(r, ms)), send });
    return result === 'enviado' ? 'enviado' : 'registrado';
  } catch (e) {
    console.warn('[alarme] não foi possível publicar no cmd', e);
    return 'registrado';
  }
}
