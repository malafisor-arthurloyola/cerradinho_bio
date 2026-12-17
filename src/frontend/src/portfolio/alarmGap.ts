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

/** Resultado de uma tentativa de envio à placa: `ok` só quando a placa respondeu (executado ou "duplicado"). */
export type AlarmAttempt = 'ok' | 'falhou';
export type AlarmDeps = { now: () => number; wait: (ms: number) => Promise<void>; send: () => Promise<AlarmAttempt> };

/**
 * Envia um alarme a uma placa respeitando o intervalo mínimo **daquela placa** (`lastByDevice`, por `deviceId`): um alarme
 * da placa A não segura o da placa B. O intervalo só começa a contar depois de um envio confirmado; se a tentativa falhar,
 * tenta de novo nos tempos de `retries` e, se todas falharem, não marca a placa, para o próximo alarme poder sair.
 */
export async function deliverAlarm(deviceId: string, lastByDevice: Map<string, number>, deps: AlarmDeps, retries = [5000, 15000]): Promise<'enviado' | 'registrado' | 'falhou'> {
  for (let attempt = 0; ; attempt++) {
    if (!canSendAlarm(deps.now(), lastByDevice.get(deviceId) ?? 0)) return 'registrado'; // alarme recente nesta placa
    if ((await deps.send()) === 'ok') {
      lastByDevice.set(deviceId, deps.now());
      return 'enviado';
    }
    if (attempt >= retries.length) return 'falhou';
    await deps.wait(retries[attempt]);
  }
}
