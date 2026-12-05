// Como um aviso aparece na central: prioridade e texto sem o prefixo. Puro, para testar no Node.
export type NoticePriority = 'alta' | 'normal';

export const noticePriority = (text: string): NoticePriority =>
  text.startsWith('ALTA PRIORIDADE') || text.includes('sem NF de remessa') ? 'alta' : 'normal';

export const noticeText = (text: string): string => text.replace(/^ALTA PRIORIDADE:\s*/, '');
