import { Link } from 'react-router-dom';
import { Bell, BellRing, CheckCheck, Info } from 'lucide-react';
import { usePortfolio } from '@/portfolio/store';
import { noticePriority, noticeText } from '@/portfolio/noticeView';
import { personaLabel, personaName } from '@/portfolio/logic';

const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });

/** Central de avisos: o que o sistema avisou a quem está no painel, com hora, ativo e prioridade. */
export function Notices() {
  const { state, persona, dispatch } = usePortfolio();
  const mine = state.notices.filter(n => n.to === persona).sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const unread = mine.filter(n => !n.read).length;
  return (
    <div className="pp">
      <header className="pp-hero">
        <div>
          <h1>Avisos de {personaName[persona]} ({personaLabel[persona]})</h1>
          <p className="muted" style={{ fontSize: 16 }}>{mine.length === 0 ? 'Nenhum aviso até agora.' : `${mine.length} ${mine.length === 1 ? 'aviso' : 'avisos'}, ${unread} ${unread === 1 ? 'não lido' : 'não lidos'}.`}</p>
        </div>
        <div className="row-gap">
          <Link to="/alertas" className="btn btn-secondary"><BellRing size={18} aria-hidden="true" /> Alertas das TAGs</Link>
          {unread > 0 && (
          <button type="button" className="btn btn-secondary" onClick={() => dispatch({ type: 'read_notices', to: persona })}>
            <CheckCheck size={20} aria-hidden="true" /> Marcar como lidos
          </button>
          )}
        </div>
      </header>
      <section className="card section-card" aria-label="Lista de avisos">
        {mine.length === 0 && <p className="muted" style={{ fontSize: 16 }}><Bell size={20} aria-hidden="true" /> Quando a placa avisar algo (lacre violado, saída sem NF), aparece aqui.</p>}
        <ul className="timeline">
          {mine.map(n => {
            const high = noticePriority(n.text) === 'alta';
            const asset = state.assets.find(a => a.id === n.assetId);
            return (
              <li key={n.id} className={asset ? 'clickable-row' : undefined} style={{ fontSize: 16, fontWeight: n.read ? 400 : 700 }}>
                <span className={`status ${high ? 'status-critical' : 'status-info'}`} style={{ fontSize: 14 }}>
                  {high ? <BellRing size={18} aria-hidden="true" /> : <Info size={18} aria-hidden="true" />} {high ? 'Alta prioridade' : 'Aviso'}
                </span>
                <span style={{ flex: 1 }}>
                  {noticeText(n.text)}
                  <br />
                  <span className="muted mono" style={{ fontSize: 14, fontWeight: 400 }}>{fmt(n.at)} · </span>
                  {asset ? <Link className="asset-link row-link" to={`/ativos/${n.assetId}`}>{asset.name}</Link> : n.assetId}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
