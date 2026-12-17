import mqtt, {type IClientOptions, type MqttClient, type Packet} from 'mqtt';
import type {
  Alert,
  AlertStatus,
  Asset,
  CommandInput,
  CommandRecord,
  CommandStatus,
  Event,
  Scenario,
  Snapshot,
} from './types';
import {mqttRuntime} from './runtime';
import {expectedResponseId, findCommand, makeCommandId, MAX_PAYLOAD_BYTES, payloadBytes} from './cmdContract';
import {reportedPosition} from './domain';
import {applyBatteryTelemetry} from './batteryContract';
import { isObserver } from '@/portfolio/observer';

type Json = Record<string, unknown>;

const now = () => new Date().toISOString();
const deviceAssetId = (deviceId: string) => `DEVICE-${deviceId.toUpperCase()}`;
const asNumber = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;
const asBoolean = (value: unknown): boolean | null => typeof value === 'boolean' ? value : null;
const asText = (value: unknown): string | null => typeof value === 'string' && value ? value : null;
const validIso = (value: unknown): string | null => {
  const text = asText(value);
  return text && Number.isFinite(Date.parse(text)) ? text : null;
};
const parseJson = (payload: Uint8Array): Json | null => {
  try {
    const parsed = JSON.parse(new TextDecoder().decode(payload));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Json : null;
  } catch {
    return null;
  }
};

function blankAsset(deviceId: string): Asset {
  return {
    id: deviceAssetId(deviceId),
    name: 'Protótipo ESP32',
    tag: deviceId,
    supplier: 'Não informado pelo dispositivo',
    owner: 'Não informado pelo dispositivo',
    nf: '',
    returnNf: null,
    departedAt: '',
    dueAt: '',
    returnedAt: null,
    closedAt: now(),
    seal: 'unknown',
    battery: null,
    batteryFault: false,
    connection: 'unknown',
    connectionReason: 'unknown',
    lastContact: null,
    queue: null,
    queueReportedAt: null,
    position: null,
    positions: [],
    intervalDays: 7,
    permanenceLimit: 150,
    cycleId: 'Aguardando status',
    gnss: 'unknown',
    overflow: 0,
    confirmed: 0,
  };
}

const snapshot: Snapshot = {
  asOf: now(),
  assets: [blankAsset(mqttRuntime.deviceId)],
  alerts: [],
  events: [],
  commands: [],
  archived: [],
};

// Dispositivo da mensagem em tratamento; o tópico guaratracking/<id>/... define qual é.
let activeDevice = mqttRuntime.deviceId;
const placeholderUntouched = (item: Asset) => item.cycleId === 'Aguardando status' && !item.lastContact && item.connection === 'unknown';
function asset(): Asset {
  const id = deviceAssetId(activeDevice);
  let found = snapshot.assets.find(item => item.id === id);
  if (!found) {
    found = blankAsset(activeDevice);
    // O espaço reservado do dispositivo configurado some quando outro dispositivo aparece.
    snapshot.assets = snapshot.assets.filter(item => !placeholderUntouched(item) || item.id === id);
    snapshot.assets.push(found);
  }
  return found;
}
const eventTitle = (type: string) => ({
  VIOLACAO_LACRE: 'Violação do lacre',
  VIOLACAO_LACRE_RESUMO: 'Resumo de violações do lacre',
  BATERIA_BAIXA: 'Bateria abaixo do limite',
  SENSOR_BATERIA_FALHA: 'Falha no sensor de bateria',
  CICLO_INICIADO: 'Ciclo iniciado',
  CICLO_ENCERRADO: 'Ciclo encerrado',
  AUTORIZACAO_REGISTRADA: 'Retirada autorizada',
  RETIRADA_AUTORIZADA: 'Retirada autorizada realizada',
  LACRE_FECHADO: 'Lacre fechado',
  LACRE_REAPLICADO: 'Lacre reaplicado',
  GNSS_SEM_FIX: 'GNSS sem posição válida',
  GNSS_RECUPERADO: 'GNSS recuperado',
  location_sample: 'Posição válida registrada',
  location_unavailable: 'Posição indisponível; última posição preservada',
}[type] || type.replaceAll('_', ' '));

