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

/**
 * Chave do alarme (ativo + motivo), igual em todos os painéis: a placa descarta o comando com a mesma chave dentro de
 * 2 min. A deduplicação fica na placa porque é o único ponto que recebe os comandos um de cada vez (atômico) e só conta
 * o que de fato chegou: se o comando de um painel se perde, o de outro ainda toca. FNV-1a de 32 bits, 8 caracteres hex.
 */
export function alarmKey(assetId: string, reason: string): string {
  let h = 0x811c9dc5;
  for (const ch of `${assetId}|${reason}`) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}
