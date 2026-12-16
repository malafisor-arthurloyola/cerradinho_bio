import { describe, expect, it } from 'vitest';
import { emailOf, homeOf, opensWithoutLogin, roleOf } from './access';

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
  it('build publicado sem banco configurado não abre sozinho', () => {
    expect(opensWithoutLogin(false, false, undefined)).toBe(false);
    expect(opensWithoutLogin(false, true, undefined)).toBe(true);
    expect(opensWithoutLogin(false, false, '1')).toBe(true);
    expect(opensWithoutLogin(true, true, '1')).toBe(false);
  });
});
