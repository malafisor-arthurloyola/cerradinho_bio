type BatteryTarget = {
  battery: number | null;
  batteryFault: boolean;
  batteryLatched?: boolean;
};

type BatteryMessage = Record<string, unknown>;

const batteryKeys = ['bateria_pct', 'battery_pct', 'battery_sim_pct'] as const;
const owns = (message: BatteryMessage, key: string) =>
  Object.prototype.hasOwnProperty.call(message, key);

// Aplica somente mensagens que trazem o contrato de bateria. Ausência explícita
// vira indisponível; valores fora de 0..100 nunca são corrigidos silenciosamente.
export function applyBatteryTelemetry(target: BatteryTarget, message: BatteryMessage) {
  const batteryKey = batteryKeys.find(key => owns(message, key));
  const hasSensorState = owns(message, 'bateria_sensor_ok');
  if (!batteryKey && !hasSensorState) return false;

  const raw = batteryKey ? message[batteryKey] : null;
  const sensorOk = hasSensorState ? message.bateria_sensor_ok : null;
  const sourceDisabled = owns(message, 'bateria_origem') && message.bateria_origem === null;
  const valid = typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 100 &&
                sensorOk !== false;

  if (valid) {
    target.battery = raw;
    target.batteryFault = false;
    if (raw < 20) target.batteryLatched = true;
    if (raw > 25) target.batteryLatched = false;
    return true;
  }

  target.battery = null;
  target.batteryFault = (sensorOk === false && !sourceDisabled) ||
                        (raw !== null && raw !== undefined);
  return true;
}
