/** Intervalo mínimo entre dois alarmes no buzzer: a posição do GNSS oscila e não deve apitar em sequência. */
export const ALARM_MIN_GAP_MS = 120_000;

/** Pura: pode enviar agora? */
export function canSendAlarm(now: number, last: number, gap = ALARM_MIN_GAP_MS): boolean {
  return last === 0 || now - last >= gap;
}

/** Carência depois de abrir o painel: o estado inicial e a primeira posição ainda estão se acertando. */
export const ALARM_STARTUP_GRACE_MS = 60_000;

/** Pura: passou a carência de abertura do painel? */
export function pastStartupGrace(now: number, startedAt: number, grace = ALARM_STARTUP_GRACE_MS): boolean {
  return now - startedAt >= grace;
}