function addAlert(kind: Alert['kind'], at: string) {
  const current = snapshot.alerts.find(item => item.assetId === asset().id && item.kind === kind && item.status !== 'resolved');
  if (!current) snapshot.alerts.unshift({id: `MQTT-AL-${kind}-${Date.now()}-${snapshot.alerts.length}`, assetId: asset().id, kind, at, status: 'open'});
}

function updateCommonState(message: Json, receivedAt: string, acceptBatteryTelemetry = true) {
  const current = asset();
  const deviceId = asText(message.device_id);
  if (deviceId) current.tag = deviceId;

  const seal = asText(message.lacre) || asText(message.seal);
  if (seal === 'violado' || seal === 'violated') current.seal = 'violated';
  if (seal === 'integro' || seal === 'intact') current.seal = 'intact';
  if (seal === 'autorizado' || seal === 'authorized') current.seal = 'authorized';

  if (acceptBatteryTelemetry) {
    const batteryTelemetry = applyBatteryTelemetry(current, message);
    // Abre somente na transição para o estado latched. Resolver o alerta não
    // rearma a RN10; o rearme ocorre apenas quando uma leitura passa de 25%.
    if (batteryTelemetry.lowTransition) {
      addAlert('battery', receivedAt);
    }
  }

  const cycleActive = asBoolean(message.ciclo_ativo);
  const cycleId = asNumber(message.ciclo_id) ?? asText(message.ciclo_id);
  if (cycleActive !== null) {
    current.closedAt = cycleActive ? null : receivedAt;
    current.cycleId = cycleActive ? String(cycleId ?? 'Ativo') : 'Sem ciclo';
  } else if (cycleId !== null) current.cycleId = String(cycleId);

  // A placa manda "nf" em todo status, vazio quando o ciclo não tem NF de remessa: o vazio também vale, senão a NF
  // do ciclo anterior fica no painel e a saída sem NF do ciclo seguinte não gera aviso.
  if (typeof message.nf === 'string') current.nf = message.nf.trim();
  const daysOutside = asNumber(message.dias_fora);
  if (daysOutside !== null) current.departedAt = new Date(Date.parse(receivedAt) - daysOutside * 86400000).toISOString();

  const fix = asBoolean(message.gnss_fix) ?? asBoolean(message.fix_valid);
  if (fix !== null) current.gnss = fix ? 'fix' : 'no_fix';

  const queueValue = asNumber(message.fila);
  const queueObject = message.fila && typeof message.fila === 'object' ? message.fila as Json : null;
  const pending = queueValue ?? asNumber(queueObject?.pendentes);
  if (pending !== null) {
    current.queue = pending;
    current.queueReportedAt = receivedAt;
  }
  const lost = asNumber(queueObject?.perdidos);
  if (lost !== null) current.overflow = lost;
}

function applyPosition(message: Json, receivedAt: string, retained = false) {
  const current = asset();
  const positionObject = message.posicao && typeof message.posicao === 'object' ? message.posicao as Json : null;
  const lat = asNumber(message.lat) ?? asNumber(message.latitude) ?? asNumber(message.last_valid_latitude) ?? asNumber(positionObject?.latitude);
  const lng = asNumber(message.lon) ?? asNumber(message.longitude) ?? asNumber(message.last_valid_longitude) ?? asNumber(positionObject?.longitude);
  if (lat === null || lng === null) return;
  const capturedAt = validIso(positionObject?.captured_at) || validIso(message.captured_at);
  const ageSeconds = asNumber(message.gnss_idade_s);
  const position = !capturedAt && ageSeconds !== null
    ? reportedPosition(lat, lng, ageSeconds, receivedAt, retained, current.position)
    : {label: 'Última posição válida do ESP32', lat, lng, at: capturedAt};
  current.position = position;
  // Posição recente com fix: vale mais que um status retido antigo que dizia "sem fix" (o status sai a cada 60 s).
  if (!retained && ageSeconds !== null && ageSeconds < 60 && asBoolean(message.fix_valid) !== false && asBoolean(message.gnss_fix) !== false) current.gnss = 'fix';
  const history = current.positions || [];
  const last = history.at(-1);
  // Cada status repete a última posição: o histórico só ganha uma linha quando ela muda.
  const repeated = last?.lat === lat && last.lng === lng && (ageSeconds !== null || last.at === position.at);
  current.positions = [...(repeated ? history.slice(0, -1) : history), position].slice(-50);
}

