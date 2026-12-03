import {beforeEach, describe, expect, it} from 'vitest';
import {__mqttBatteryTest as mqtt} from '../src/services/mqtt';

const status = (value: number | null) => ({
  device_id: 'guara-001',
  bateria_pct: value,
  bateria_sensor_ok: value !== null,
  bateria_origem: 'potenciometro_gpio34',
});

const state = () => mqtt.snapshot();
const batteryAlerts = () => state().alerts.filter(alert => alert.kind === 'battery');

describe('Alertas de bateria recebidos pelo MQTT', () => {
  beforeEach(() => mqtt.reset());

  it('preserva a falha de leitura após um evento genérico', () => {
    mqtt.receiveStatus({...status(null), bateria_sensor_ok: false});
    mqtt.receiveEvent({type: 'location_sample', battery_sim_pct: null});

    expect(state().assets[0].battery).toBeNull();
    expect(state().assets[0].batteryFault).toBe(true);
  });

  it('só reabre um alerta resolvido depois do rearme acima de 25%', () => {
    mqtt.receiveStatus(status(19));
    expect(batteryAlerts()).toHaveLength(1);
    mqtt.resolveBatteryAlert();

    mqtt.receiveStatus(status(19));
    mqtt.receiveStatus(status(20));
    expect(batteryAlerts()).toHaveLength(1);
    expect(batteryAlerts()[0].status).toBe('resolved');

    mqtt.receiveStatus(status(26));
    mqtt.receiveStatus(status(19));
    expect(batteryAlerts()).toHaveLength(2);
    expect(batteryAlerts().filter(alert => alert.status === 'open')).toHaveLength(1);
  });

  it('ignora um evento atrasado sem substituir a leitura atual nem abrir alerta falso', () => {
    mqtt.receiveStatus(status(60), '2026-12-02T12:05:00.000Z');
    mqtt.receiveEvent({
      type: 'location_sample',
      battery_sim_pct: 18,
      occurred_at: '2026-12-02T12:00:00.000Z',
    }, '2026-12-02T12:06:00.000Z');
    mqtt.receiveEvent({
      type: 'BATERIA_BAIXA',
      battery_sim_pct: 18,
      occurred_at: '2026-12-02T12:00:00.000Z',
    }, '2026-12-02T12:06:01.000Z');

    expect(state().assets[0].battery).toBe(60);
    expect(state().assets[0].batteryLatched).toBe(false);
    expect(batteryAlerts()).toHaveLength(0);
  });

  it('ignora falha de sensor atrasada quando já existe leitura válida mais nova', () => {
    mqtt.receiveStatus(status(60), '2026-12-02T12:05:00.000Z');
    mqtt.receiveEvent({
      type: 'SENSOR_BATERIA_FALHA',
      occurred_at: '2026-12-02T12:00:00.000Z',
    }, '2026-12-02T12:06:00.000Z');

    expect(state().assets[0].battery).toBe(60);
    expect(state().assets[0].batteryFault).toBe(false);
  });
});
