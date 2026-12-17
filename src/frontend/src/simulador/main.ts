// Página do celular (simulador.html): lê o GPS e publica no broker como se fosse o protótipo.
import mqtt, { type MqttClient } from 'mqtt';
import { handleCommand, initialState, move, simDeviceId, statusPayload, toggleSeal, type SimPosition, type SimState } from './protocolo';
import { BACKLIGHT_MS, COLUMNS, IDENTIFICATION, MESSAGE_MS, SCREEN_COUNT, commandMessage, fit, screenLines, sealMessage, type Lines } from './lcd';

const URL_BROKER = import.meta.env.VITE_MQTT_URL as string | undefined;
const KEY = 'guaratracking.simulador-celular';
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const saved: { name?: string; state?: SimState } = JSON.parse(localStorage.getItem(KEY) || '{}');
let state: SimState = saved.state ?? initialState();
let position: SimPosition | null = null;
let manual = false; // posição movida pelos botões: o GPS deixa de sobrescrever
let client: MqttClient | null = null;
let deviceId = '';
let timer = 0;
// LCD: tela atual, mensagem curta por cima dela e a última vez que algo acendeu a luz.
let screen = IDENTIFICATION;
let message: { lines: Lines; at: number } | null = null;
let usedAt = 0;

$<HTMLInputElement>('nome').value = saved.name ?? `celular-${Math.random().toString(36).slice(2, 6)}`;

const save = () => localStorage.setItem(KEY, JSON.stringify({ name: $<HTMLInputElement>('nome').value, state }));
const log = (text: string) => {
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('pt-BR')} · ${text}`;
  $('log').prepend(li);
};
const publish = (suffix: string, payload: unknown, retain = false) =>
  client?.publish(`guaratracking/${deviceId}/${suffix}`, typeof payload === 'string' ? payload : JSON.stringify(payload), { qos: 0, retain });
const event = (type: string) => publish('evento', { device_id: deviceId, type, ciclo_id: state.cycleId, critical: type === 'VIOLACAO_LACRE' });

const lcdLit = () => !!client && Date.now() - usedAt < BACKLIGHT_MS;
function renderLcd() {
  const lit = lcdLit();
  if (message && Date.now() - message.at >= MESSAGE_MS) message = null;
  const lines: Lines = !lit ? ['', ''] : message?.lines ?? screenLines(screen, {
    state, deviceId, linkUp: !!client?.connected, queued: 0,
    positionAgeS: position ? Math.max(0, Math.round((Date.now() - position.at) / 1000)) : null,
  });
  $('lcd').classList.toggle('apagado', !lit);
  $('lcd').setAttribute('aria-label', lit ? `LCD: ${lines.join(' · ')}` : 'LCD apagado');
  lines.forEach((text, row) => {
    const cells = $('lcd').children[row].children;
    for (let i = 0; i < COLUMNS; i++) cells[i].textContent = text[i] ?? '';
  });
  $('lcd-aviso').textContent = lit ? '' : client ? 'Luz apagada por falta de uso, como na placa. Toque em Voltar ou Avançar.' : 'Desligado. Toque em Ligar.';
}
function show(lines: Lines | null) {
  usedAt = Date.now();
  if (lines) message = { lines: fit(lines), at: usedAt };
  renderLcd();
}
/** Avançar (1) ou voltar (-1) pelos botões da página ou pelo painel: troca a tela e fecha a mensagem. */
function changeScreen(step: 1 | -1) {
  screen = (screen + step + SCREEN_COUNT) % SCREEN_COUNT;
  message = null;
  show(null);
}

function render() {
  $('ciclo').textContent = state.cycleActive ? `Aberto${state.nf ? ` · NF ${state.nf}` : ' · sem NF'}` : 'Sem ciclo';
  $('lacre').textContent = { integro: 'Íntegro', violado: 'Violado', indeterminado: 'Retirada autorizada' }[state.seal];
  $('botao-lacre').textContent = state.seal === 'violado' ? 'Fechar lacre' : 'Abrir lacre';
  $('posicao').textContent = position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}${manual ? ' (movida à mão)' : ''}` : 'Aguardando o GPS';
  renderLcd();
}
function sendStatus() {
  if (!client?.connected) return;
  if (manual && position) position = { ...position, at: Date.now() };
  publish('status', statusPayload(state, deviceId, position, Date.now()), true);
}
function apply(next: SimState) {
  state = next;
  save();
  render();
  sendStatus();
}

