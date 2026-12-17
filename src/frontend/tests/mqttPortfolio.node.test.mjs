import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portfolioFromSnapshot } from '../src/portfolio/mqttPortfolio.ts';
import { daysSinceNf } from '../src/portfolio/logic.ts';
import { mergeFromBroker } from '../src/portfolio/mqttPortfolio.ts';

// Dois dispositivos no broker, como o snapshot do gateway MQTT os entrega (um ativo por dispositivo).
const device = (id, over = {}) => ({
  id: `DEVICE-${id.toUpperCase()}`, name: `Dispositivo ${id}`, tag: id, supplier: '', owner: '', nf: '', returnNf: null, departedAt: '', dueAt: '', returnedAt: null, closedAt: null,
  seal: 'intact', battery: 80, batteryFault: false, connection: 'connected', lastContact: '2026-12-03T14:00:00Z', queue: 0, queueReportedAt: null, position: null,
  intervalDays: 7, permanenceLimit: 30, cycleId: 'Ciclo 1', ...over,
});
const event = (assetId, title, at, kind = 'info') => ({ id: `${assetId}-${at}`, assetId, title, occurredAt: at, receivedAt: at, kind });

const snapshot = {
  asOf: '2026-12-03T14:00:05Z',
  assets: [
    device('prototipo-001', { departedAt: '2026-12-01T10:00:00Z', position: { lat: -23.55585, lng: -46.73395, at: '2026-12-03T13:59:00Z', label: 'Última posição válida do ESP32' } }),
    device('prototipo-002', { seal: 'violated', battery: 12 }),
  ],
  alerts: [],
  events: [event('DEVICE-PROTOTIPO-001', 'Posição válida registrada', '2026-12-03T13:59:00Z'), event('DEVICE-PROTOTIPO-002', 'Violação do lacre', '2026-12-03T13:50:00Z', 'critical')],
};

test('dois dispositivos do broker viram dois ativos e nenhum ativo fictício sobra', () => {
  const p = portfolioFromSnapshot(snapshot);
  assert.deepEqual(p.assets.map(a => a.id), ['DEVICE-PROTOTIPO-001', 'DEVICE-PROTOTIPO-002']);
  assert.equal(p.assets.some(a => /^AT-\d+/.test(a.id)), false); // o seed usa AT-xxxx
  assert.deepEqual([p.suppliers.length, p.notices.length, p.freeTags.length], [0, 0, 0]);
  assert.equal(p.now, snapshot.asOf);
});

test('cada ativo leva só o próprio lacre, a posição e o histórico do seu dispositivo', () => {
  const [a, b] = portfolioFromSnapshot(snapshot).assets;
  assert.equal(a.seal, 'integro');
  assert.equal(b.seal, 'violado');
  assert.equal(a.position?.lat, -23.55585);
  assert.equal(b.position, null);
  assert.deepEqual(a.history.map(h => h.text), ['Posição válida registrada']);
  assert.deepEqual(b.history.map(h => [h.text, h.tone]), [['Violação do lacre', 'critical']]);
  assert.equal(a.stage, 'aguardando_nf'); // sem NF no status, espera a NF; depois quem muda a etapa é a cerca
  assert.equal(b.stage, 'aguardando_nf');
  assert.equal(a.remittance, null);
});

test('sem snapshot a carteira fica vazia, sem cair no seed', () => {
  const p = portfolioFromSnapshot(undefined);
  assert.equal(p.assets.length, 0);
  assert.equal(p.suppliers.length, 0);
});

