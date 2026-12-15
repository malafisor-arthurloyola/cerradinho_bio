import { useId, type ReactNode } from 'react';

/** "?" em um círculo: explica um termo ao passar o mouse, focar com o teclado ou tocar. */
export function InfoTip({ about, children }: { about: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className="tip">
      <button type="button" className="tip-btn" aria-label={`O que é ${about}?`} aria-describedby={id}>?</button>
      <span role="tooltip" id={id} className="tip-box">{children}</span>
    </span>
  );
}

export const TIPS = {
  om: 'Ordem de Manutenção: o número que o SAP gera quando o PCM abre o serviço, por exemplo OM-0012345. Sem o número em mãos, dá para seguir sem ele nesta placa.',
  patrimonio: 'Número da plaqueta de patrimônio colada no equipamento, ou o código interno da usina.',
  nfRemessa: 'Nota fiscal que acompanha o ativo na ida para a oficina. Quem emite é o Fiscal, depois deste envio.',
  prazoFiscal: 'Tempo que o ativo pode ficar fora antes de o ICMS suspenso na remessa ser cobrado.',
  prazoReparo: 'Dias que a oficina prometeu para consertar, contados da chegada lá. É por esse prazo que o painel avisa o atraso. Não é o prazo fiscal.',
  tag: 'A TAG é a placa rastreadora presa no ativo. O lacre é o fio que avisa se alguém a retirar.',
  cerca: 'Área desenhada no mapa. Quando o GNSS do ativo entra ou sai dela, a etapa muda sozinha.',
} as const;
