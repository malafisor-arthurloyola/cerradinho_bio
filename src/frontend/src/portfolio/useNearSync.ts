// Publica o comando `cercas` (card #269) quando a viagem de uma placa ou as cercas mudam. Só no modo dados reais e
// nunca pelo observador. O comando vai retido: a placa dormindo o lê quando acordar (ou quando for reiniciada).
import { useEffect, useRef } from 'react';
import { isMqttMode } from '@/services/runtime';
import { makeCommandId, MAX_PAYLOAD_BYTES, payloadBytes } from '@/services/cmdContract';
import { isObserver } from './observer';
import { isOnTrip, nearBody, shouldPublish, tripOf } from './nearCommand';
import type { Fence } from './geofence';
import type { PortfolioAsset } from './types';

const KEY = 'guaratracking.cercas-enviadas';
let seq = 0;

const read = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
};
const remember = (deviceId: string, body: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [deviceId]: body }));
  } catch {
    /* sem armazenamento: o comando pode ser repetido ao recarregar */
  }
};

/**
 * `ready`: o banco já carregou (antes disso a etapa ainda não é a do envio). `boardsOnTrip`: placas cujo status traz
 * `zona`, separadas por quebra de linha.
 */
export function useNearSync(assets: PortfolioAsset[], fences: Fence[], ready: boolean, boardsOnTrip: string) {
  const sending = useRef(new Set<string>());
  const ended = useRef(new Set<string>()); // fim de viagem já mandado nesta sessão a uma placa que ainda dizia estar em viagem
  useEffect(() => {
    if (!isMqttMode || isObserver || !ready || !fences.length) return;
    const onTrip = boardsOnTrip.split('\n');
    for (const asset of assets) {
      const deviceId = asset.tag;
      const trip = tripOf(asset);
      if (!deviceId || trip === null || sending.current.has(deviceId)) continue;
      const boardOnTrip = isOnTrip(onTrip, deviceId);
      if (trip || !boardOnTrip) ended.current.delete(deviceId);
      const last = read()[deviceId];
      const body = nearBody(asset, fences, trip, last);
      if (!body) continue;
      const signature = JSON.stringify(body);
      if (!shouldPublish(trip, signature, last, boardOnTrip, ended.current.has(deviceId))) continue;
      const text = JSON.stringify({ id: makeCommandId('ce', Date.now(), ++seq), acao: 'cercas', ...body });
      if (payloadBytes(text) > MAX_PAYLOAD_BYTES) continue;
      sending.current.add(deviceId);
      void import('@/services/mqtt')
        .then(({ mqttApi }) => mqttApi.publishRetained(deviceId, text))
        .then(() => {
          remember(deviceId, signature);
          if (!trip && boardOnTrip) ended.current.add(deviceId);
        }, e => console.warn('[cercas] não foi possível publicar no cmd', e))
        .finally(() => sending.current.delete(deviceId));
    }
  }, [assets, fences, ready, boardsOnTrip]);
}