test('mergeFromBroker: o que a cerca decidiu sobrevive à nova leitura do broker', async () => {
  const { mergeFromBroker } = await import('../src/portfolio/mqttPortfolio.ts');
  const first = portfolioFromSnapshot(snapshot);
  // a cerca assumiu o ativo 001: etapa, posição, estado de cerca, alerta e uma linha de histórico
  const local = { ...first, assets: first.assets.map(a => a.id === 'DEVICE-PROTOTIPO-001'
    ? { ...a, stage: 'ida', fenceState: { u: { confirmed: 'fora', candidate: null, count: 0 } }, geoAlerts: ['sem_nf'], position: { lat: 1, lng: 2, label: 'Posição do dispositivo', at: '2026-12-03T14:00:10Z' },
        history: [{ at: '2026-12-03T14:00:10Z', who: 'Sistema (cerca)', text: 'Saiu da usina (cerca).', tone: 'info' }, ...a.history] }
    : a) };
  // o broker manda um estado novo (bateria mudou, lacre do 002 voltou)
  const next = portfolioFromSnapshot({ ...snapshot, assets: snapshot.assets.map(a => ({ ...a, battery: 55, seal: 'intact' })) });
  const merged = mergeFromBroker(local, next);
  const a1 = merged.assets.find(a => a.id === 'DEVICE-PROTOTIPO-001');
  const a2 = merged.assets.find(a => a.id === 'DEVICE-PROTOTIPO-002');
  assert.equal(a1.battery, 55); // do broker
  assert.equal(a1.stage, 'ida'); // da cerca
  assert.deepEqual(a1.geoAlerts, ['sem_nf']);
  assert.equal(a1.position.label, 'Posição do dispositivo');
  assert.ok(a1.history.some(h => h.who === 'Sistema (cerca)') && a1.history.some(h => h.who === 'Dispositivo'));
  assert.equal(a2.seal, 'integro'); // sem estado de cerca: vale o broker
  assert.equal(a2.stage, 'aguardando_nf');
  // dispositivo novo aparece
  const withNew = mergeFromBroker(local, portfolioFromSnapshot({ ...snapshot, assets: [...snapshot.assets, device('prototipo-003')] }));
  assert.equal(withNew.assets.length, 3);
});

test('dispositivo com NF no status parte de aguardando coleta, com a NF como remessa', () => {
  const p = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-000123', departedAt: '2026-12-01T10:00:00Z' })] });
  assert.equal(p.assets[0].stage, 'aguardando_coleta');
  assert.equal(p.assets[0].remittance.number, 'NF-000123');
});

test('mergeFromBroker: sem cerca de fato a etapa é a do broker; encerramento e volta à usina do broker sempre valem', async () => {
  const { mergeFromBroker } = await import('../src/portfolio/mqttPortfolio.ts');
  const first = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1' })] });
  const withState = (fenceState, stage) => ({ ...first, assets: first.assets.map(a => ({ ...a, stage, fenceState, position: { lat: 1, lng: 2, label: 'Posição do dispositivo', at: '2026-12-03T14:00:10Z' } })) });
  const closed = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1', closedAt: '2026-12-03T15:00:00Z' })] });
  const back = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1', returnedAt: '2026-12-03T15:00:00Z' })] });
  const same = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1' })] });

  // applyPosition deixa fenceState = {} quando não há nenhuma cerca: não é "cerca de fato"
  assert.equal(mergeFromBroker(withState({}, 'ida'), same).assets[0].stage, 'aguardando_coleta'); // vale o broker
  assert.equal(mergeFromBroker(withState({}, 'aguardando_coleta'), closed).assets[0].stage, 'encerrado');
  // com cerca de fato: a etapa local vale, exceto encerramento e volta à usina do broker
  const fence = { u: { confirmed: 'fora', candidate: null, count: 0 } };
  assert.equal(mergeFromBroker(withState(fence, 'ida'), same).assets[0].stage, 'ida');
  assert.equal(mergeFromBroker(withState(fence, 'ida'), closed).assets[0].stage, 'encerrado');
  assert.equal(mergeFromBroker(withState(fence, 'retorno'), back).assets[0].stage, 'na_usina');
  // novo ciclo depois do encerrado: recomeça do broker, sem o estado de cerca antigo
  const next = mergeFromBroker(mergeFromBroker(withState(fence, 'ida'), closed), same).assets[0];
  assert.equal(next.stage, 'aguardando_coleta');
  assert.equal(next.fenceState, undefined);
});

test('NF sem data de emissão (placa informa só o número) não gera prazo legal', () => {
  const a = { remittance: { number: 'NF-1', series: '1', issuedAt: '', cfop: '', value: 0 }, returnInvoice: null };
  assert.equal(daysSinceNf(a, '2026-12-03T20:00:00.000Z'), null);
});

