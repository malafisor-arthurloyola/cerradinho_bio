/** Intervalo mínimo entre dois alarmes no buzzer: a posição do GNSS oscila e não deve apitar em sequência. */
export const ALARM_MIN_GAP_MS = 120_000;

/** Pura: pode enviar agora? */
export function canSendAlarm(now: number, last: number, gap = ALARM_MIN_GAP_MS): boolean {
  return last === 0 || now - last >= gap;
}
