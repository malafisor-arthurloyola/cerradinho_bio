type BatteryTarget = {
  battery: number | null;
  batteryFault: boolean;
  batteryLatched?: boolean;
};

type BatteryMessage = Record<string, unknown>;

export type BatteryTelemetryResult = {
  applied: boolean;
  lowTransition: boolean;
  recovered: boolean;
};

const batteryKeys = ['bateria_pct', 'battery_pct', 'battery_sim_pct'] as const;
const owns = (message: BatteryMessage, key: string) =>
  Object.prototype.hasOwnProperty.call(message, key);

// Aplica somente mensagens que trazem um estado conclusivo da bateria. Eventos
// legados podem carregar battery_sim_pct:null sem informar o sensor; isso não
// deve apagar a última leitura nem uma falha já conhecida.
export function applyBatteryTelemetry(target: BatteryTarget, message: BatteryMessage) {
  const batteryKey = batteryKeys.find(key => owns(message, key));
  const hasSensorState = owns(message, 'bateria_sensor_ok');
  const hasSourceState = owns(message, 'bateria_origem');
  const unchanged = {applied: false, lowTransition: false, recovered: false};
  if (!batteryKey && !hasSensorState && !hasSourceState) return unchanged;

  const raw = batteryKey ? message[batteryKey] : undefined;
  const sensorOk = hasSensorState ? message.bateria_sensor_ok : undefined;
  const sourceDisabled = hasSourceState && message.bateria_origem === null;

  // Sensor confirmado como saudável, mas sem porcentagem, é uma mensagem
  // incompleta: preserve a leitura anterior até chegar um valor conclusivo.
  if (sensorOk === true && (raw === null || raw === undefined)) return unchanged;

  // Campo nulo isolado aparece nos eventos do firmware. Sem estado do sensor ou
  // da origem, ele não representa uma nova leitura indisponível.
  if ((raw === null || raw === undefined) && !hasSensorState && !hasSourceState) return unchanged;

  if (sourceDisabled) {
    target.battery = null;
    target.batteryFault = false;
    return {applied: true, lowTransition: false, recovered: false};
  }

  const valid = typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 && raw <= 100 &&
                sensorOk !== false;

  if (valid) {
    const wasLatched = target.batteryLatched === true;
    target.battery = raw;
    target.batteryFault = false;
    if (raw < 20) target.batteryLatched = true;
    if (raw > 25) target.batteryLatched = false;
    const isLatched = target.batteryLatched === true;
    return {
      applied: true,
      lowTransition: !wasLatched && isLatched,
      recovered: wasLatched && !isLatched,
    };
  }

  target.battery = null;
  target.batteryFault = sensorOk === false || (raw !== null && raw !== undefined);
  return {applied: true, lowTransition: false, recovered: false};
}
