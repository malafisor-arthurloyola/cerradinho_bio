import type { Notice, PortfolioAsset, Supplier } from './types';
import { supabase } from './supabase';

type AssetRow = { id: string; stage: string; data: PortfolioAsset };
type NoticeRow = { id: string; to_persona: Notice['to']; asset_id: string; text: string; read: boolean; at: string };

const toNotice = (r: NoticeRow): Notice => ({ id: r.id, to: r.to_persona, at: r.at, assetId: r.asset_id, text: r.text, read: r.read });
const fromNotice = (n: Notice): NoticeRow => ({ id: n.id, to_persona: n.to, asset_id: n.assetId, text: n.text, read: n.read, at: n.at });

export const remoteEnabled = supabase !== null;

export async function fetchPortfolio(): Promise<{ assets: PortfolioAsset[]; notices: Notice[]; suppliers: Supplier[] | null }> {
  if (!supabase) throw new Error('sem banco');
  const [a, n, o] = await Promise.all([supabase.from('ativos').select('id,stage,data'), supabase.from('avisos').select('*').order('at', { ascending: false }), supabase.from('oficinas').select('id,data')]);
  if (a.error) throw a.error;
  if (n.error) throw n.error;
  // A tabela de oficinas pode ainda não existir em bancos antigos: nesse caso segue com as do cadastro local.
  const suppliers = o.error ? null : (o.data as { id: string; data: Supplier }[]).map(r => r.data);
  return { assets: (a.data as AssetRow[]).map(r => r.data), notices: (n.data as NoticeRow[]).map(toNotice), suppliers };
}

export async function upsertSuppliers(list: Supplier[]) {
  if (!supabase || !list.length) return;
  const { error } = await supabase.from('oficinas').upsert(list.map(s => ({ id: s.id, data: s, updated_at: new Date().toISOString() })));
  if (error) throw error;
}
export async function deleteSuppliers(ids: string[]) {
  if (!supabase || !ids.length) return;
  const { error } = await supabase.from('oficinas').delete().in('id', ids);
  if (error) throw error;
}

export async function upsertAssets(assets: PortfolioAsset[]) {
  if (!supabase || !assets.length) return;
  const { error } = await supabase.from('ativos').upsert(assets.map(a => ({ id: a.id, stage: a.stage, data: a, updated_at: new Date().toISOString() })));
  if (error) throw error;
}
export async function deleteAssets(ids: string[]) {
  if (!supabase || !ids.length) return;
  const { error } = await supabase.from('ativos').delete().in('id', ids);
  if (error) throw error;
}
export async function upsertNotices(list: Notice[]) {
  if (!supabase || !list.length) return;
  const { error } = await supabase.from('avisos').upsert(list.map(fromNotice));
  if (error) throw error;
}
export async function deleteNotices(ids: string[]) {
  if (!supabase || !ids.length) return;
  const { error } = await supabase.from('avisos').delete().in('id', ids);
  if (error) throw error;
}

export type RemoteEvent =
  | { table: 'ativos'; type: 'upsert'; asset: PortfolioAsset }
  | { table: 'ativos'; type: 'delete'; id: string }
  | { table: 'oficinas'; type: 'upsert'; supplier: Supplier }
  | { table: 'oficinas'; type: 'delete'; id: string }
  | { table: 'avisos'; type: 'upsert'; notice: Notice }
  | { table: 'avisos'; type: 'delete'; id: string };

/** Escuta mudanças feitas em outros computadores (Realtime). Devolve a função que cancela. */
export function subscribePortfolio(onEvent: (e: RemoteEvent) => void): () => void {
  if (!supabase) return () => {};
  const ch = supabase
    .channel('carteira')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'ativos' }, p => {
      if (p.eventType === 'DELETE') onEvent({ table: 'ativos', type: 'delete', id: (p.old as { id: string }).id });
      else onEvent({ table: 'ativos', type: 'upsert', asset: (p.new as AssetRow).data });
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'oficinas' }, p => {
      if (p.eventType === 'DELETE') onEvent({ table: 'oficinas', type: 'delete', id: (p.old as { id: string }).id });
      else onEvent({ table: 'oficinas', type: 'upsert', supplier: (p.new as { data: Supplier }).data });
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'avisos' }, p => {
      if (p.eventType === 'DELETE') onEvent({ table: 'avisos', type: 'delete', id: (p.old as { id: string }).id });
      else onEvent({ table: 'avisos', type: 'upsert', notice: toNotice(p.new as NoticeRow) });
    })
    .subscribe();
  return () => void supabase!.removeChannel(ch);
}
