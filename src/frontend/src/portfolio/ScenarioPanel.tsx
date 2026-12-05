import { useEffect, useState } from 'react';
import { FlaskConical, Radio } from 'lucide-react';
import { FloatingPanel } from './FloatingPanel';
import { usePortfolio } from './store';
import { buildScenario, INTELI, isScenarioAsset, scenarioFence, SCENARIO, USP } from './scenario';
import { getFenceConfirmations, setFenceConfirmations } from './geofence';
import { getLinkedAsset, setLinkedAsset, useDeviceSignal } from './devicePosition';
import { getHybridDevice, setHybrid, setHybridDevice, useHybrid } from './hybrid';
import { isMqttMode } from '@/services/runtime';

const ago = (iso: string | null, nowMs: number) => {
  if (!iso) return 'nunca';
  const s = Math.max(0, Math.round((nowMs - Date.parse(iso)) / 1000));
  return s < 90 ? `há ${s} s` : s < 5400 ? `há ${Math.round(s / 60)} min` : `há ${Math.round(s / 3600)} h`;
};

/** Cenário de teste Inteli → USP, vínculo dispositivo ↔ ativo e indicador do último sinal do dispositivo. */
export function ScenarioPanel() {
  const { state, fences, setFences, dispatch } = usePortfolio();
  const sig = useDeviceSignal();
  const hybrid = useHybrid();
  const [linked, setLinked] = useState<string | null>(getLinkedAsset);
  const [msg, setMsg] = useState('');
  // Leituras seguidas para confirmar entrada ou saída: 3 é o padrão; 2 serve para uma caminhada curta de teste.
  const [reads, setReads] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('guaratracking.leituras-cerca'));
      if (v === 1 || v === 2 || v === 3) setFenceConfirmations(v);
    } catch {
      /* sem armazenamento */
    }
    return getFenceConfirmations();
  });
  const changeReads = (n: number) => {
    setFenceConfirmations(n);
    setReads(getFenceConfirmations());
    try {
      localStorage.setItem('guaratracking.leituras-cerca', String(getFenceConfirmations()));
    } catch {
      /* sem armazenamento */
    }
  };
  const [tick, setTick] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setTick(Date.now()), 1000); return () => clearInterval(t); }, []);
  const prepared = state.assets.some(a => a.id === SCENARIO.withNfId);
  const withTag = state.assets.filter(a => a.tag && a.stage !== 'encerrado');
  const link = (id: string | null) => { setLinkedAsset(id); setLinked(id); };

  const prepare = () => {
    const plan = buildScenario(new Date().toISOString(), fences);
    dispatch({ type: 'scenario_add', supplier: plan.supplier, assets: plan.assets });
    setFences([...fences.filter(f => !scenarioFence(f.id)), ...plan.fences]);
    link(SCENARIO.withNfId);
    setMsg(plan.reusedInteli ? `Cenário pronto. Usei a cerca "${plan.reusedInteli.name}" como usina.` : 'Cenário pronto. Criei a cerca "Inteli (teste)" como usina.');
  };
  const clear = () => {
    dispatch({ type: 'scenario_clear' });
    setFences(fences.filter(f => !scenarioFence(f.id)));
    if (linked && isScenarioAsset(linked)) link(null);
    setMsg('Cenário removido. Os dados reais não foram tocados.');
  };

  const age = sig.lastContact ? (tick - Date.parse(sig.lastContact)) / 1000 : null;
  const fresh = age !== null && age < 30;
  return (
    <FloatingPanel id="cenario" title="Teste de campo" icon={<FlaskConical size={18} aria-hidden />} className="scenario-panel" corner="bl" defaultMode="min" reopenLabel="Abrir o painel de teste de campo">
      <h4>Cenário Inteli → USP</h4>
      <p className="fence-hint">Cria a oficina "USP (teste)" (Rua do Matão, a cerca de 500 m do Inteli) com a cerca ligada a ela, e dois ativos de teste: um com NF e outro sem NF (para o alarme).</p>
      <div className="fence-row">
        <button type="button" className="btn btn-primary" onClick={prepare}>{prepared ? 'Refazer cenário de teste' : 'Preparar cenário de teste'}</button>
        <button type="button" className="btn btn-secondary" disabled={!prepared && !fences.some(f => scenarioFence(f.id))} onClick={clear}>Limpar cenário</button>
      </div>
      {msg && <p className="fence-hint" role="status">{msg}</p>}
      {prepared && (
        <ul>
          <li>Inteli: {INTELI.lat.toFixed(5)}, {INTELI.lng.toFixed(5)}</li>
          <li>USP (teste): {USP.lat.toFixed(5)}, {USP.lng.toFixed(5)}</li>
          <li>{SCENARIO.withNfId}: com NF, aguardando coleta</li>
          <li>{SCENARIO.noNfId}: sem NF (testa o alarme)</li>
        </ul>
      )}
      <h4>Leituras para confirmar</h4>
      <label>Leituras seguidas dentro ou fora da cerca
        <select value={reads} onChange={e => changeReads(Number(e.target.value))}>
          <option value={3}>3 leituras (padrão)</option>
          <option value={2}>2 leituras (teste curto a pé)</option>
          <option value={1}>1 leitura (só para teste rápido: pode errar perto da borda)</option>
        </select>
      </label>
      <h4><Radio size={16} aria-hidden /> Dispositivo ↔ ativo</h4>
      <label>Ativo ligado ao dispositivo
        <select value={linked ?? ''} onChange={e => link(e.target.value || null)}>
          <option value="">Nenhum (só um ativo por dispositivo)</option>
          {withTag.slice(0, 120).map(a => <option key={a.id} value={a.id}>{a.id} · {a.name}</option>)}
        </select>
      </label>
      {!isMqttMode && (
        <label className="check-field">
          <input type="checkbox" checked={hybrid} onChange={e => setHybrid(e.target.checked)} /> Conectar dispositivo (MQTT), mantendo a carteira no banco
        </label>
      )}
      {sig.mode === 'mqtt' && sig.devices.length > 1 && (
        <label>Dispositivo acompanhado
          <select value={getHybridDevice() ?? ''} onChange={e => setHybridDevice(e.target.value || null)}>
            <option value="">O que falou por último</option>
            {sig.devices.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
      )}
      {sig.mode === 'demo' ? (
        <p className="sig-box">Sem dispositivo conectado. Marque "Conectar dispositivo" para receber, do broker MQTT do .env.local, a posição, o lacre e a bateria do ESP32 ligado ao ativo escolhido acima.</p>
      ) : (
        <p className={`sig-box ${fresh ? 'ok' : 'off'}`} role="status">
          <b>Último sinal do dispositivo: {ago(sig.lastContact, tick)}</b><br />
          Broker: {sig.broker ? 'conectado' : 'sem conexão'} · Dispositivo: {sig.connection === 'connected' ? 'online' : sig.connection === 'disconnected' ? 'offline' : 'sem informação'}<br />
          Lacre: {sig.seal === 'violated' ? 'violado' : sig.seal === 'intact' ? 'íntegro' : '—'} · Bateria: {sig.battery === null ? '—' : `${Math.round(sig.battery)}%`}
          {sig.position ? <><br />Posição: {sig.position.lat.toFixed(5)}, {sig.position.lng.toFixed(5)} ({sig.position.at ? `leitura ${ago(sig.position.at, tick)}` : 'sem idade informada'})</> : <><br />Ainda sem posição (GNSS sem fix).</>}
        </p>
      )}
    </FloatingPanel>
  );
}
