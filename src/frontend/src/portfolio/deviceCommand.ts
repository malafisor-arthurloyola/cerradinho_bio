// Comandos do painel à placa (modo dados reais): abrir ciclo, NF de remessa, NF de retorno e encerrar. A placa responde
// em cmd/resposta; o resultado vira uma frase para a tela. Sem React nem rede aqui: a parte de rede usa o gateway MQTT.
import type { CommandStatus, CommandType } from '@/services/types';

export type DeviceCmdType = Extract<CommandType, 'open' | 'remittance' | 'return_nf' | 'close'>;
export type CmdOutcome = { state: 'enviando' | 'ok' | 'recusado' | 'sem_resposta' | 'erro'; message: string };

export const CMD_LABEL: Record<DeviceCmdType, string> = {
  open: 'Abrir ciclo',
  remittance: 'NF de remessa',
  return_nf: 'NF de retorno',
  close: 'Encerrar ciclo',
};

// Motivos de recusa que o firmware devolve em `erro` ou `motivo`.
const REASON: Record<string, string> = {
  ciclo_ativo: 'já existe um ciclo ativo na placa',
  sem_ciclo_ativo: 'a placa não tem ciclo ativo',
  dispositivo_desligado: 'a placa está desligada',
  lacre_aberto: 'o lacre está aberto',
  nf_retorno_ausente: 'falta a NF de retorno',
  encerramento_recusado: 'a placa recusou o encerramento',
};

/** Pura: transforma o estado do comando e a resposta da placa numa frase para a tela. */
export function describeCommand(type: DeviceCmdType, rec: { status: CommandStatus; responseText?: string }): CmdOutcome {
  const label = CMD_LABEL[type];
  if (rec.status === 'executed') return { state: 'ok', message: type === 'remittance' ? 'NF registrada na placa.' : `${label}: a placa confirmou.` };
  if (rec.status === 'refused') {
    let why = '';
    try {
      const j = JSON.parse(rec.responseText ?? '{}') as { erro?: string; motivo?: string };
      const code = j.motivo ?? j.erro ?? '';
      why = REASON[code] ?? code;
    } catch { /* resposta sem JSON */ }
    return { state: 'recusado', message: `${label}: a placa recusou${why ? ` (${why})` : ''}.` };
  }
  if (rec.status === 'timeout' || rec.status === 'expired') return { state: 'sem_resposta', message: `${label}: a placa não respondeu em 10 s. Confira se ela está online antes de repetir.` };
  return { state: 'enviando', message: `${label}: enviado, aguardando a resposta da placa...` };
}

/** Envia o comando ao dispositivo do ativo e acompanha a resposta até ela chegar (ou 12 s). */
export async function sendDeviceCommand(type: DeviceCmdType, asset: { id: string; tag: string | null }, nf?: string, onUpdate?: (o: CmdOutcome) => void): Promise<CmdOutcome> {
  try {
    const { mqttApi } = await import('@/services/mqtt');
    const sent = await mqttApi.command({ deviceId: asset.tag ?? undefined, assetId: asset.id, type, payload: nf ? { nf } : {}, scenario: 'normal' });
    let out = describeCommand(type, sent);
    onUpdate?.(out);
    const until = Date.now() + 12000;
    while (out.state === 'enviando' && Date.now() < until) {
      await new Promise(r => setTimeout(r, 400));
      const rec = (await mqttApi.snapshot()).commands?.find(c => c.id === sent.id);
      if (rec) { out = describeCommand(type, rec); onUpdate?.(out); }
    }
    return out;
  } catch (e) {
    const out: CmdOutcome = { state: 'erro', message: e instanceof Error ? e.message : 'Não foi possível enviar o comando.' };
    onUpdate?.(out);
    return out;
  }
}
