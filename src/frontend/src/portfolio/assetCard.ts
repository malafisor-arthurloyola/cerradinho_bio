import { stageLabel } from './logic.ts';
import type { PortfolioAsset } from './types';

const SEAL: Record<string, string> = { integro: 'íntegro', violado: 'violado', autorizado: 'aberto com autorização', sem_lacre: 'sem lacre' };

const ago = (iso: string | null | undefined, now = Date.now()) => {
  const t = iso ? Date.parse(iso) : NaN;
  if (!Number.isFinite(t)) return '—';
  const s = Math.max(0, Math.round((now - t) / 1000));
  return s < 90 ? `há ${s} s` : s < 5400 ? `há ${Math.round(s / 60)} min` : `há ${Math.round(s / 3600)} h`;
};

/** Cartão do ativo para o mapa: resumo (etapa, lacre, NF, bateria, último sinal, posição) e o botão que abre a ficha. */
export function buildAssetCard(a: PortfolioAsset, onOpen: (id: string) => void, onNew?: (id: string) => void): HTMLElement {
  const box = document.createElement('div');
  box.className = 'map-pop';
  const title = document.createElement('strong');
  title.textContent = a.name;
  box.append(title);
  if (onNew) {
    const tag = document.createElement('div');
    tag.className = 'map-pop-idle';
    tag.textContent = 'Placa ligada, ainda sem envio';
    box.append(tag);
  }
  const rows: [string, string][] = [
    ['Etapa', onNew ? 'sem envio' : stageLabel(a.stage)],
    ['Lacre', SEAL[a.seal] ?? String(a.seal)],
    ['NF de remessa', a.remittance?.number ?? 'sem NF'],
    ['Bateria', a.battery === null || a.battery === undefined ? '—' : `${Math.round(a.battery)}%`],
    ['Último sinal', ago(a.lastSignalAt)],
    ['Posição', a.position ? `${a.position.lat.toFixed(5)}, ${a.position.lng.toFixed(5)} (${ago(a.position.at)})` : 'sem posição'],
  ];
  const dl = document.createElement('dl');
  dl.className = 'map-pop-card';
  for (const [k, v] of rows) {
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    dl.append(dt, dd);
  }
  box.append(dl);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary';
  btn.textContent = 'Ver etapa do ativo';
  btn.onclick = () => onOpen(a.id);
  if (onNew) {
    // Placa sem envio: o passo seguinte é cadastrar o envio dela; a ficha continua acessível.
    btn.textContent = 'Criar envio com esta placa';
    btn.onclick = () => onNew(a.id);
    const see = document.createElement('button');
    see.type = 'button';
    see.className = 'btn btn-ghost';
    see.textContent = 'Ver ficha da placa';
    see.onclick = () => onOpen(a.id);
    box.append(btn, see);
    return box;
  }
  box.append(btn);
  return box;
}

/** Ativo que vem da placa: o código interno (`DEVICE-…`) não diz nada para quem lê a lista. */
export const isBoardAsset = (a: Pick<PortfolioAsset, 'id'>) => a.id.startsWith('DEVICE-');
/** Linha de apoio das listas: o código do ativo, ou "Placa <identificação>" no ativo que vem da placa (cada placa tem a sua). */
export const refLabel = (a: Pick<PortfolioAsset, 'id' | 'tag'>, extra: string) =>
  `${isBoardAsset(a) ? `Placa ${a.tag || a.id.replace(/^DEVICE-/, '').toLowerCase()}` : a.id} · ${extra}`;
