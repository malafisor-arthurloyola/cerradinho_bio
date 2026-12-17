import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { PLANT } from './seed';
import { statusOf } from './ui';
import { usePortfolio } from './store';
import { isMqttMode } from '@/services/runtime';
import { isOpen, stageLabel, supplierOf } from './logic';
import { isObserver } from './observer';
import { useRemoveSupplier } from './useRemoveSupplier';
import { ago, assetsInFence } from './whereIs';
import { WhereList } from './WhereList';
import type { PortfolioAsset } from './types';
import { FenceTools } from './FenceTools';
import { MapControls } from './MapControls';
import { ScenarioPanel } from './ScenarioPanel';
import { TrajetoPanel, TrajetoTimeline } from './TrajetoTest';
import { DeviceLayer, isDeviceAsset } from './DeviceLayer';
import { buildAssetCard } from './assetCard';
import { LocateFixed } from 'lucide-react';

const VIEW_KEY = 'guaratracking.mapa.vista';
type SavedView = { lng: number; lat: number; zoom: number };
const loadView = (): SavedView | null => {
  try {
    const v = JSON.parse(localStorage.getItem(VIEW_KEY) ?? 'null');
    return v && [v.lng, v.lat, v.zoom].every(Number.isFinite) ? v : null;
  } catch {
    return null;
  }
};
const saveView = (v: SavedView) => {
  try {
    localStorage.setItem(VIEW_KEY, JSON.stringify(v));
  } catch {
    /* sem armazenamento: o mapa só não lembra */
  }
};

/**
 * Mapa real (OpenStreetMap) da região da usina em Goiás e das oficinas.
 * Os tiles vêm da internet; sem rede ou sem WebGL, a tela mostra um aviso e a lista continua valendo.
 * As posições dos ativos são fictícias.
 */
