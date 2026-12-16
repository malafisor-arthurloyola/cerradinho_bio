import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { skipsLogin } from '@/auth/access';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined;

const semLogin = skipsLogin(import.meta.env.VITE_SEM_LOGIN as string | undefined, import.meta.env.DEV, import.meta.env.MODE);

/** Cliente do banco compartilhado; nulo sem as variáveis ou rodando sem login (aí tudo fica só no navegador). */
export const supabase: SupabaseClient | null = url && key && !semLogin ? createClient(url, key, { realtime: { params: { eventsPerSecond: 10 } } }) : null;
