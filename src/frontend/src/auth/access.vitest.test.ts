import { describe, expect, it } from 'vitest';
import { emailOf, homeOf, opensWithoutLogin, roleOf, skipsLogin } from './access';

describe('acesso ao painel', () => {
  it('aceita só os três papéis, vindos de app_metadata', () => {
    expect(roleOf({ app_metadata: { papel: 'fiscal' } })).toBe('fiscal');
    expect(roleOf({ app_metadata: { papel: 'admin' } })).toBeNull();
    expect(roleOf({ app_metadata: {} })).toBeNull();
    expect(roleOf({ user_metadata: { papel: 'pcm' } } as never)).toBeNull();
    expect(roleOf(null)).toBeNull();
  });
  it('completa o nome com o domínio do painel e mantém e-mail inteiro', () => {
    expect(emailOf(' Geraldo ')).toBe('geraldo@guaratracking.test');
    expect(emailOf('pessoa@exemplo.com')).toBe('pessoa@exemplo.com');
  });
  it('leva cada papel à sua área', () => {
    expect(homeOf('pcm')).toBe('/');
    expect(homeOf('logistica')).toBe('/logistica');
  });
  it('build publicado ignora VITE_SEM_LOGIN', () => {
    expect(skipsLogin('1', false, 'production')).toBe(false);
    expect(skipsLogin('1', true, 'development')).toBe(true);
    expect(skipsLogin('1', false, 'teste')).toBe(true);
    expect(skipsLogin(undefined, true, 'development')).toBe(false);
  });
  it('build publicado sem banco configurado não abre sozinho', () => {
    expect(opensWithoutLogin(false, false, false)).toBe(false);
    expect(opensWithoutLogin(false, true, false)).toBe(true);
    expect(opensWithoutLogin(false, false, true)).toBe(true);
    expect(opensWithoutLogin(true, true, true)).toBe(false);
  });
});
