// Encerramento forçado pelo painel ainda sem confirmação da placa.
// A placa pode ter executado o comando e a resposta ter se perdido; por isso não afirmamos o estado.
// A pendência é o próprio `forcedCloseAt`: o mergeFromBroker o mantém enquanto o status cru do broker ainda mostra o ciclo
// ativo e o remove quando a placa confirma o encerramento. Um status qualquer da placa, com o ciclo ainda ativo, não confirma.
export const forcedCloseUnconfirmed = (a: { forcedCloseAt?: string }): boolean => !!a.forcedCloseAt;
