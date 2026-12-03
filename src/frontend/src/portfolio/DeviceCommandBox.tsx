import { useState } from 'react';
import { CheckCircle2, Clock, Loader2, Play, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from './store';
import { CMD_LABEL, sendDeviceCommand, type CmdOutcome, type DeviceCmdType } from './deviceCommand';

/** Estado do último comando: ícone e cor por significado (verde = confirmou, vermelho = recusou, âmbar = sem resposta). */
export function CmdStatus({ out }: { out: CmdOutcome | null }) {
  if (!out) return null;
  const tone = out.state === 'ok' ? 'success' : out.state === 'recusado' || out.state === 'erro' ? 'critical' : out.state === 'sem_resposta' ? 'warning' : 'info';
  const Icon = out.state === 'ok' ? CheckCircle2 : out.state === 'recusado' || out.state === 'erro' ? XCircle : out.state === 'sem_resposta' ? Clock : Loader2;
  return (
    <p role="status" className={`status status-${tone}`} style={{ fontSize: 16 }}>
      <Icon size={20} aria-hidden="true" className={out.state === 'enviando' ? 'spin' : undefined} /> {out.message}
    </p>
  );
}

export function useDeviceCommand() {
  const [out, setOut] = useState<CmdOutcome | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async (type: DeviceCmdType, asset: { id: string; tag: string | null }, nf?: string) => {
    setBusy(true);
    setOut(null);
    const r = await sendDeviceCommand(type, asset, nf, setOut);
    setBusy(false);
    return r;
  };
  return { out, busy, run };
}

/** Novo envio no modo dados reais: o ativo é a placa; abrir o ciclo é o comando `ciclo_iniciar`. */
export function OpenCyclePage() {
  const { state } = usePortfolio();
  const cmd = useDeviceCommand();
  const devices = state.assets.filter(a => a.tag);
  return (
    <div className="pp">
      <header className="pp-hero">
        <div>
          <h1>Abrir o ciclo do ativo</h1>
          <p className="muted" style={{ fontSize: 16 }}>No modo dados reais o ativo é a placa ligada ao broker. Abrir o ciclo envia o comando à placa, que responde em seguida.</p>
        </div>
      </header>
      {devices.length === 0 && <p className="muted" style={{ fontSize: 16 }}>Nenhum dispositivo online. Ligue a placa e espere o primeiro sinal.</p>}
      {devices.map(a => (
        <section key={a.id} className="card section-card">
          <h2>{a.name}</h2>
          <p className="muted mono" style={{ fontSize: 16 }}>{a.tag} · {a.om !== '—' ? `ciclo ${a.om}` : 'sem ciclo ativo'}{a.remittance ? ` · NF ${a.remittance.number}` : ''}</p>
          <div className="row-gap">
            <button type="button" className="btn btn-primary" disabled={cmd.busy} onClick={() => void cmd.run('open', a)}>
              <Play size={20} aria-hidden="true" /> {CMD_LABEL.open} na placa
            </button>
            <Link className="btn btn-secondary" to={`/ativos/${a.id}`}>Ver a ficha</Link>
          </div>
          <CmdStatus out={cmd.out} />
        </section>
      ))}
    </div>
  );
}
