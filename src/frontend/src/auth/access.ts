import type { Persona } from '@/portfolio/types';

export const ROLES: Persona[] = ['pcm', 'fiscal', 'logistica'];

/** O papel vem de app_metadata, que só quem administra o banco altera (o próprio usuário não consegue). */
export function roleOf(user: { app_metadata?: Record<string, unknown> } | null | undefined): Persona | null {
  const role = user?.app_metadata?.papel;
  return ROLES.find(r => r === role) ?? null;
}

export const homeOf = (role: Persona) => (role === 'pcm' ? '/' : `/${role}`);

/** Sem banco configurado não há quem proteger só no desenvolvimento; um build publicado fica fechado. */
export const opensWithoutLogin = (hasDatabase: boolean, dev: boolean, flag: string | undefined) => !hasDatabase && (dev || flag === '1');