function receiveStatus(message: Json, packet: Packet, receivedAt: string) {
  updateCommonState(message, receivedAt);
  applyPosition(message, receivedAt, Boolean((packet as {retain?: boolean}).retain));
  // Modo economia (#269): o status diz de quanto em quanto tempo a placa volta e a zona em relação às cercas.
  asset().janelaS = message.modo === 'economia' ? asNumber(message.janela_s) ?? undefined : undefined;
  asset().zona = typeof message.zona === 'string' ? message.zona : undefined;
  const reportedAt = validIso(message.reported_at);
  if (!(packet as {retain?: boolean}).retain) asset().lastContact = receivedAt;
  else if (!asset().lastContact && reportedAt) asset().lastContact = reportedAt;
}

function receiveOnline(payload: Uint8Array, packet: Packet, receivedAt: string) {
  const text = new TextDecoder().decode(payload).trim();
  const message = parseJson(payload);
  const state = message ? asText(message.state) : text;
  asset().connection = state === 'online' ? 'connected' : state === 'offline' ? 'disconnected' : 'unknown';
  asset().connectionReason = state === 'online' ? 'connected' : state === 'offline' ? 'lwt' : 'unknown';
  asset().connectionAt = receivedAt;
  const reportedAt = message ? validIso(message.reported_at) : null;
  if (!(packet as {retain?: boolean}).retain && state === 'online') asset().lastContact = receivedAt;
  else if (!asset().lastContact && reportedAt) asset().lastContact = reportedAt;
}

function receiveEvent(message: Json, receivedAt: string) {
  // Eventos podem sair da fila muito depois de ocorrerem. Seus campos de
  // bateria são históricos e não podem substituir o status atual.
  updateCommonState(message, receivedAt, false);
  applyPosition(message, receivedAt);
  const type = asText(message.type) || asText(message.tipo) || 'EVENTO_MQTT';
  const occurredAt = validIso(message.occurred_at) || receivedAt;
  const critical = asBoolean(message.critical) ?? asBoolean(message.critico) ?? false;
  const record: Event = {
    id: asText(message.event_id) || `MQTT-EV-${Date.now()}-${snapshot.events.length}`,
    assetId: asset().id,
    cycleId: asset().cycleId,
    tag: asset().tag,
    title: eventTitle(type),
    kind: critical ? 'critical' : type.includes('RECUS') || type.includes('FALHA') || type.includes('BAIXA') || type.includes('SEM_FIX') ? 'warning' : type.includes('RECUPERADO') || type.includes('INICIADO') ? 'success' : 'info',
    occurredAt,
    receivedAt,
  };
  if (!snapshot.events.some(item => item.id === record.id)) snapshot.events.unshift(record);
  if (type === 'VIOLACAO_LACRE' || type === 'VIOLACAO_LACRE_RESUMO') {
    asset().seal = 'violated';
    addAlert('seal', occurredAt);
  }
  // O evento de recuperação do GNSS não traz campo de fix: sem isto o painel ficava em "sem fix" até o próximo status.
  if (type === 'GNSS_RECUPERADO') asset().gnss = 'fix';
  if (type === 'GNSS_SEM_FIX') asset().gnss = 'no_fix';
  if (type === 'BATERIA_BAIXA') {
    const current = asset();
    // Um evento atrasado não rebaixa uma leitura atual já recuperada.
    if ((current.battery === null && !current.batteryFault) ||
        (current.battery !== null && current.battery < 20)) {
      const wasLatched = Boolean(current.batteryLatched);
      current.batteryLatched = true;
      if (!wasLatched) addAlert('battery', occurredAt);
    }
  }
  if (type === 'SENSOR_BATERIA_FALHA') {
    // O evento pode sair da fila depois de um status válido mais recente. Só
    // registra a falha quando ainda não existe uma leitura atual a preservar.
    if (asset().battery === null) asset().batteryFault = true;
  }
  asset().lastContact = receivedAt;
}

