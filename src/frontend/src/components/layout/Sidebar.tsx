import type { LucideIcon } from 'lucide-react';
import {
  Workflow, PlusCircle, CalendarDays, Map as MapIcon, Inbox, CalendarClock, Hourglass, Building2,
  Package, FileText, ChartNoAxesCombined, X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { isMqttMode, isPhysicalEsp32 } from '@/services/runtime';
import { useCurrentPersona } from '@/portfolio/ui';
import { personaLabel, personaName } from '@/portfolio/logic';
import { SourceToggle } from './SourceToggle';
import type { Persona } from '@/portfolio/types';

type Item = { to: string; label: string; icon: LucideIcon; end?: boolean; short?: string };

const assets = { to: '/ativos', label: 'Ativos', icon: Package, end: true };
const deadlines = { to: '/prazos', label: 'Calendário de prazos', icon: CalendarDays, short: 'Prazos' };
const locations = { to: '/onde-estao', label: 'Onde estão', icon: MapIcon, short: 'Mapa' };

const byPersona: Record<Persona, Item[]> = {
  pcm: [
    { to: '/', label: 'Painel', icon: Workflow, end: true },
    assets,
    { to: '/ativos/novo', label: 'Novo envio', icon: PlusCircle, short: 'Novo' },
    deadlines,
    locations,
  ],
  fiscal: [
    { to: '/fiscal', label: 'Painel', icon: Workflow, end: true },
    { to: '/fiscal/pendencias', label: 'Pendências', icon: Inbox, short: 'Pendências' },
    assets,
    { to: '/fiscal/prazos', label: 'Prazos fiscais', icon: CalendarClock, short: 'Prazos' },
    locations,
  ],
  logistica: [
    { to: '/logistica', label: 'Painel', icon: Workflow, end: true },
    assets,
    deadlines,
    locations,
    { to: '/logistica/atrasos', label: 'Atrasos por etapa', icon: Hourglass, short: 'Atrasos' },
  ],
};

const consultation: Item[] = [
  { to: '/consulta/oficinas', label: 'Oficinas', icon: Building2 },
  { to: '/relatorios', label: 'Relatórios', icon: ChartNoAxesCombined },
  { to: '/consulta/auditoria', label: 'Auditoria', icon: FileText },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const persona = useCurrentPersona();
  const environment = isMqttMode ? (isPhysicalEsp32 ? 'MQTT · ESP32 físico' : 'MQTT · simulador') : 'Ambiente de demonstração';
  const link = ({ to, label, icon: Icon, end }: Item) => (
    <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
      <Icon size={19} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );
  return (
    <aside id="sidebar" className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Navegação do painel">
      <div className="brand">
        <NavLink to="/" onClick={onClose}><img src="/logo-guaratracking.svg" alt="Guarátracking" width="190" /></NavLink>
        <button className="icon-btn mobile-close" onClick={onClose} aria-label="Fechar menu"><X size={20} /></button>
        <p>Manutenção externa</p>
      </div>
      <nav aria-label="Menu principal">
        <div className="nav-group">
          <p>{personaName[persona].toUpperCase()} · {personaLabel[persona].toUpperCase()}</p>
          {byPersona[persona].map(link)}
        </div>
        <div className="nav-group">
          <p>CONSULTA</p>
          {consultation.map(link)}
        </div>
      </nav>
      <div className="sidebar-source"><p>FONTE DOS DADOS</p><SourceToggle /></div>
      <div className="sidebar-footer"><span className="small-dot" /> {environment}<br /><span className="muted">Frontend · v1.0</span></div>
    </aside>
  );
}

/** No celular, os botões principais da pessoa ficam embaixo, ao alcance do polegar. */
export function BottomNav() {
  const persona = useCurrentPersona();
  return (
    <nav className="bottom-bar" aria-label="Atalhos">
      {byPersona[persona].map(({ to, label, short, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => `bottom-item ${isActive ? 'on' : ''} ${to === '/ativos/novo' ? 'primary' : ''}`}>
          <Icon size={22} aria-hidden="true" />
          <span>{short ?? label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
