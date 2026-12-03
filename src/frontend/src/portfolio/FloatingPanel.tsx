import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';

type Mode = 'open' | 'min' | 'closed';
const key = (id: string) => `guaratracking.painel.${id}`;
const read = (id: string, fallback: Mode): Mode => {
  try {
    const v = localStorage.getItem(key(id));
    return v === 'min' || v === 'closed' || v === 'open' ? v : fallback;
  } catch {
    return fallback;
  }
};

/**
 * Painel flutuante sobre o mapa: minimiza (só o cabeçalho), fecha (vira um botão com ícone para reabrir)
 * e lembra o estado no navegador. Esc fecha quando o foco está dentro do painel e `escCloses` permite.
 * Os filhos ficam montados ao minimizar, então uma simulação em andamento continua.
 */
export function FloatingPanel({ id, title, icon, className, corner, defaultMode = 'open', children, onClose, escCloses = true, reopenLabel }: {
  id: string; title: string; icon: ReactNode; className: string; corner: 'tl' | 'br' | 'bl'; defaultMode?: Mode; children: ReactNode;
  onClose?: () => void; escCloses?: boolean; reopenLabel: string;
}) {
  const [mode, setMode] = useState<Mode>(() => read(id, defaultMode));
  useEffect(() => {
    try {
      localStorage.setItem(key(id), mode);
    } catch {
      /* sem armazenamento: vale só nesta sessão */
    }
  }, [id, mode]);
  const close = () => {
    onClose?.();
    setMode('closed');
  };
  if (mode === 'closed') {
    return <button type="button" className={`fp-reopen fp-${corner}`} aria-label={reopenLabel} title={reopenLabel} onClick={() => setMode('open')}>{icon}</button>;
  }
  const min = mode === 'min';
  return (
    <div className={`${className} fp ${min ? 'is-min' : ''}`} role="group" aria-label={title} onKeyDown={e => { if (e.key === 'Escape' && escCloses) { e.stopPropagation(); close(); } }}>
      <div className="fp-head">
        <strong>{icon} {title}</strong>
        <span className="fp-actions">
          <button type="button" className="icon-btn" aria-label={min ? `Expandir painel ${title}` : `Minimizar painel ${title}`} aria-expanded={!min} onClick={() => setMode(min ? 'open' : 'min')}>
            {min ? <ChevronDown size={20} aria-hidden /> : <ChevronUp size={20} aria-hidden />}
          </button>
          <button type="button" className="icon-btn" aria-label={`Fechar painel ${title}`} onClick={close}><X size={20} aria-hidden /></button>
        </span>
      </div>
      <div className="fp-body" hidden={min}>{children}</div>
    </div>
  );
}
