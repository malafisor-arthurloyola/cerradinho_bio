import { mqttActive } from './hybrid';
import { getHybridDevice } from './hybrid';
import type { AlarmRequest } from './types';
import { isObserver } from './observer';
import { alarmKey, canSendAlarm, pastStartupGrace } from './alarmGap';

let lastSentAt = 0;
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
  if (!canSendAlarm(Date.now(), lastSentAt)) return 'registrado'; // alarme recente: só fica no histórico
  lastSentAt = Date.now();
  try {
    const { mqttApi } = await import('@/services/mqtt');
    const { pickDevice } = await import('./devicePosition');
    const snap = await mqttApi.snapshot();
    // A placa do próprio ativo (dados reais: o ativo DEVICE-… é a placa); sem isso o alarme de um ativo tocaria na placa acompanhada.
    const own = snap.assets.find(a => a.id === req.assetId)?.tag || undefined;
    const deviceId = getHybridDevice() ?? own ?? pickDevice(snap.assets)?.tag ?? undefined;
    // `chave`: a placa descarta o mesmo alarme vindo de outro painel (ver alarmKey).
    const raw = JSON.stringify({ id: req.id.slice(0, 32), acao: 'alarme', segundos: req.seconds, chave: alarmKey(req.assetId, req.reason) });
    await mqttApi.command({ deviceId, assetId: req.assetId, type: 'raw', payload: { raw }, scenario: 'normal' });
    return 'enviado';
  } catch (e) {
    console.warn('[alarme] não foi possível publicar no cmd', e);
    return 'registrado';
  }
}
