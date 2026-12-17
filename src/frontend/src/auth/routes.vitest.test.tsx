// @vitest-environment node
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Outlet } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import type { Persona } from '@/portfolio/types';

// A tabela de rotas é a real; as telas viram marcadores para o teste olhar só quem pode abrir o quê.
const { account, page } = vi.hoisted(() => ({
  account: { role: 'pcm' as string },
  page: (name: string) => () => `[${name}]`,
}));

vi.mock('./Session', () => ({ useAccount: () => ({ role: account.role }) }));
vi.mock('@/components/layout/AppShell', () => ({ AppShell: () => <Outlet /> }));
vi.mock('@/components/ui/primitives', () => ({ Card: () => null }));
vi.mock('@/services/runtime', () => ({ isMqttMode: false }));
vi.mock('@/features/Dashboard', () => ({ Dashboard: page('telemetria') }));
vi.mock('@/features/Equipment', () => ({ Equipment: page('equipamentos'), EquipmentDetail: page('equipamento') }));
vi.mock('@/features/Alerts', () => ({ Alerts: page('alertas') }));
vi.mock('@/features/Other', () => ({ Positions: page('mapa'), Cycles: page('ciclos'), Devices: page('dispositivos'), Reports: page('relatorios') }));
vi.mock('@/features/persona/Notices', () => ({ Notices: page('avisos') }));
vi.mock('@/features/persona/PcmHome', () => ({ PcmHome: page('pcm'), PcmMapa: page('onde-estao'), PcmPrazos: page('prazos') }));
vi.mock('@/features/persona/FiscalHome', () => ({ FiscalHome: page('fiscal'), FiscalPendencias: page('fiscal'), FiscalPrazos: page('fiscal'), FiscalConsulta: page('fiscal') }));
vi.mock('@/features/persona/LogisticsHome', () => ({ LogisticsHome: page('logistica'), LogisticsOficinas: page('logistica'), LogisticsTransporte: page('logistica') }));
vi.mock('@/features/persona/AssetDetail', () => ({ AssetDetail: page('ativo') }));
vi.mock('@/features/persona/NewAsset', () => ({ NewAsset: page('novo') }));
vi.mock('@/features/persona/AssetsPage', () => ({ AssetsPage: page('ativos') }));
vi.mock('@/features/persona/PcmConsulta', () => ({ PcmAuditoria: page('auditoria'), PcmOficinas: page('oficinas') }));

const open = (role: Persona, path: string) => {
  account.role = role;
  return renderToStaticMarkup(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
};

// Endereços privados de cada papel, com as variantes que o roteador também aceita.
const privateRoutes: [Persona, string, string][] = [
  ['pcm', '/', 'pcm'],
  ['pcm', '/ativos/novo', 'novo'],
  ['pcm', '/ativos/novo/', 'novo'],
  ['pcm', '/Ativos/NOVO', 'novo'],
  ['fiscal', '/fiscal', 'fiscal'],
  ['fiscal', '/Fiscal', 'fiscal'],
  ['fiscal', '/FISCAL/pendencias/', 'fiscal'],
  ['fiscal', '/fiscal/Prazos', 'fiscal'],
  ['fiscal', '/fiscal/consulta', 'fiscal'],
  ['logistica', '/logistica', 'logistica'],
  ['logistica', '/Logistica/Atrasos', 'logistica'],
  ['logistica', '/logistica/oficinas/', 'logistica'],
  ['logistica', '/LOGISTICA/transporte', 'logistica'],
];

describe('guarda por papel nas rotas', () => {
  it.each(privateRoutes)('só %s abre %s', (owner, path, screen) => {
    for (const role of ['pcm', 'fiscal', 'logistica'] as Persona[]) {
      if (role === owner) expect(open(role, path)).toBe(`[${screen}]`);
      else expect(open(role, path)).not.toContain(`[${screen}]`);
    }
  });
  it('mantém as telas comuns abertas aos três papéis', () => {
    for (const role of ['pcm', 'fiscal', 'logistica'] as Persona[]) {
      expect(open(role, '/ativos')).toBe('[ativos]');
      expect(open(role, '/onde-estao')).toBe('[onde-estao]');
    }
  });
});
