import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Crosshair } from 'lucide-react';
import { isMqttMode } from '@/services/runtime';
import type { PortfolioAsset } from './types';
import { buildAssetCard } from './assetCard';

/** Ativo cuja posição vem de um dispositivo (ESP32) ou da simulação: todo ativo assim é plotado, em qualquer etapa. */
export const isDeviceAsset = (a: PortfolioAsset) =>
  a.id.startsWith('DEVICE-') || ['Posição do dispositivo', 'Posição simulada', 'Última posição válida do ESP32'].includes(a.position?.label ?? '');

const FOLLOW_KEY = 'guaratracking.seguir';
const OLD_AFTER_S = 120; // posição com mais de 2 min é "antiga" (o GNSS pode estar sem fix)
const TRAIL = 20;

const secs = (iso: string | null | undefined, now: number) => (iso ? Math.max(0, Math.round((now - Date.parse(iso)) / 1000)) : null);
const human = (s: number) => (s < 90 ? `${s} s` : s < 5400 ? `${Math.round(s / 60)} min` : `${Math.round(s / 3600)} h`);

function whenReady(map: maplibregl.Map, fn: () => void): () => void {
  if (map.loaded() && map.isStyleLoaded()) {
    fn();
    return () => undefined;
  }
  const once = () => fn();
  map.once('load', once);
  return () => void map.off('load', once);
}

/**
 * Camada dos dispositivos no mapa: um marcador pulsante por ativo com posição (a placa), com o último sinal, posição antiga em cinza,
 * trilha dos últimos pontos e o botão "Seguir o dispositivo", que centraliza o mapa quando a posição muda.
 */
export function DeviceLayer({ map, assets, onOpen, onNew, unlinked }: { map: maplibregl.Map | null; assets: PortfolioAsset[]; onOpen?: (id: string) => void; onNew?: (id: string) => void; unlinked?: Set<string> }) {
  const newRef = useRef(onNew);
  newRef.current = onNew;
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const devices = assets.filter(a => isDeviceAsset(a) && a.position && Number.isFinite(a.position.lat) && Number.isFinite(a.position.lng));
  const marks = useRef(new Map<string, { marker: maplibregl.Marker; dot: HTMLElement; label: HTMLElement; popup: maplibregl.Popup }>());
  const trail = useRef(new Map<string, [number, number][]>());
  const [follow, setFollow] = useState(() => {
    try {
      const v = localStorage.getItem(FOLLOW_KEY);
      return v === null ? isMqttMode : v === '1';
    } catch {
      return isMqttMode;
    }
  });
  const latest = useRef({ devices, follow });
  latest.current = { devices, follow };
  const lastCenter = useRef('');

  const refreshLabels = () => {
    const now = Date.now();
    for (const a of latest.current.devices) {
      const m = marks.current.get(a.id);
      if (!m) continue;
      const age = secs(a.position!.at, now); // idade da posição (GNSS)
      const old = age === null || age > OLD_AFTER_S;
      const sig = secs(a.lastSignalAt, now);
      m.dot.classList.toggle('old', old);
      m.label.textContent = old ? `Posição antiga${age === null ? ' (sem idade)' : ` há ${human(age)}`}` : `Dispositivo: último sinal há ${sig === null ? '—' : human(sig)}`;
    }
  };

  // marcadores, trilha e centralização
  useEffect(() => {
    if (!map) return;
    const seen = new Set<string>();
    for (const a of devices) {
      seen.add(a.id);
      const p = a.position!;
      let m = marks.current.get(a.id);
      if (!m) {
        const root = document.createElement('div');
        root.className = 'mk-device';
        const dot = document.createElement('div');
        dot.className = 'mk-device-dot';
        dot.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/></svg>';
        const label = document.createElement('span');
        label.className = 'mk-device-label';
        dot.append(label);
        root.append(dot);
        root.title = a.name; // passar o mouse mostra o nome; clicar abre o cartão
        const popup = new maplibregl.Popup({ offset: 22, closeButton: false, maxWidth: '320px' });
        const marker = new maplibregl.Marker({ element: root }).setLngLat([p.lng, p.lat]).setPopup(popup).addTo(map);
        m = { marker, dot, label, popup };
        marks.current.set(a.id, m);
      } else m.marker.setLngLat([p.lng, p.lat]);
      const idle = !!unlinked?.has(a.id); // placa ligada que ainda não está ligada a um envio: amarela
      m.dot.classList.toggle('idle', idle);
      m.popup.setDOMContent(buildAssetCard(a, id => openRef.current?.(id), idle ? id => newRef.current?.(id) : undefined));
      const t = trail.current.get(a.id) ?? [];
      const last = t[t.length - 1];
      if (!last || last[0] !== p.lng || last[1] !== p.lat) trail.current.set(a.id, [...t, [p.lng, p.lat] as [number, number]].slice(-TRAIL));
    }
    for (const [id, m] of marks.current) if (!seen.has(id)) { m.marker.remove(); marks.current.delete(id); trail.current.delete(id); }
    refreshLabels();
    const stop = whenReady(map, () => {
      if (!map.getSource('device-trail')) {
        map.addSource('device-trail', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'device-trail-line', type: 'line', source: 'device-trail', paint: { 'line-color': '#234c76', 'line-width': 3, 'line-opacity': 0.85 } });
      }
      (map.getSource('device-trail') as maplibregl.GeoJSONSource).setData({ type: 'FeatureCollection', features: [...trail.current.values()].filter(c => c.length > 1).map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } })) } as never);
    });
    // seguir o dispositivo: centraliza só quando a posição muda
    const first = devices[0];
    if (follow && first) {
      const key = `${first.id}|${first.position!.lat},${first.position!.lng}`;
      if (key !== lastCenter.current) {
        lastCenter.current = key;
        map.easeTo({ center: [first.position!.lng, first.position!.lat], zoom: Math.max(map.getZoom(), 15), duration: 800 });
      }
    }
    return stop;
  }, [map, devices.map(d => `${d.id}|${d.position!.lat},${d.position!.lng},${d.position!.at}|${d.stage}|${unlinked?.has(d.id) ? 1 : 0}`).join(';'), follow]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setInterval(refreshLabels, 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => () => { marks.current.forEach(m => m.marker.remove()); marks.current.clear(); }, []);

  if (!devices.length) return null;
  return (
    <button type="button" className={`map-follow ${follow ? 'on' : ''}`} aria-pressed={follow} onClick={() => { const v = !follow; setFollow(v); try { localStorage.setItem(FOLLOW_KEY, v ? '1' : '0'); } catch { /* sem armazenamento */ } lastCenter.current = ''; }}>
      <Crosshair size={18} aria-hidden /> Seguir o dispositivo: {follow ? 'ligado' : 'desligado'}
    </button>
  );
}
