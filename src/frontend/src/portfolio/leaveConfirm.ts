import { isMqttMode } from '@/services/runtime';
import { insidePlant, type Fence } from './geofence';
import type { PortfolioAsset } from './types';

/** Dados reais: o GNSS ainda põe o ativo na usina, então registrar a saída à mão pede confirmação. */
export const stillAtPlant = (a: PortfolioAsset, fences: Fence[]) => isMqttMode && a.stage === 'aguardando_coleta' && insidePlant(a.position, fences);

export const confirmLeaving = (a: PortfolioAsset, fences: Fence[]) =>
  !stillAtPlant(a, fences) || window.confirm(`O GNSS mostra que ${a.name} ainda está dentro da cerca da usina. Registrar a saída mesmo assim?`);
