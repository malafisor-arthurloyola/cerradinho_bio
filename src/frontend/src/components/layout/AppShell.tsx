import {RealDataBanner} from '@/portfolio/RealDataBanner';
import {ObserverAlerts} from '@/portfolio/ObserverAlerts';
import {DeviceChip} from '@/portfolio/DeviceChip';
import {useEffect,useRef,useState} from 'react';
import {Menu,Search,WifiOff} from 'lucide-react';
import {Link,Outlet,useNavigate,useLocation} from 'react-router-dom';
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
  const inAssetDetail=/^\/(?:ativos\/(?!novo$)[^/]+|equipamentos\/[^/]+)$/.test(location.pathname);
  useEffect(()=>{if(routePersona&&routePersona!==persona)setPersona(routePersona);},[routePersona,persona,setPersona]);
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
      <div className="top-meta"><SourceToggle/></div>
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
      <Outlet/>
    </main></div><BottomNav/></div>;
}