test('mergeFromBroker: antes da coleta a etapa segue a NF do broker, mesmo com cerca no estado', async () => {
  const { mergeFromBroker } = await import('../src/portfolio/mqttPortfolio.ts');
  const semNf = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001')] });
  const comNf = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: '123' })] });
  const fence = { u: { confirmed: 'dentro' } };
  // etapa local presa em "aguardando coleta", mas o broker agora diz que não há NF
  const preso = { ...semNf, assets: [{ ...comNf.assets[0], fenceState: fence }] };
  assert.equal(preso.assets[0].stage, 'aguardando_coleta');
  assert.equal(mergeFromBroker(preso, semNf).assets[0].stage, 'aguardando_nf');
  // NF informada depois: a etapa deixa de ficar presa em "aguardando NF"
  const esperando = { ...comNf, assets: [{ ...semNf.assets[0], fenceState: fence }] };
  assert.equal(mergeFromBroker(esperando, comNf).assets[0].stage, 'aguardando_coleta');
  // depois da coleta a cerca continua mandando
  const naEstrada = { ...comNf, assets: [{ ...comNf.assets[0], stage: 'ida', fenceState: fence }] };
  assert.equal(mergeFromBroker(naEstrada, comNf).assets[0].stage, 'ida');
});

test('antes da coleta, "dias fora" do dispositivo não vira data de planejamento nem prazo fiscal', () => {
  const antigo = '1999-11-15T00:00:00Z';
  const semNf = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { departedAt: antigo })] }).assets[0];
  assert.equal(semNf.stage, 'aguardando_nf');
  assert.equal(semNf.departedAt, null);
  assert.equal(semNf.createdAt, '');
  const comNf = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1', departedAt: antigo })] }).assets[0];
  assert.equal(comNf.departedAt, null);
  // depois de sair da usina (ativo recomeçando o ciclo com retorno), a data do dispositivo continua valendo
  const voltou = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1', returnedAt: '2026-12-03T10:00:00Z', departedAt: '2026-12-01T10:00:00Z' })] }).assets[0];
  assert.equal(voltou.departedAt, '2026-12-01T10:00:00Z');
});

test('refLabel: cada placa aparece com a sua identificação, não só "Protótipo"', async () => {
  const { refLabel } = await import('../src/portfolio/assetCard.ts');
  assert.equal(refLabel({ id: 'DEVICE-PROTOTIPO-001-ARTHUR', tag: 'prototipo-001-arthur' }, 'sem NF'), 'Placa prototipo-001-arthur · sem NF');
  assert.equal(refLabel({ id: 'DEVICE-PROTOTIPO-001-P6', tag: null }, 'sem NF'), 'Placa prototipo-001-p6 · sem NF');
  assert.equal(refLabel({ id: 'AT-1001', tag: 'TAG-9' }, 'Oficina X'), 'AT-1001 · Oficina X');
});

test('mergeFromBroker: o pedido de coleta feito no painel não é apagado pela próxima leitura do broker', async () => {
  const { mergeFromBroker } = await import('../src/portfolio/mqttPortfolio.ts');
  const next = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1' })] });
  const local = { ...next, assets: [{ ...next.assets[0], pickupRequestedAt: '2026-12-07T20:00:00Z', nfRequestedAt: '2026-12-07T19:00:00Z' }] };
  const merged = mergeFromBroker(local, next).assets[0];
  assert.equal(merged.pickupRequestedAt, '2026-12-07T20:00:00Z');
  assert.equal(merged.nfRequestedAt, '2026-12-07T19:00:00Z');
});

test('mergeFromBroker: depois do pedido de coleta, a etapa avançada no painel não volta para a do broker', async () => {
  const { mergeFromBroker } = await import('../src/portfolio/mqttPortfolio.ts');
  const next = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1' })] });
  const local = { ...next, assets: [{ ...next.assets[0], stage: 'ida', pickupRequestedAt: '2026-12-07T20:00:00Z', departedAt: '2026-12-07T20:00:00Z' }] };
  assert.equal(mergeFromBroker(local, next).assets[0].stage, 'ida');
  // sem pedido de coleta nem cerca, a etapa continua sendo a do broker
  const semPedido = { ...next, assets: [{ ...next.assets[0], stage: 'ida' }] };
  assert.equal(mergeFromBroker(semPedido, next).assets[0].stage, 'aguardando_coleta');
});

// ---- Envio cadastrado no painel (dados reais) ----

