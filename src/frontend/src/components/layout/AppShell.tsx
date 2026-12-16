import {RealDataBanner} from '@/portfolio/RealDataBanner';
import {ObserverAlerts} from '@/portfolio/ObserverAlerts';
import {DeviceChip} from '@/portfolio/DeviceChip';
import {useEffect,useRef,useState} from 'react';
import {LogOut,Menu,Search,WifiOff} from 'lucide-react';
import {useAccount} from '@/auth/Session';
import {homeOf} from '@/auth/access';
import {Link,Navigate,Outlet,useNavigate,useLocation} from 'react-router-dom';
import {useSnapshot} from '@/services/useSnapshot';
import {formatDate} from '@/services/domain';
import {isMqttMode} from '@/services/runtime';
import {Sidebar,BottomNav} from './Sidebar';
import {PersonaSwitcher,personaForPath} from '@/portfolio/ui';
import {usePortfolio} from '@/portfolio/store';
import {PortfolioLed} from '@/portfolio/Guara';
import {SourceToggle} from './SourceToggle';

export function AppShell(){
  const q=useSnapshot(),[open,setOpen]=useState(false),[search,setSearch]=useState('');
  const nav=useNavigate(),location=useLocation(),trigger=useRef<HTMLButtonElement>(null);
  const {persona,setPersona}=usePortfolio();
  const routePersona=personaForPath(location.pathname);
  const account=useAccount();
  // Rota de outro papel: volta para a área da conta.
  const forbidden=Boolean(account&&routePersona&&routePersona!==account.role);
  const inAssetDetail=/^\/(?:ativos\/(?!novo$)[^/]+|equipamentos\/[^/]+)$/.test(location.pathname);
  const nextPersona=account?.role??routePersona;
  useEffect(()=>{if(nextPersona&&nextPersona!==persona)setPersona(nextPersona);},[nextPersona,persona,setPersona]);
  useEffect(()=>{setOpen(false);},[location.pathname]);
  useEffect(()=>{if(!open)return;const cb=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(false);trigger.current?.focus();}};window.addEventListener('keydown',cb);return()=>window.removeEventListener('keydown',cb);},[open]);
  const mqtt = q.data?.mqtt;
  return <div className="app-shell"><a className="skip" href="#main-content">Ir para conteúdo</a>{open&&<button className="drawer-overlay" aria-label="Fechar menu" onClick={()=>{setOpen(false);trigger.current?.focus();}}/>}<Sidebar open={open} onClose={()=>setOpen(false)}/><div className="workspace">
    <header className="topbar">
      <button ref={trigger} className="icon-btn menu-toggle" aria-label="Abrir menu" aria-expanded={open} aria-controls="sidebar" onClick={()=>setOpen(value=>!value)}><Menu size={22}/></button>
      <form role="search" className="top-search" onSubmit={event=>{event.preventDefault();nav(`/ativos?q=${encodeURIComponent(search.trim())}`);}}>
        <Search size={18} aria-hidden="true"/>
        <input value={search} onChange={event=>setSearch(event.target.value)} placeholder="Buscar ativo, TAG ou NF" aria-label="Buscar equipamento"/>
      </form>
      <PortfolioLed/>
      <PersonaSwitcher/>
      <div className="top-meta"><SourceToggle/>{account&&<div className="account"><button type="button" className="btn btn-secondary" onClick={account.signOut} title={`Sair da conta ${account.email}`}><LogOut size={20} aria-hidden="true"/><span>Sair</span></button></div>}</div>
    </header>
    <main id="main-content" tabIndex={-1} className="content">
      <RealDataBanner/><ObserverAlerts/>
      {!inAssetDetail&&<div className="connection-summary">
        <DeviceChip/>
        {isMqttMode&&location.pathname!=='/dispositivos'&&<Link to="/dispositivos" className="btn btn-secondary">Ver dispositivo</Link>}
      </div>}
      {mqtt?.stale && <div role="alert" className="critical-strip">
        <WifiOff size={20} aria-hidden="true"/>
        <div>
          <strong>{mqtt.connected ? 'Aguardando telemetria após reconexão' : 'Dashboard sem conexão com o broker MQTT'}</strong>
          <p>Dados desatualizados. A tela mantém os últimos valores recebidos.</p>
        </div>
      </div>}
      {q.data&&!(location.pathname==='/'||/^\/(fiscal|logistica|ativos|prazos|onde-estao)/.test(location.pathname))&&<p className="small muted">{isMqttMode?'Horário da última atualização do painel':'Relógio do cenário'}: {formatDate(isMqttMode ? mqtt?.lastUpdateAt ?? null : q.data.asOf)} · Brasília (UTC−3){!isMqttMode&&' · Alterações locais, perdidas ao recarregar.'}</p>}
      {q.isRefetchError&&<div role="alert" className="critical-strip">Falha ao atualizar; dados anteriormente carregados podem estar desatualizados. <button className="btn btn-secondary" onClick={()=>void q.refetch()}>Tentar novamente</button></div>}
      {forbidden&&account?<Navigate to={homeOf(account.role)} replace/>:<Outlet/>}
    </main></div><BottomNav/></div>;
}