export function MapView({ assets, height = 420, focusedAsset }: { assets: PortfolioAsset[]; height?: number; focusedAsset?: PortfolioAsset }) {
  const { state, fences, setFences, fenceError, dispatch } = usePortfolio();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const geo = useRef<maplibregl.GeolocateControl | null>(null);
  const [me, setMe] = useState<'off' | 'buscando' | 'on' | 'erro'>('off');
  const markers = useRef<maplibregl.Marker[]>([]);
  // Oficina com o popup aberto: os pontos são refeitos a cada mudança de estado (telemetria, relógio), e o popup precisa sobreviver.
  const openSupplier = useRef<string | null>(null);
  const rebuilding = useRef(false);
  const [error, setError] = useState('');
  const [mapObj, setMapObj] = useState<maplibregl.Map | null>(null);
  const nav = useNavigate();
  const navRef = useRef(nav);
  const fitted = useRef(false);
  const focusId = focusedAsset?.id;
  const focusName = focusedAsset?.name;
  const focusLng = focusedAsset?.position?.lng;
  const focusLat = focusedAsset?.position?.lat;
  navRef.current = nav;
  // O ponto da oficina no mapa também remove a oficina; o clique lê sempre a versão mais recente.
  const { remove: removeSupplierById } = useRemoveSupplier();
  const removeSupplierRef = useRef(removeSupplierById);
  removeSupplierRef.current = removeSupplierById;
  // Quem está dentro de cada cerca, pela posição atual de cada ativo.
  const inFence = useMemo(() => {
    const out = new Map<string, { id: string; name: string; stageLabel: string; since: string }[]>();
    for (const f of fences) {
      out.set(f.id, assetsInFence(f, state.assets, fences, state.suppliers, state.now).map(x => ({ id: x.asset.id, name: x.asset.name, stageLabel: stageLabel(x.asset.stage), since: ago(x.where.since, state.now) })));
    }
    return out;
  }, [fences, state.assets, state.suppliers, state.now]);
  // Dados reais: toda placa ligada aparece no mapa, também a que não tem envio (ou cujo ciclo acabou); essas ficam amarelas.
  const unlinked = useMemo(() => new Set(isMqttMode ? state.assets.filter(a => isDeviceAsset(a) && !state.envios?.[a.id]).map(a => a.id) : []), [state.assets, state.envios]);
  const deviceAssets = useMemo(() => (isMqttMode ? [...assets, ...state.assets.filter(a => isDeviceAsset(a) && !assets.some(x => x.id === a.id))] : assets), [assets, state.assets]);
  const assetsIn = useMemo(() => (id: string) => inFence.get(id) ?? [], [inFence]);

  useEffect(() => {
    if (!el.current) return;
    try {
      const saved = loadView();
      const m = new maplibregl.Map({
        container: el.current,
        style: {
          version: 8,
          glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf', // nomes das cercas
          sources: {
            osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap' },
            // Imagem de satélite para desenhar o perímetro da cerca sobre o terreno real.
            sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'Imagens © Esri, Maxar, Earthstar Geographics' },
          },
          layers: [
            { id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.85, 'raster-contrast': -0.05 } },
            { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' } },
          ],
        },
        center: saved ? [saved.lng, saved.lat] : [PLANT.lng + 2.5, PLANT.lat - 1],
        zoom: saved ? saved.zoom : 5.6,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        locale: {
          'GeolocateControl.FindMyLocation': 'Minha localização',
          'GeolocateControl.LocationNotAvailable': 'Localização indisponível: confira a permissão do navegador',
        },
      });
      if (saved) fitted.current = true; // abre onde você parou: não reenquadra nas oficinas
      m.on('moveend', () => { const c = m.getCenter(); saveView({ lng: c.lng, lat: c.lat, zoom: m.getZoom() }); });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      // Minha localização: ponto azul com o círculo de precisão, útil para desenhar a cerca onde a pessoa está.
      // Usa a localização do navegador (o navegador pede permissão na primeira vez) e segue a pessoa enquanto ativo.
      const g = new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true, showAccuracyCircle: true });
      g.on('trackuserlocationstart', () => setMe('buscando'));
      g.on('geolocate', () => setMe('on'));
      g.on('trackuserlocationend', () => setMe(s => (s === 'erro' ? s : 'off')));
      g.on('error', () => setMe('erro'));
      m.addControl(g, 'top-right');
      geo.current = g;
      m.on('error', () => setError('Não foi possível carregar o mapa base. Confira a conexão com a internet.'));
      map.current = m;
      setMapObj(m);
      return () => {
        markers.current.forEach(x => x.remove());
        m.remove();
        map.current = null;
        setMapObj(null);
      };
    } catch {
      setError('Este navegador não abriu o mapa (WebGL indisponível).');
    }
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    rebuilding.current = true;
    markers.current.forEach(x => x.remove());
    markers.current = [];
    const add = (node: HTMLElement, lng: number, lat: number, popup?: string | HTMLElement) => {
      const mk = new maplibregl.Marker({ element: node }).setLngLat([lng, lat]);
      if (popup) { const pp = new maplibregl.Popup({ offset: 14, closeButton: false, maxWidth: '320px' }); mk.setPopup(typeof popup === 'string' ? pp.setHTML(popup) : pp.setDOMContent(popup)); }
      mk.addTo(m);
      markers.current.push(mk);
    };
    // Oficinas: círculo terra com a quantidade de ativos em reparo.
    const atSupplier = new Map<string, PortfolioAsset[]>();
    for (const a of assets) if (a.stage === 'oficina' && a.supplierId) atSupplier.set(a.supplierId, [...(atSupplier.get(a.supplierId) ?? []), a]);
    for (const s of state.suppliers) {
      const list = atSupplier.get(s.id) ?? [];
      const alerts = list.filter(a => statusOf(a, state.now, state.suppliers).tone === 'alert').length;
      const node = document.createElement('div');
      node.className = `mk-supplier ${alerts ? 'has-alert' : ''}`;
      node.style.setProperty('--s', `${28 + Math.sqrt(list.length) * 7}px`);
      node.innerHTML = `<b>${list.length}</b>${alerts ? `<i>${alerts}</i>` : ''}${list.length ? `<span class="mk-label">${list.length} ativo${list.length === 1 ? '' : 's'}</span>` : ''}`;
      // Popup com a lista dos ativos que estão nesta oficina; clicar abre o ativo.
      const box = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = s.name;
      const sub = document.createElement('div');
      sub.textContent = `${s.city}/${s.uf} · ${list.length} em reparo${alerts ? ` · ${alerts} com alerta` : ''}`;
      box.append(title, sub);
      if (list.length) {
        const ul = document.createElement('ul');
        ul.className = 'map-pop-list';
        for (const a of list.slice(0, 12)) {
          const li = document.createElement('li');
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = `${a.id} · ${a.name}`;
          b.onclick = () => navRef.current(`/ativos/${a.id}`);
          li.append(b);
          ul.append(li);
        }
        if (list.length > 12) {
          const more = document.createElement('li');
          more.textContent = `e mais ${list.length - 12}…`;
          ul.append(more);
        }
        box.append(ul);
      }
      // Remover a oficina tira o ponto do mapa e as cercas ligadas a ela. Com ativo em aberto ela não sai.
      const open = state.assets.filter(a => isOpen(a) && a.supplierId === s.id).length;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn-secondary';
      del.textContent = 'Remover oficina';
      del.disabled = open > 0 || isObserver;
      del.title = isObserver ? 'Modo consulta: remoção desabilitada' : open > 0 ? 'Há ativo em aberto com esta oficina' : 'Remover a oficina e as cercas dela';
      del.onclick = () => removeSupplierRef.current(s.id);
      box.append(del);
      const popup = new maplibregl.Popup({ offset: 14, closeButton: false, maxWidth: '320px' }).setDOMContent(box);
      popup.on('open', () => { openSupplier.current = s.id; });
      popup.on('close', () => { if (!rebuilding.current && openSupplier.current === s.id) openSupplier.current = null; });
      const mk = new maplibregl.Marker({ element: node }).setLngLat([s.lng, s.lat]).setPopup(popup);
      mk.addTo(m);
      markers.current.push(mk);
      if (openSupplier.current === s.id) mk.togglePopup();
    }
    // Ativos na estrada: caminhão; vermelho se houver alerta.
    for (const a of assets.filter(x => (x.stage === 'ida' || x.stage === 'retorno') && x.position && !isDeviceAsset(x))) {
      const tone = statusOf(a, state.now, state.suppliers).tone;
      const node = document.createElement('button');
      node.className = `mk-truck ${tone === 'alert' ? 'alert' : ''}`;
      node.setAttribute('aria-label', `${a.name}, ${a.stage === 'ida' ? 'indo para' : 'voltando de'} ${supplierOf(a, state.suppliers)?.city ?? ''}`);
      node.innerHTML = a.stage === 'ida' ? '→' : '←';
      node.title = a.name; // passar o mouse mostra o nome; clicar abre o cartão
      add(node, a.position!.lng, a.position!.lat, buildAssetCard(a, id => navRef.current(`/ativos/${id}`)));
    }
    // Usina: a origem e o destino final.
    const plant = document.createElement('div');
    plant.className = 'mk-plant';
    plant.innerHTML = '<span>Usina</span>';
    if (!fitted.current) {
      const b = new maplibregl.LngLatBounds([PLANT.lng, PLANT.lat], [PLANT.lng, PLANT.lat]);
      for (const s of state.suppliers) b.extend([s.lng, s.lat]);
      m.fitBounds(b, { padding: 48, duration: 0 });
      fitted.current = true;
    }
    add(plant, PLANT.lng, PLANT.lat, `<strong>${PLANT.label}</strong><br>${assets.filter(a => a.stage === 'na_usina').length} aguardando baixa fiscal`);
    if (!state.suppliers.some(x => x.id === openSupplier.current)) openSupplier.current = null; // oficina removida
    rebuilding.current = false;
  }, [assets, state.suppliers, state.now]);

  useEffect(() => {
    if (!mapObj || !focusId || focusLng === undefined || focusLat === undefined) return;
    const name = focusName ?? focusId;
    const pin = new maplibregl.Marker({ color: '#c8232c' })
      .setLngLat([focusLng, focusLat])
      .setPopup(new maplibregl.Popup({ offset: 24 }).setText(`Última posição válida · ${name}`))
      .addTo(mapObj);
    pin.getElement().setAttribute('aria-label', `Última posição válida de ${name}`);
    mapObj.jumpTo({ center: [focusLng, focusLat], zoom: Math.max(mapObj.getZoom(), 12) });
    return () => { pin.remove(); };
  }, [mapObj, focusId, focusName, focusLng, focusLat]);

  return (
    <>
    <div className="map-wrap" style={{ height }}>
      <div ref={el} className="map-el" role="region" aria-label="Mapa da usina, das oficinas e dos ativos em trânsito" />
      {error && <p className="map-error">{error}</p>}
      <MapControls map={mapObj} assets={assets} />
      {/* Botão visível mesmo com os painéis abertos (o controle no canto fica coberto pelo painel de trajeto). */}
      <button type="button" className={`map-follow map-me ${me === 'on' ? 'on' : ''}`} aria-pressed={me === 'on'} disabled={!mapObj} onClick={() => geo.current?.trigger()}>
        <LocateFixed size={18} aria-hidden /> {me === 'buscando' ? 'Buscando a sua localização…' : me === 'erro' ? 'Localização indisponível: permita no navegador' : me === 'on' ? 'Minha localização: ligada' : 'Minha localização'}
      </button>
      <DeviceLayer map={mapObj} assets={deviceAssets} unlinked={unlinked} onOpen={id => navRef.current(`/ativos/${id}`)} onNew={() => navRef.current('/ativos/novo')} />
      <FenceTools map={mapObj} fences={fences} onChange={setFences} suppliers={state.suppliers} assetsIn={assetsIn} onOpenAsset={id => navRef.current(`/ativos/${id}`)} onNewSupplier={supplier => dispatch({ type: 'add_supplier', supplier })} />
      <TrajetoPanel map={mapObj} />
      <ScenarioPanel />
      {fenceError && <p className="map-error">{fenceError}</p>}
    </div>
    <TrajetoTimeline map={mapObj} />
    <WhereList assets={assets} map={mapObj} />
    </>
  );
}