const envio = (over = {}) => ({
  id: 'DEVICE-PROTOTIPO-001', name: 'Protótipo ESP32', om: 'OM-1', area: 'Extração', owner: 'Geraldo (PCM)', criticality: 'alta', photo: null, tag: 'prototipo-001', sealApplied: true,
  stage: 'aguardando_nf', supplierId: 'SUP-1', quote: 1500, agreedDays: 30, problem: 'rolamento', createdAt: '2026-12-04T10:00:00Z', nfRequestedAt: '2026-12-04T10:00:00Z',
  remittance: null, pickupRequestedAt: null, departedAt: null, arrivedSupplierAt: null, dueAt: null, returnStartedAt: null, arrivedPlantAt: null, returnInvoice: null, closedAt: null,
  seal: 'integro', battery: 80, lastSignalAt: null, position: null, lastFollowUpAt: null,
  history: [{ at: '2026-12-04T10:00:00Z', who: 'Geraldo (PCM)', text: 'Envio cadastrado.' }], ...over,
});
const merge = (dev, e) => {
  const base = portfolioFromSnapshot({ asOf: '2026-12-04T10:01:00Z', assets: [dev], alerts: [], events: [] });
  return mergeFromBroker({ ...base, assets: [], envios: e ? { 'DEVICE-PROTOTIPO-001': e } : {} }, base).assets[0];
};

test('placa sem ciclo ativo e sem envio não tem etapa em andamento', () => {
  assert.equal(merge(device('prototipo-001', { cycleId: undefined }), null).stage, 'encerrado');
});

test('envio recém-criado aparece em Aguardando NF sem esperar a placa abrir o ciclo', () => {
  const a = merge(device('prototipo-001', { cycleId: undefined }), envio());
  assert.equal(a.stage, 'aguardando_nf');
  assert.equal(a.supplierId, 'SUP-1');
  assert.equal(a.quote, 1500);
  assert.equal(a.history.some(h => h.who === 'Geraldo (PCM)'), true);
});

test('NF lançada pela Clarice avança para Aguardando coleta mesmo com a placa ainda sem a NF', () => {
  const remittance = { number: 'NF-1', series: '1', issuedAt: '2026-12-04T10:05:00Z', cfop: '5915', value: 1500 };
  const a = merge(device('prototipo-001', { cycleId: undefined }), envio({ stage: 'aguardando_coleta', remittance }));
  assert.equal(a.stage, 'aguardando_coleta');
  assert.equal(a.remittance.value, 1500); // os dados completos da NF do painel valem; o status da placa traz só o número
});

test('ciclo encerrado pela placa depois do envio devolve o ativo ao broker', () => {
  const a = merge(device('prototipo-001', { closedAt: '2026-12-04T11:00:00Z' }), envio());
  assert.equal(a.stage, 'encerrado');
});

test('etapas registradas no painel (coleta até chegada na usina) valem sobre o status da placa', () => {
  const remittance = { number: 'NF-1', series: '1', issuedAt: '2026-12-04T10:05:00Z', cfop: '5915', value: 1500 };
  for (const stage of ['ida', 'oficina', 'retorno', 'na_usina']) assert.equal(merge(device('prototipo-001'), envio({ stage, remittance })).stage, stage);
});

test('NF de retorno lançada no painel mantém o ciclo encerrado mesmo se a placa ainda não confirmou', () => {
  const r = envio({ stage: 'encerrado', closedAt: '2026-12-04T12:00:00Z', returnInvoice: { number: 'NR-1', series: '1', issuedAt: '2026-12-04T12:00:00Z', cfop: '1916', value: 1500 } });
  assert.equal(merge(device('prototipo-001'), r).stage, 'encerrado');
  // um novo envio (assistente) troca o registro e o ciclo volta a valer
  assert.equal(merge(device('prototipo-001'), envio({ createdAt: '2026-12-04T13:00:00Z' })).stage, 'aguardando_nf');
});

test('encerramento forçado no painel: a placa ainda com ciclo ativo não reabre o ativo', async () => {
  const { withEnvio } = await import('../src/portfolio/mqttPortfolio.ts');
  const placa = portfolioFromSnapshot({ ...snapshot, assets: [device('prototipo-001', { nf: 'NF-1' })] }).assets[0];
  assert.equal(placa.stage, 'aguardando_coleta');
  const forcado = { ...placa, stage: 'encerrado', closedAt: '2026-12-14T14:00:00Z', forcedCloseAt: '2026-12-14T14:00:00Z', history: [{ at: '2026-12-14T14:00:00Z', who: 'Geraldo (PCM)', text: 'Ciclo encerrado à força no painel. Motivo: teste' }] };
  const r = withEnvio(placa, forcado);
  assert.equal(r.stage, 'encerrado');
  assert.ok(r.history.some(h => h.text.includes('encerrado à força')));
});

