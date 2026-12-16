import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/portfolio/supabase';
import type { Persona } from '@/portfolio/types';
import { opensWithoutLogin, roleOf, skipsLogin } from './access';
import { Login } from './Login';

type Account = { role: Persona; email: string; signOut: () => void };

const AccountContext = createContext<Account | null>(null);
/** Conta conectada; nulo quando o painel roda em desenvolvimento sem banco. */
export const useAccount = () => useContext(AccountContext);

async function signOut() {
  // scope local: sai deste navegador mesmo sem rede. A recarga descarta o estado que estava na memória.
  await supabase?.auth.signOut({ scope: 'local' });
  window.location.assign('/');
}

/** Guarda do painel: sem conta com papel, nada da carteira é montado nem lido do banco. */
export function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const skip = skipsLogin(import.meta.env.VITE_SEM_LOGIN as string | undefined, import.meta.env.DEV, import.meta.env.MODE);
  if (opensWithoutLogin(supabase !== null, import.meta.env.DEV, skip)) return <>{children}</>;
  if (session === undefined) return <main className="login-page"><p role="status">Verificando o acesso…</p></main>;

  const role = roleOf(session?.user);
  if (!session || !role) return <Login noRole={Boolean(session)} onSignOut={() => void signOut()} />;
  return <AccountContext.Provider value={{ role, email: session.user.email ?? '', signOut: () => void signOut() }}>{children}</AccountContext.Provider>;
}
