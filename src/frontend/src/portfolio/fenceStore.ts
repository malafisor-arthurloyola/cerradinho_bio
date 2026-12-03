import { useCallback, useEffect, useState } from 'react';
import type { Fence } from './geofence';
import { supabase } from './supabase';

/** Onde as cercas ficam guardadas. Trocar a implementação (por exemplo, Supabase) não muda a interface do mapa. */
export interface FenceStore {
  load(): Promise<Fence[]>;
  save(fences: Fence[]): Promise<void>;
  /** Avisa quando outro computador muda as cercas. Devolve a função que cancela. */
  subscribe?(onChange: () => void): () => void;
}

const KEY = 'guaratracking.cercas.v1';

export const localFenceStore: FenceStore = {
  async load() {
    try {
      const raw = localStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? (list as Fence[]) : [];
    } catch {
      return [];
    }
  },
  async save(fences) {
    localStorage.setItem(KEY, JSON.stringify(fences));
  },
};

type Row = { id: string; name: string; kind: Fence['kind']; shape: Fence['shape'] };

/** Cercas no banco compartilhado (tabela `cercas`), com Realtime para refletir mudanças de outro computador. */
export const remoteFenceStore: FenceStore = {
  async load() {
    const { data, error } = await supabase!.from('cercas').select('id,name,kind,shape').order('updated_at');
    if (error) throw error;
    // A tabela não tem coluna da oficina: o vínculo viaja dentro do jsonb de `shape`.
    const list = (data as Row[]).map(r => {
      const { supplierId, ...shape } = r.shape as Fence['shape'] & { supplierId?: string };
      return { id: r.id, name: r.name, kind: r.kind, shape: shape as Fence['shape'], ...(supplierId ? { supplierId } : {}) };
    });
    localStorage.setItem(KEY, JSON.stringify(list)); // cache para abrir sem rede
    return list;
  },
  async save(fences) {
    localStorage.setItem(KEY, JSON.stringify(fences));
    const db = supabase!;
    const { data, error } = await db.from('cercas').select('id');
    if (error) throw error;
    const gone = (data as { id: string }[]).map(r => r.id).filter(id => !fences.some(f => f.id === id));
    if (fences.length) {
      const up = await db.from('cercas').upsert(fences.map(f => ({ id: f.id, name: f.name, kind: f.kind, shape: f.supplierId ? { ...f.shape, supplierId: f.supplierId } : f.shape, updated_at: new Date().toISOString() })));
      if (up.error) throw up.error;
    }
    if (gone.length) {
      const del = await db.from('cercas').delete().in('id', gone);
      if (del.error) throw del.error;
    }
  },
  subscribe(onChange) {
    const ch = supabase!.channel('cercas').on('postgres_changes', { event: '*', schema: 'public', table: 'cercas' }, onChange).subscribe();
    return () => void supabase!.removeChannel(ch);
  },
};

/** Banco quando configurado; senão o localStorage. Se o banco falhar ao carregar, a UI cai no cache local. */
export const defaultFenceStore: FenceStore = supabase ? remoteFenceStore : localFenceStore;

export function useFences(store: FenceStore = defaultFenceStore) {
  const [fences, setLocal] = useState<Fence[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    const pull = () =>
      store.load().then(
        f => alive && setLocal(f),
        () => {
          if (!alive) return;
          setError('Sem conexão com o banco: mostrando as cercas deste computador.');
          localFenceStore.load().then(f => alive && setLocal(f));
        },
      );
    pull();
    const stop = store.subscribe?.(pull);
    return () => {
      alive = false;
      stop?.();
    };
  }, [store]);
  const setFences = useCallback(
    (next: Fence[]) => {
      setLocal(next);
      store.save(next).then(() => setError(''), () => setError('Não foi possível salvar as cercas.'));
    },
    [store],
  );
  return { fences, setFences, error };
}
