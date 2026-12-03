import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { circleRing } from './geofence';
import type { Fence } from './geofence';

/** Mapa pequeno com a última posição do ativo e as cercas por perto. Sem rede ou WebGL, some e o texto basta. */
export function MiniMap({ lat, lng, fences = [], height = 220 }: { lat: number; lng: number; fences?: Fence[]; height?: number }) {
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!el.current) return;
    try {
      const m = new maplibregl.Map({
        container: el.current,
        style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.85 } }] },
        center: [lng, lat],
        zoom: 13,
        cooperativeGestures: true,
        attributionControl: { compact: true },
      });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
      const dot = document.createElement('div');
      dot.className = 'mini-dot';
      new maplibregl.Marker({ element: dot }).setLngLat([lng, lat]).addTo(m);
      m.on('load', () => {
        const features = fences.map(f => {
          const ring = (f.shape.type === 'circle' ? circleRing(f.shape.center, f.shape.radiusM) : f.shape.points).map(p => [p.lng, p.lat]);
          return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } };
        });
        m.addSource('f', { type: 'geojson', data: { type: 'FeatureCollection', features } as never });
        m.addLayer({ id: 'f-fill', type: 'fill', source: 'f', paint: { 'fill-color': '#3f7d4e', 'fill-opacity': 0.18 } });
        m.addLayer({ id: 'f-line', type: 'line', source: 'f', paint: { 'line-color': '#3f7d4e', 'line-width': 2 } });
      });
      return () => m.remove();
    } catch {
      setFailed(true);
    }
  }, [lat, lng, fences]);
  if (failed) return null;
  return <div ref={el} className="mini-map" style={{ height }} role="img" aria-label="Mapa com a última posição do ativo" />;
}