function commandStep(command: CommandRecord, status: CommandStatus, at: string) {
  if (command.steps.at(-1)?.status !== status) command.steps.push({status, at});
  command.status = status;
}

// Respostas do comando `posicao` que o dashboard pede sozinho para ter uma leitura nova; não entram no histórico de comandos.
type PositionReply = { deviceId: string; at: string; id: string; message: Json };
const positionReplies: PositionReply[] = [];

let commandSeq = 0; // contador do navegador para o id dos comandos (ver makeCommandId)

function receiveResponse(message: Json, receivedAt: string, deviceId?: string) {
  const id = asText(message.id) || asText(message.command_id) || '';
  if (id.startsWith('pos-')) {
    positionReplies.push({ deviceId: activeDevice, at: receivedAt, id, message });
    if (positionReplies.length > 20) positionReplies.shift();
    return;
  }
  const command = findCommand(snapshot.commands ?? [], id, deviceId);
  if (!command) return;
  command.responseText = JSON.stringify(message);
  const accepted = asBoolean(message.ok) ?? (asText(message.status) === 'aceito');
  commandStep(command, accepted ? 'executed' : 'refused', receivedAt);
  const error = asText(message.erro) || asText(message.motivo);
  const source = mqttRuntime.source === 'esp32' ? 'ESP32' : 'simulador MQTT';
  command.reason = accepted ? `Comando executado e confirmado pelo ${source}.` : `Comando recusado pelo ${source}${error ? `: ${error}` : '.'}`;
  const resultCycle = asNumber(message.ciclo_id);
  if (resultCycle !== null) command.resultCycleId = String(resultCycle);
}

const actionByType: Partial<Record<CommandInput['type'], string>> = {
  open: 'ciclo_iniciar',
  remittance: 'remessa',
  authorize: 'autorizar',
  return_nf: 'nf_retorno',
  close: 'ciclo_encerrar',
};

class MqttGateway {
  private client: MqttClient | null = null;
  private connecting: Promise<void> | null = null;
  private subscription: Promise<void> | null = null;
  private subscribed = false;
  private hasSnapshot = false;
  private awaitingFreshStatus = false;
  private lastUpdateAt: string | null = null;
  private timeoutHandles = new Map<string, ReturnType<typeof setTimeout>>();

  /** Pede a posição ao dispositivo na hora (comando `posicao`): a resposta chega em cmd/resposta. */
  async requestPosition(deviceId?: string) {
    if (isObserver) return; // modo observador: só escuta, nunca pede a posição
    await this.connect();
    if (!this.client?.connected) return;
    this.client.publish(`guaratracking/${deviceId || mqttRuntime.deviceId}/cmd`, JSON.stringify({ id: makeCommandId('pos', Date.now(), ++commandSeq), acao: 'posicao' }), { qos: 0, retain: false });
  }

  /** Publica no `cmd` um comando retido, lido pela placa quando ela acordar (comando `cercas`, #269). */
  async publishRetained(deviceId: string, text: string) {
    if (isObserver) return;
    await this.connect();
    if (!this.client?.connected) throw new Error('Dashboard desconectado do broker MQTT.');
    await new Promise<void>((resolve, reject) => this.client!.publish(`guaratracking/${deviceId}/cmd`, text, { qos: 1, retain: true }, error => (error ? reject(error) : resolve())));
  }

  isConnected() {
    return this.client?.connected === true && this.subscribed;
  }

