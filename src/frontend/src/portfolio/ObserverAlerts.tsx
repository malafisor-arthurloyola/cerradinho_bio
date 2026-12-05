import { useEffect, useRef, useState } from 'react';
import { BellRing, Eye, X } from 'lucide-react';
import { usePortfolio } from './store';
import { isObserver, newAlerts, type ObserverAlert } from './observer';

const hour = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false });
const where = (p: ObserverAlert['position']) => (p ? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}` : 'posição desconhecida');

/** Bipe curto (0,4 s) pelo Web Audio, sem arquivo de som. O navegador só toca depois de um clique na página. */
function beep() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
    osc.onended = () => void ctx.close();
  } catch {
    /* sem áudio */
  }
}

function notify(a: ObserverAlert) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification(a.title, { body: `${hour(a.at)} · ${where(a.position)}`, tag: a.key });
  } catch {
    /* navegador sem notificação */
  }
}

/**
 * Modo observador: faixa fixa avisando que este painel só escuta e, a cada aviso de alta prioridade que o painel motor
 * grava no banco (saída sem NF, lacre violado), um toast com o ativo, a hora e a posição, um bipe curto e a notificação
 * do navegador. Os avisos que já existiam ao abrir a página não tocam.
 */
export function ObserverAlerts() {
  const { state, sync } = usePortfolio();
  const seen = useRef<Set<string> | null>(null);
  const [toasts, setToasts] = useState<ObserverAlert[]>([]);
  const [perm, setPerm] = useState(() => (typeof Notification === 'undefined' ? 'denied' : Notification.permission));

  useEffect(() => {
    if (!isObserver || sync !== 'online') return;
    if (!seen.current) {
      // Primeira carga do banco: marca tudo como visto, sem alerta.
      seen.current = new Set();
      newAlerts(state.notices, state, seen.current);
      return;
    }
    const fresh = newAlerts(state.notices, state, seen.current);
    if (!fresh.length) return;
    beep();
    fresh.forEach(notify);
    setToasts(t => [...fresh, ...t].slice(0, 4));
  }, [state.notices, sync]);

  if (!isObserver) return null;
  return (
    <>
      <p className="real-banner observer-banner" role="status">
        <Eye size={18} aria-hidden /> <b>Modo observador.</b> Este painel só acompanha: não roda as cercas, não envia alarme nem pedido de posição e não grava no banco.
        {perm === 'default' && (
          <button type="button" className="btn btn-secondary" onClick={() => void Notification.requestPermission().then(setPerm)}>
            <BellRing size={16} aria-hidden /> Ativar notificações
          </button>
        )}
      </p>
      <div className="observer-toasts" aria-live="assertive">
        {toasts.map(t => (
          <div key={t.key} className="observer-toast" role="alert">
            <b>{t.title}</b>
            <span>{hour(t.at)} · {where(t.position)}</span>
            <button type="button" aria-label="Fechar aviso" onClick={() => setToasts(x => x.filter(y => y.key !== t.key))}><X size={16} aria-hidden /></button>
          </div>
        ))}
      </div>
    </>
  );
}
