// Encerramento forçado pelo painel ainda sem confirmação da placa.
// A placa pode ter executado o comando e a resposta ter se perdido; por isso não afirmamos o estado.
// Enquanto o último sinal da placa for anterior ao encerramento forçado, mostramos o aviso de pendência.
// O próximo status do broker corrige o estado (ver mergeFromBroker).
export function forcedCloseUnconfirmed(a: { forcedCloseAt?: string; lastSignalAt?: string | null }): boolean {
  if (!a.forcedCloseAt) return false;
  if (!a.lastSignalAt) return true; // nenhum sinal após o encerramento
  return Date.parse(a.lastSignalAt) < Date.parse(a.forcedCloseAt);
}