  connect() {
    if (this.isConnected()) return Promise.resolve();
    if (this.connecting) return this.connecting;
    if (!this.client) this.createClient();
    this.connecting = new Promise<void>((resolve, reject) => {
      const client = this.client!;
      const cleanup = () => {
        clearTimeout(timer);
        client.removeListener('connect', waitForSubscription);
      };
      const waitForSubscription = () => {
        this.subscription?.then(
          () => { cleanup(); resolve(); },
          error => { cleanup(); reject(error); },
        );
      };
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error('Tempo esgotado ao conectar e assinar o broker MQTT.'));
      }, 6000);
      if (client.connected) waitForSubscription();
      else client.once('connect', waitForSubscription);
    }).finally(() => { this.connecting = null; });
    return this.connecting;
  }

  private createClient() {
    const options: IClientOptions = {
      clientId: `guaratracking-dashboard-${crypto.randomUUID().slice(0, 8)}`,
      clean: true,
      reconnectPeriod: 2000,
      connectTimeout: 5000,
      keepalive: 15,
      resubscribe: false,
      username: mqttRuntime.username,
      password: mqttRuntime.password,
    };
    const client = mqtt.connect(mqttRuntime.url, options);
    this.client = client;
    const prefix = 'guaratracking/+/';
    const topics = [`${prefix}status`, `${prefix}evento`, `${prefix}online`, `${prefix}cmd/resposta`];
    client.on('connect', () => {
      const subscription = client.subscribeAsync(topics, {qos: 0}).then(grants => {
        if (this.subscription !== subscription || !client.connected) return;
        if (grants.length !== topics.length || grants.some(grant => grant.qos === 128)) {
          throw new Error('O broker MQTT recusou a assinatura dos tópicos do dispositivo.');
        }
        this.subscribed = true;
      });
      this.subscription = subscription;
      // Na primeira conexão, connect() encaminha o erro. Nas demais, a interface segue sinalizando a queda.
      void subscription.catch(() => {});
    });
    client.on('message', (topic, payload, packet) => {
      const [root, deviceId, ...rest] = topic.split('/');
      if (root !== 'guaratracking' || !deviceId) return;
      activeDevice = deviceId;
      const receivedAt = now();
      const suffix = rest.join('/');
      if (suffix === 'online') {
        receiveOnline(payload, packet, receivedAt);
        return;
      }
      const message = parseJson(payload);
      if (!message) return;
      if (suffix === 'status') {
        receiveStatus(message, packet, receivedAt);
        // Em uma sessão nova, o retido é a primeira atualização visível do painel.
        // Após uma queda, só um status novo confirma a retomada.
        if (packet.cmd === 'publish') {
          if (!packet.retain) this.awaitingFreshStatus = false;
          if (!this.awaitingFreshStatus) this.lastUpdateAt = receivedAt;
        }
      }
      if (suffix === 'evento') {
        receiveEvent(message, receivedAt);
        this.lastUpdateAt = receivedAt;
      }
      if (suffix === 'cmd/resposta') receiveResponse(message, receivedAt, deviceId);
    });
    const markStale = () => { if (this.hasSnapshot) this.awaitingFreshStatus = true; };
    client.on('close', () => {
      this.subscribed = false;
      this.subscription = null;
      markStale();
    });
  }

  async getSnapshot() {
    if (!this.hasSnapshot) {
      await this.connect();
      this.hasSnapshot = true;
    }
    const connected = this.isConnected();
    if (!connected) this.awaitingFreshStatus = true;
    return structuredClone({
      ...snapshot,
      asOf: now(),
      mqtt: {connected, stale: this.awaitingFreshStatus, lastUpdateAt: this.lastUpdateAt},
    });
  }

  async command(input: CommandInput) {
    await this.connect();
    const raw = input.type === 'raw';
    const action = actionByType[input.type];
    if (!raw && !action) throw new Error('Esta ação administrativa não existe no protocolo MQTT do ESP32.');
    const rawText = raw ? input.payload.raw ?? '' : '';
    if (raw && !rawText.trim()) throw new Error('Informe o JSON a publicar em cmd.');
    if (raw && payloadBytes(rawText) > MAX_PAYLOAD_BYTES) throw new Error(`O JSON passa de ${MAX_PAYLOAD_BYTES} bytes, o limite do ESP32.`);
    if (!this.isConnected()) throw new Error('Dashboard desconectado do broker MQTT.');
    activeDevice = mqttRuntime.deviceId; // comandos vão para o dispositivo configurado
    const id = makeCommandId('web', Date.now(), ++commandSeq);
    const issuedAt = now();
    const record: CommandRecord = {
      ...input,
      deviceId: input.deviceId || mqttRuntime.deviceId,
      id,
      tag: asset().tag,
      cycleId: String(asset().cycleId || 'Desconhecido'),
      issuedAt,
      expiresAt: new Date(Date.now() + 10000).toISOString(),
      status: 'created',
      reason: 'Preparando publicação no broker.',
      steps: [{status: 'created', at: issuedAt}],
    };
    snapshot.commands ??= [];
    snapshot.commands.push(record);
    const payload: Json = {id, acao: action};
    if (input.type === 'remittance') payload.valor = input.payload.nf;
    record.sentText = raw ? rawText : JSON.stringify(payload);
    if (raw) record.responseId = expectedResponseId(rawText);
    const topic = `guaratracking/${input.deviceId || mqttRuntime.deviceId}/cmd`; // o dispositivo vinculado, quando informado
    try {
      await new Promise<void>((resolve, reject) => this.client!.publish(topic, record.sentText!, {qos: 0, retain: false}, error => error ? reject(error) : resolve()));
    } catch (error) {
      commandStep(record, 'timeout', now());
      record.reason = `Falha ao publicar no broker MQTT${error instanceof Error ? `: ${error.message}` : '.'}`;
      throw error;
    }
    if (record.status === 'created') {
      commandStep(record, 'published', now());
      record.reason = 'Publicado; aguardando cmd/resposta do ESP32.';
    }
    this.timeoutHandles.set(id, setTimeout(() => {
      if (record.status === 'published' || record.status === 'received') {
        commandStep(record, 'timeout', now());
        record.reason = 'Nenhuma cmd/resposta recebida em 10 segundos. Confira status e eventos antes de repetir.';
      }
      this.timeoutHandles.delete(id);
    }, 10000));
    return structuredClone(record);
  }

  updateAlert(id: string, status: AlertStatus, reason: string) {
    const alert = snapshot.alerts.find(item => item.id === id);
    if (!alert) throw new Error('Alerta não encontrado.');
    alert.status = status;
    alert.actions ??= [];
    alert.actions.push({status, actor: 'Operador do dashboard', reason, at: now()});
    return structuredClone(alert);
  }

  reset() {
    snapshot.assets = [blankAsset(mqttRuntime.deviceId)];
    snapshot.alerts = [];
    snapshot.events = [];
    snapshot.commands = [];
    snapshot.archived = [];
    snapshot.asOf = now();
    return {ok: true};
  }
}

