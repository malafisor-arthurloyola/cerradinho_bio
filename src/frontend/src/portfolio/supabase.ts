import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

/** Cliente do banco compartilhado; nulo quando as variáveis não existem (aí tudo fica só no navegador). */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key, { realtime: { params: { eventsPerSecond: 10 } } }) : null;
