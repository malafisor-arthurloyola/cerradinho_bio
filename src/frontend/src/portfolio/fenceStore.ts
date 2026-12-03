import { useCallback, useEffect, useState } from 'react';
import type { Fence } from './geofence';

/** Onde as cercas ficam guardadas. Trocar a implementação (por exemplo, Supabase) não muda a interface do mapa. */
export interface FenceStore {
  load(): Promise<Fence[]>;
  save(fences: Fence[]): Promise<void>;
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

export function useFences(store: FenceStore = localFenceStore) {
  const [fences, setLocal] = useState<Fence[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    store.load().then(f => alive && setLocal(f), () => alive && setError('Não foi possível carregar as cercas.'));
    return () => {
      alive = false;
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
