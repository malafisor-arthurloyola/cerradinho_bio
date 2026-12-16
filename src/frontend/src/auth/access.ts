import type { Persona } from '@/portfolio/types';

export const ROLES: Persona[] = ['pcm', 'fiscal', 'logistica'];

/** O papel vem de app_metadata, que só quem administra o banco altera (o próprio usuário não consegue). */
export function roleOf(user: { app_metadata?: Record<string, unknown> } | null | undefined): Persona | null {
  const role = user?.app_metadata?.papel;
  return ROLES.find(r => r === role) ?? null;
}

/** O Supabase exige e-mail: quem digita só o nome entra com o domínio do painel. `.test` é reservado, ninguém recebe e-mail nele. */
export const emailOf = (login: string) => {
  const name = login.trim().toLowerCase();
  return name.includes('@') ? name : `${name}@guaratracking.test`;
};

export const homeOf = (role: Persona) => (role === 'pcm' ? '/' : `/${role}`);

/** `VITE_SEM_LOGIN=1` só vale no `npm run dev` e no `npm run build:teste`. O `npm run build` publicado exige login mesmo com ela. */
export const skipsLogin = (flag: string | undefined, dev: boolean, mode: string) => flag === '1' && (dev || mode === 'teste');

/** Sem banco configurado não há quem proteger no desenvolvimento e nos testes; um build publicado fica fechado. */
export const opensWithoutLogin = (hasDatabase: boolean, dev: boolean, skip: boolean) => !hasDatabase && (dev || skip);