function connect() {
  if (!URL_BROKER) return log('Falta VITE_MQTT_URL no .env.local do computador.');
  deviceId = simDeviceId($<HTMLInputElement>('nome').value);
  $<HTMLInputElement>('nome').value = deviceId;
  save();
  const online = `guaratracking/${deviceId}/online`;
  client = mqtt.connect(URL_BROKER, {
    clientId: `gt-sim-${deviceId}-${Math.random().toString(36).slice(2, 7)}`,
    username: (import.meta.env.VITE_MQTT_USERNAME as string | undefined) || undefined,
    password: (import.meta.env.VITE_MQTT_PASSWORD as string | undefined) || undefined,
    will: { topic: online, payload: 'offline', qos: 1, retain: true },
  });
  client.on('connect', () => {
    $('conexao').textContent = `Ligado como ${deviceId}`;
    log('Conectado ao broker.');
    show(['MQTT ok', /^(wss|mqtts):/.test(URL_BROKER) ? 'TLS' : 'broker local']);
    client!.subscribe(`guaratracking/${deviceId}/cmd`);
    publish('online', 'online', true);
    sendStatus();
  });
  let wasUp = false;
  client.on('connect', () => { wasUp = true; });
  client.on('close', () => {
    $('conexao').textContent = 'Sem conexão com o broker';
    if (wasUp && client) show(['Sem sinal', 'na fila: 0']);
    wasUp = false;
  });
  client.on('error', e => log(`Erro do broker: ${e.message}`));
  client.on('message', (_topic, payload) => {
    if (!payload.length) return;
    const r = handleCommand(state, payload.toString(), position, Date.now());
    publish('cmd/resposta', r.response);
    r.events.forEach(type => { state = r.state; event(type); });
    if (r.alarmSeconds) { navigator.vibrate?.(r.alarmSeconds * 1000); log(`ALARME por ${r.alarmSeconds} s`); }
    if (r.response.acao !== 'posicao') log(`Comando ${r.response.acao}: ${r.response.ok ? 'executado' : `recusado (${r.response.erro})`}`);
    apply(r.state);
    if (r.response.acao === 'avancar') changeScreen(1);
    else if (r.response.acao === 'voltar') changeScreen(-1);
    else show(commandMessage(r.state, r.response));
  });
  screen = IDENTIFICATION;
  message = null;
  usedAt = Date.now();
  renderLcd();
  timer = window.setInterval(sendStatus, 5000);
  navigator.wakeLock?.request('screen').catch(() => undefined);
  $<HTMLButtonElement>('ligar').disabled = true;
  $<HTMLButtonElement>('desligar').disabled = false;
  $<HTMLInputElement>('nome').disabled = true;
}

function disconnect() {
  window.clearInterval(timer);
  // Apaga as mensagens retidas, para o simulador não continuar aparecendo nos painéis da equipe.
  publish('status', '', true);
  publish('online', '', true);
  client?.end();
  client = null;
  renderLcd();
  $('conexao').textContent = 'Desligado';
  log('Simulador desligado e removido do broker.');
  $<HTMLButtonElement>('ligar').disabled = false;
  $<HTMLButtonElement>('desligar').disabled = true;
  $<HTMLInputElement>('nome').disabled = false;
}

$('ligar').onclick = connect;
$('desligar').onclick = disconnect;
$('botao-lacre').onclick = () => {
  const r = toggleSeal(state);
  state = r.state;
  event(r.event);
  apply(r.state);
  if (client) show(sealMessage(r.event));
};
// Como na placa: com a luz apagada, o primeiro toque só acende.
for (const [id, step] of [['lcd-voltar', -1], ['lcd-avancar', 1]] as const) {
  $(id).onclick = () => {
    if (!client) return;
    if (lcdLit()) changeScreen(step);
    else show(null);
  };
}
for (const row of $('lcd').children) row.append(...Array.from({ length: COLUMNS }, () => document.createElement('span')));
window.setInterval(renderLcd, 250);
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-mover]')) {
  b.onclick = () => {
    const [north, east] = b.dataset.mover!.split(',').map(Number);
    manual = true;
    position = { ...move(position ?? { lat: -18.3935, lng: -52.6622 }, north, east), at: Date.now() };
    render();
    sendStatus();
  };
}
$('gps').onclick = () => { manual = false; render(); };

if (navigator.geolocation) {
  navigator.geolocation.watchPosition(
    p => {
      if (manual) return;
      position = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() };
      render();
    },
    e => log(`GPS indisponível (${e.message}). Use os botões para mover.`),
    { enableHighAccuracy: true, maximumAge: 2000 },
  );
  if (!window.isSecureContext) log('Página sem HTTPS: o navegador bloqueia o GPS. Rode "npm run celular" no computador.');
} else log('Este navegador não tem GPS. Use os botões para mover.');
render();