test('a placa conectada vem como online; a de mensagem antiga guardada no broker, não', () => {
  const p = portfolioFromSnapshot({ ...snapshot, assets: [device('a', { connection: 'connected' }), device('b', { connection: 'disconnected' }), device('c', { connection: 'unknown' })] });
  assert.deepEqual(p.assets.map(a => a.online), [true, false, false]);
});

test('antes do primeiro status da placa o envio guardado continua como está', () => {
  // O gateway entrega a placa configurada como espaço reservado, com `closedAt` de agora, até o primeiro status.
  const r = envio({ stage: 'oficina', arrivedSupplierAt: '2026-12-04T10:00:30Z' });
  const a = merge(device('prototipo-001', { cycleId: 'Aguardando status', closedAt: '2026-12-04T10:01:00Z' }), r);
  assert.deepEqual([a.stage, a.supplierId, a.closedAt, a.arrivedSupplierAt], ['oficina', 'SUP-1', null, '2026-12-04T10:00:30Z']);
});

test('a chegada na usina registrada no painel não se perde ao recarregar', () => {
  const a = merge(device('prototipo-001'), envio({ stage: 'na_usina', arrivedPlantAt: '2026-12-04T10:00:40Z' }));
  assert.equal(a.arrivedPlantAt, '2026-12-04T10:00:40Z');
});

test('ciclo encerrado mantém oficina, prazo e retorno, com a placa já sem ciclo', () => {
  const idle = device('prototipo-001', { cycleId: 'Sem ciclo', closedAt: '2026-12-04T12:30:00Z' });
  const dates = { dueAt: '2026-12-20T00:00:00Z', arrivedPlantAt: '2026-12-04T11:00:00Z' };
  for (const r of [envio({ ...dates, stage: 'encerrado', closedAt: '2026-12-04T12:00:00Z' }), envio({ ...dates, stage: 'na_usina' })]) {
    const a = merge(idle, r);
    assert.deepEqual([a.stage, a.supplierId, a.dueAt, a.arrivedPlantAt], ['encerrado', 'SUP-1', dates.dueAt, dates.arrivedPlantAt]);
  }
});

// Encerramento forçado: no modo dados reais o painel grava o ativo encerrado em state.envios (store.tsx).
// O withEnvio aplica esse encerramento antes da checagem; a confirmação tem de olhar o status CRU do broker (raw).
// Monta o incoming do broker (status cru) e o envio salvo com forcedCloseAt.
const mergeForced = (brokerOver) => {
  const forced = { ...envio(), stage: 'encerrado', closedAt: '2026-12-15T14:00:00Z', forcedCloseAt: '2026-12-15T14:00:00Z' };
  const base = portfolioFromSnapshot({ asOf: '2026-12-15T14:05:00Z', assets: [device('prototipo-001', brokerOver)], alerts: [], events: [] });
  return mergeFromBroker({ ...base, assets: [], envios: { 'DEVICE-PROTOTIPO-001': forced } }, base).assets[0];
};

test('encerramento forçado (envio salvo): a pendência persiste com status antigo que ainda mostra o ciclo ativo', () => {
  // raw do broker ainda com ciclo ativo e um lastContact qualquer: um status antigo não confirma o fechamento.
  const a = mergeForced({ cycleId: 'Ciclo 1', closedAt: null, lastContact: '2026-12-15T13:50:00Z' });
  assert.equal(a.stage, 'encerrado');
  assert.equal(a.forcedCloseAt, '2026-12-15T14:00:00Z', 'o selo de pendência é preservado');
});

test('encerramento forçado (envio salvo): status novo do broker com ciclo ativo ainda não confirma', () => {
  // Mesmo com lastContact mais recente que o encerramento, se o ciclo segue ativo no status cru, a pendência fica.
  const a = mergeForced({ cycleId: 'Ciclo 1', closedAt: null, lastContact: '2026-12-15T14:04:00Z' });
  assert.equal(a.stage, 'encerrado');
  assert.equal(a.forcedCloseAt, '2026-12-15T14:00:00Z');
});

test('encerramento forçado (envio salvo): quando o status cru vem encerrado, a pendência é limpa', () => {
  const a = mergeForced({ cycleId: 'Sem ciclo', closedAt: '2026-12-15T14:03:00Z' });
  assert.equal(a.stage, 'encerrado');
  assert.equal(a.forcedCloseAt, undefined, 'a placa confirmou o encerramento; sem pendência');
});

