import { mqttActive } from './hybrid';
import { getHybridDevice } from './hybrid';
import type { AlarmRequest } from './types';

/**
 * Envia o comando `alarme` ao dispositivo (buzzer por alguns segundos) em `guaratracking/<device_id>/cmd`, com o
 * `device_id` do dispositivo acompanhado (o escolhido no painel, ou o que falou por último). Só publica no modo MQTT ou
 * no híbrido e com o broker conectado; fora disso o pedido fica registrado no histórico do ativo.
 */
export async function sendAlarm(req: AlarmRequest): Promise<'enviado' | 'registrado'> {
  if (!mqttActive()) return 'registrado';
  try {
    const { mqttApi } = await import('@/services/mqtt');
    const { pickDevice } = await import('./devicePosition');
    const snap = await mqttApi.snapshot();
    const deviceId = getHybridDevice() ?? pickDevice(snap.assets)?.tag ?? undefined;
    const raw = JSON.stringify({ id: req.id.slice(0, 32), acao: 'alarme', segundos: req.seconds });
    await mqttApi.command({ deviceId, assetId: req.assetId, type: 'raw', payload: { raw }, scenario: 'normal' });
    return 'enviado';
  } catch (e) {
    console.warn('[alarme] não foi possível publicar no cmd', e);
    return 'registrado';
  }
}
