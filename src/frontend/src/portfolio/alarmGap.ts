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

/** Registro compartilhado do último alarme enviado a uma placa por qualquer painel (mensagem retida no broker). */
export type AlarmClaim = { key: string; at: number; painel: string };

/**
 * Pura: este painel pode enviar o alarme `key`? Não, se outro painel já registrou o mesmo alarme (mesmo ativo e mesmo
 * motivo) para esta placa dentro do intervalo mínimo. Assim, com vários painéis abertos, a placa recebe um alarme só.
 */
export function canSendShared(claim: AlarmClaim | null | undefined, key: string, now: number, gap = ALARM_MIN_GAP_MS): boolean {
  if (!claim) return true;
  return !(claim.key === key && now - claim.at >= 0 && now - claim.at < gap);
}
