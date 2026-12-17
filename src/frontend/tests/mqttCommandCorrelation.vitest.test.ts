// Correlação real dos comandos no gateway MQTT (src/services/mqtt.ts): o cliente MQTT é falso, mas o gateway, o id dos
// comandos, o handler de mensagens e a leitura de cmd/resposta são os do painel. O relógio fica parado para forçar envios
// no mesmo milissegundo.
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';

type Handler = (...args: unknown[]) => void;
const broker = vi.hoisted(() => {
  const handlers: Record<string, Handler[]> = {};
  const published: {topic: string; text: string}[] = [];
  const client = {
    connected: false,
    on(event: string, cb: Handler) { (handlers[event] ??= []).push(cb); return client; },
    once(event: string, cb: Handler) { return client.on(event, cb); },
    removeListener() { return client; },
    subscribeAsync: async (topics: string[]) => topics.map(() => ({qos: 0})),
    publish(topic: string, message: string, _opts: unknown, cb?: (e?: Error) => void) { published.push({topic, text: String(message)}); cb?.(); },
    publishAsync: async () => undefined,
    end() {},
  };
  const emit = (event: string, ...args: unknown[]) => (handlers[event] ?? []).forEach(cb => cb(...args));
  const deliver = (topic: string, body: unknown) =>
    emit('message', topic, new TextEncoder().encode(JSON.stringify(body)), {cmd: 'publish', retain: false});
  return {handlers, published, client, emit, deliver};
});

vi.mock('mqtt', () => ({
  default: {
    connect: () => {
      setTimeout(() => { broker.client.connected = true; broker.emit('connect'); }, 0);
      return broker.client;
    },
  },
}));
// O alarme só publica no modo dados reais e fora do modo observador.
vi.mock('../src/portfolio/hybrid', () => ({mqttActive: () => true, getHybridDevice: () => null}));
vi.mock('../src/portfolio/observer', () => ({isObserver: false}));

const T0 = new Date('2026-12-09T15:00:00.000Z');

