import { useState, type FormEvent } from 'react';
import { CircleAlert, Eye, EyeOff, Lock, LogIn, LogOut, User } from 'lucide-react';
import { supabase } from '@/portfolio/supabase';
import { Button, Card } from '@/components/ui/primitives';
import { emailOf } from './access';

const message = (code: string | undefined, status: number | undefined) => {
  if (code === 'invalid_credentials') return 'Usuário ou senha incorretos.';
  if (code === 'email_not_confirmed') return 'Este e-mail ainda não foi confirmado.';
  if (status === 429) return 'Muitas tentativas. Espere um minuto e tente de novo.';
  return 'Não foi possível entrar. Confira a conexão e tente de novo.';
};

export function Login({ noRole, onSignOut }: { noRole: boolean; onSignOut: () => void }) {
  const [user, setUser] = useState(''), [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const { error: failure } = await supabase.auth.signInWithPassword({ email: emailOf(user), password });
    setBusy(false);
    if (failure) setError(message(failure.code, failure.status));
  }

  const alert = !supabase
    ? 'O login não está configurado nesta publicação (faltam as variáveis do banco).'
    : noRole ? 'Esta conta ainda não tem um papel no painel. Peça a liberação a quem administra o banco.' : error;

  return (
    <main className="login-page">
      <Card className="login-card">
        <img src="/logo-guaratracking.svg" alt="Guarátracking" width="220" />
        <div>
          <h1>Entrar no painel</h1>
          <p className="muted">Manutenção externa · PCM, Fiscal e Logística</p>
        </div>
        {alert && <p className="login-error" role="alert"><CircleAlert size={20} aria-hidden="true" /><span>{alert}</span></p>}
        {noRole ? (
          <Button variant="primary" onClick={onSignOut}><LogOut size={20} aria-hidden="true" />Sair e usar outra conta</Button>
        ) : (
          <form className="login-form" onSubmit={event => void submit(event)}>
            <label htmlFor="login-user">Usuário</label>
            <div className="login-field">
              <User size={20} aria-hidden="true" />
              <input id="login-user" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required value={user} onChange={e => setUser(e.target.value)} />
            </div>
            <label htmlFor="login-password">Senha</label>
            <div className="login-field">
              <Lock size={20} aria-hidden="true" />
              <input id="login-password" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" className="icon-btn" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Esconder a senha' : 'Mostrar a senha'} aria-pressed={visible}>
                {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
              </button>
            </div>
            <Button variant="primary" type="submit" disabled={busy || !supabase}><LogIn size={20} aria-hidden="true" />{busy ? 'Entrando…' : 'Entrar'}</Button>
          </form>
        )}
      </Card>
    </main>
  );
}
