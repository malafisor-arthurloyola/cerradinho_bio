import { isMqttMode } from '@/services/runtime';
import type { AlarmRequest } from './types';

/**
 * Envia o comando `alarme` ao dispositivo (buzzer por alguns segundos). Só publica no MQTT quando o
 * dashboard está no modo MQTT e conectado; fora disso o pedido fica registrado no histórico do ativo.
 */
export async function sendAlarm(req: AlarmRequest): Promise<'enviado' | 'registrado'> {
  if (!isMqttMode) return 'registrado';
  try {
    const { mqttApi } = await import('@/services/mqtt');
    const raw = JSON.stringify({ id: req.id.slice(0, 32), acao: 'alarme', segundos: req.seconds });
    await mqttApi.command({ assetId: req.assetId, type: 'raw', payload: { raw }, scenario: 'normal' });
    return 'enviado';
  } catch (e) {
    console.warn('[alarme] não foi possível publicar no cmd', e);
    return 'registrado';
  }
}