describe('Comandos enviados no mesmo milissegundo para placas diferentes', () => {
  beforeEach(() => {
    // setImmediate fica real: deixa os imports e promessas andarem sem mexer no relógio.
    vi.useFakeTimers({toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date']});
    vi.setSystemTime(T0);
    broker.published.length = 0;
  });
  afterEach(() => vi.useRealTimers());

  it('recebem ids diferentes e cada resposta, mesmo invertida, vai para o comando da sua placa', async () => {
    const {mqttApi} = await import('../src/services/mqtt');
    const conn = mqttApi.snapshot();
    await vi.advanceTimersByTimeAsync(1);
    await conn;
    vi.setSystemTime(T0); // volta o relógio: os dois comandos saem no mesmo milissegundo
    const [a, b] = await Promise.all([
      mqttApi.command({deviceId: 'placa-a', assetId: 'DEVICE-PLACA-A', type: 'open', payload: {}, scenario: 'normal'}),
      mqttApi.command({deviceId: 'placa-b', assetId: 'DEVICE-PLACA-B', type: 'open', payload: {}, scenario: 'normal'}),
    ]);
    expect(Date.now()).toBe(T0.getTime()); // o relógio não andou: mesmo milissegundo
    expect(a.id).not.toBe(b.id);
    expect(a.id.length).toBeLessThanOrEqual(32);
    // ordem invertida e resultados diferentes: B confirma primeiro, A recusa depois
    broker.deliver('guaratracking/placa-b/cmd/resposta', {id: b.id, acao: 'ciclo_iniciar', ok: true});
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: a.id, acao: 'ciclo_iniciar', ok: false, erro: 'ciclo_ativo'});
    const cmds = (await mqttApi.snapshot()).commands ?? [];
    expect(cmds.find(c => c.id === a.id)?.status).toBe('refused');
    expect(cmds.find(c => c.id === b.id)?.status).toBe('executed');
  });

  it('uma resposta com o id de um comando, mas vinda de outra placa, não confirma esse comando', async () => {
    const {mqttApi} = await import('../src/services/mqtt');
    const a = await mqttApi.command({deviceId: 'placa-a', assetId: 'DEVICE-PLACA-A', type: 'open', payload: {}, scenario: 'normal'});
    broker.deliver('guaratracking/placa-b/cmd/resposta', {id: a.id, acao: 'ciclo_iniciar', ok: true});
    expect((await mqttApi.snapshot()).commands?.find(c => c.id === a.id)?.status).toBe('published');
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: a.id, acao: 'ciclo_iniciar', ok: true});
    expect((await mqttApi.snapshot()).commands?.find(c => c.id === a.id)?.status).toBe('executed');
  });

  it('dois alarmes de placas diferentes no mesmo milissegundo: respostas invertidas, recusa numa placa, cada um com o seu resultado', async () => {
    const {mqttApi} = await import('../src/services/mqtt');
    const {sendAlarm} = await import('../src/portfolio/alarm');
    await import('../src/portfolio/devicePosition'); // já carregado: o import dinâmico dentro do sendAlarm resolve na hora
    // as duas placas existem no broker
    broker.deliver('guaratracking/placa-a/status', {device_id: 'placa-a'});
    broker.deliver('guaratracking/placa-b/status', {device_id: 'placa-b'});
    vi.setSystemTime(new Date(T0.getTime() + 61_000)); // passa a carência de 60 s do painel
    broker.published.length = 0;
    const req = (asset: string, id: string) => ({id, assetId: asset, reason: 'saiu da usina sem NF de remessa.', seconds: 10, at: T0.toISOString()});
    const pa = sendAlarm(req('DEVICE-PLACA-A', 'AL-a'));
    const pb = sendAlarm(req('DEVICE-PLACA-B', 'AL-b'));
    for (let i = 0; i < 200 && broker.published.filter(p => p.topic.endsWith('/cmd')).length < 2; i++) await new Promise(r => setImmediate(r));
    const recs = (await mqttApi.snapshot()).commands?.filter(c => c.type === 'raw') ?? [];
    expect(recs).toHaveLength(2);
    expect(recs[0].issuedAt).toBe(recs[1].issuedAt); // os dois alarmes saíram no mesmo milissegundo
    const sentTo = (device: string) => broker.published.filter(p => p.topic === `guaratracking/${device}/cmd`).map(p => JSON.parse(p.text) as {id: string});
    const [ca] = sentTo('placa-a');
    const [cb] = sentTo('placa-b');
    expect(ca.id).not.toBe(cb.id);
    // B confirma primeiro; A recusa (por exemplo, placa desligada) e depois confirma na nova tentativa
    broker.deliver('guaratracking/placa-b/cmd/resposta', {id: cb.id, acao: 'alarme', ok: true});
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: ca.id, acao: 'alarme', ok: false, erro: 'dispositivo_desligado'});
    await vi.advanceTimersByTimeAsync(500);
    expect(await pb).toBe('enviado');
    await vi.advanceTimersByTimeAsync(5_000); // espera da nova tentativa
    const retry = sentTo('placa-a');
    expect(retry).toHaveLength(2);
    expect(retry[1].id).not.toBe(ca.id); // id novo a cada tentativa
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: retry[1].id, acao: 'alarme', ok: true});
    await vi.advanceTimersByTimeAsync(500);
    expect(await pa).toBe('enviado');
  });

  it('encerramento forçado: manda ciclo_encerrar "forcado" à placa do ativo e só dá ok com a resposta dela', async () => {
    const {sendForcedClose} = await import('../src/portfolio/deviceCommand');
    broker.published.length = 0;
    const p = sendForcedClose({id: 'DEVICE-PLACA-A', tag: 'placa-a'});
    for (let i = 0; i < 200 && !broker.published.some(m => m.topic === 'guaratracking/placa-a/cmd'); i++) await new Promise(r => setImmediate(r));
    const cmd = JSON.parse(broker.published.find(m => m.topic === 'guaratracking/placa-a/cmd')!.text) as {id: string; acao: string; valor: string};
    expect([cmd.acao, cmd.valor]).toEqual(['ciclo_encerrar', 'forcado']);
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: cmd.id, acao: 'ciclo_encerrar', ok: true, forcado: true});
    await vi.advanceTimersByTimeAsync(500);
    expect((await p).state).toBe('ok');
    // sem ciclo na placa: recusa, e o painel não deve tratar como encerrado
    const q = sendForcedClose({id: 'DEVICE-PLACA-A', tag: 'placa-a'});
    for (let i = 0; i < 200 && broker.published.filter(m => m.topic === 'guaratracking/placa-a/cmd').length < 2; i++) await new Promise(r => setImmediate(r));
    const cmd2 = JSON.parse(broker.published.filter(m => m.topic === 'guaratracking/placa-a/cmd')[1].text) as {id: string};
    broker.deliver('guaratracking/placa-a/cmd/resposta', {id: cmd2.id, acao: 'ciclo_encerrar', ok: false, erro: 'sem_ciclo_ativo'});
    await vi.advanceTimersByTimeAsync(500);
    expect((await q).state).toBe('recusado');
  });
});
