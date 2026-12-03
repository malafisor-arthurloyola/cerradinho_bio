// Busca de lugar no Nominatim (OpenStreetMap), sem chave. Regra do serviço: no máximo 1 consulta por segundo.
export type Place = { id: number; name: string; lat: number; lng: number; box?: [number, number, number, number] };

const MIN_GAP_MS = 1100;
let lastCall = 0;

/** Espera o intervalo mínimo desde a última consulta e devolve até 5 lugares do Brasil. Cancela com `signal`. */
export async function searchPlaces(term: string, signal?: AbortSignal): Promise<Place[]> {
  const wait = Math.max(0, lastCall + MIN_GAP_MS - Date.now());
  await new Promise(r => setTimeout(r, wait));
  if (signal?.aborted) throw new DOMException('cancelado', 'AbortError');
  lastCall = Date.now();
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(term.trim())}&countrycodes=br&limit=5&accept-language=pt-BR`;
  const res = await fetch(url, { signal, headers: { 'Accept-Language': 'pt-BR' } });
  if (!res.ok) throw new Error(String(res.status));
  const rows = (await res.json()) as { place_id: number; display_name: string; lat: string; lon: string; boundingbox?: string[] }[];
  return rows.map(r => ({
    id: r.place_id,
    name: r.display_name,
    lat: Number(r.lat),
    lng: Number(r.lon),
    box: r.boundingbox ? ([Number(r.boundingbox[2]), Number(r.boundingbox[0]), Number(r.boundingbox[3]), Number(r.boundingbox[1])] as [number, number, number, number]) : undefined,
  }));
}

export type Reverse = { city: string; uf: string; label: string };

/** Cidade e UF do ponto (geocodificação reversa), para preencher a oficina nova. Mesma regra de 1 consulta por segundo. */
export async function reversePlace(lat: number, lng: number, signal?: AbortSignal): Promise<Reverse | null> {
  const wait = Math.max(0, lastCall + MIN_GAP_MS - Date.now());
  await new Promise(r => setTimeout(r, wait));
  if (signal?.aborted) throw new DOMException('cancelado', 'AbortError');
  lastCall = Date.now();
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1&accept-language=pt-BR`;
  const res = await fetch(url, { signal, headers: { 'Accept-Language': 'pt-BR' } });
  if (!res.ok) throw new Error(String(res.status));
  const j = (await res.json()) as { display_name?: string; address?: Record<string, string> };
  const a = j.address ?? {};
  const city = a.city || a.town || a.village || a.municipality || a.suburb || '';
  const uf = (a['ISO3166-2-lvl4'] ?? '').replace('BR-', '');
  if (!city && !uf) return null;
  return { city, uf, label: j.display_name ?? '' };
}