const gateway = new MqttGateway();

// Superfície determinística usada apenas pelos testes de contrato MQTT. Não
// abre conexão: injeta status/eventos diretamente no mesmo estado do gateway.
export const __mqttBatteryTest = {
  reset: () => gateway.reset(),
  receiveStatus: (message: Json, receivedAt = '2026-12-02T12:00:00.000Z') =>
    receiveStatus(message, {} as Packet, receivedAt),
  receiveEvent: (message: Json, receivedAt = '2026-12-02T12:00:01.000Z') =>
    receiveEvent(message, receivedAt),
  resolveBatteryAlert: () => {
    const alert = snapshot.alerts.find(item => item.kind === 'battery' && item.status !== 'resolved');
    if (alert) gateway.updateAlert(alert.id, 'resolved', 'Resolvido no teste');
  },
  snapshot: () => structuredClone(snapshot),
};

export const mqttApi = {
  snapshot: () => gateway.getSnapshot(),
  isConnected: () => gateway.isConnected(),
  requestPosition: (deviceId?: string) => gateway.requestPosition(deviceId),
  publishRetained: (deviceId: string, text: string) => gateway.publishRetained(deviceId, text),
  takePositionReplies: () => positionReplies.splice(0),
  updateAlert: async (id: string, status: AlertStatus, reason: string) => gateway.updateAlert(id, status, reason),
  registerAsset: async (_input: Record<string, string>) => { throw new Error('Cadastro de ativos depende do backend e não é enviado ao ESP32.'); },
  command: (input: CommandInput) => gateway.command(input),
  scenario: async (_id: string, _scenario: Scenario) => { throw new Error('Cenários sintéticos estão desativados no modo MQTT.'); },
  reset: async () => gateway.reset(),
};
