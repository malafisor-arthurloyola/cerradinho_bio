import { describe,expect,it } from 'vitest';
import {createSnapshot} from '../src/mocks/fixtures';
import {filterAssets,prolonged,overdue,silent,age,fiscalPending,positionAge,reportedPosition} from '../src/services/domain';
describe('Regras operacionais da demonstração',()=>{
 const s=createSnapshot();
 it('ordena violações antes dos demais ativos',()=>expect(filterAssets(s,'attention')[0].id).toBe('AT-0042'));
 it('filtra prazos e permanência de modo independente',()=>{const a=s.assets.find(x=>x.id==='AT-0060')!;expect(prolonged(a,s.asOf)).toBe(true);expect(overdue(a,s.asOf)).toBe(false);});
 it('não trata desconexão MQTT como silêncio semanal',()=>{const a=s.assets.find(x=>x.id==='AT-0055')!;expect(a.connection).toBe('disconnected');expect(silent(a,s.asOf)).toBe(false);});
 it('não inventa silêncio sem contato ou início de acompanhamento',()=>{const a={...s.assets[0],lastContact:null,monitoringStartedAt:undefined,closedAt:null,returnedAt:null};expect(silent(a,s.asOf)).toBe(false);});
 it('distingue a idade da posição e do contato',()=>{const a=s.assets[0];expect(age(a.position!.at,s.asOf)).toBe('há 3 dias');expect(age(a.lastContact,s.asOf)).toBe('há 8 min');});
 it('não encerra o ciclo no retorno físico',()=>expect(fiscalPending(s.assets.find(x=>x.id==='AT-0008')!)).toBe(true));
});
describe('Posição informada pelo ESP32',()=>{
 const now='2026-11-30T12:00:00.000Z';
 it('estima o horário pela idade informada',()=>{const p=reportedPosition(-16.6869,-49.2648,184,now,false,null);expect(p.at).toBe('2026-11-30T11:56:56.000Z');expect(positionAge(p,now)).toBe('há 3 min');});
 it('trata a idade de um status retido como mínima',()=>expect(positionAge(reportedPosition(-16.6869,-49.2648,600,now,true,null),now)).toBe('há pelo menos 10 min'));
 it('não rejuvenesce a posição quando o status retido volta',()=>{const first=reportedPosition(-16.6869,-49.2648,60,now,false,null);expect(reportedPosition(-16.6869,-49.2648,60,'2026-11-30T14:00:00.000Z',true,first)).toBe(first);});
 it('não inventa horário sem idade',()=>expect(reportedPosition(-16.6869,-49.2648,null,now,false,null).at).toBeNull());
});
