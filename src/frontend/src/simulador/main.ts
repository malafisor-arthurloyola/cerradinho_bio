// Página do celular (simulador.html): lê o GPS e publica no broker como se fosse o protótipo.
import mqtt, { type MqttClient } from 'mqtt';
import { handleCommand, initialState, move, simDeviceId, statusPayload, toggleSeal, type SimPosition, type SimState } from './protocolo';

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

function render() {
  $('ciclo').textContent = state.cycleActive ? `Aberto${state.nf ? ` · NF ${state.nf}` : ' · sem NF'}` : 'Sem ciclo';
  $('lacre').textContent = { integro: 'Íntegro', violado: 'Violado', indeterminado: 'Retirada autorizada' }[state.seal];
  $('botao-lacre').textContent = state.seal === 'violado' ? 'Fechar lacre' : 'Abrir lacre';
  $('posicao').textContent = position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)}${manual ? ' (movida à mão)' : ''}` : 'Aguardando o GPS';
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
    client!.subscribe(`guaratracking/${deviceId}/cmd`);
    publish('online', 'online', true);
    sendStatus();
  });
  client.on('close', () => { $('conexao').textContent = 'Sem conexão com o broker'; });
  client.on('error', e => log(`Erro do broker: ${e.message}`));
  client.on('message', (_topic, payload) => {
    if (!payload.length) return;
    const r = handleCommand(state, payload.toString(), position, Date.now());
    publish('cmd/resposta', r.response);
    r.events.forEach(type => { state = r.state; event(type); });
    if (r.alarmSeconds) { navigator.vibrate?.(r.alarmSeconds * 1000); log(`ALARME por ${r.alarmSeconds} s`); }
    if (r.response.acao !== 'posicao') log(`Comando ${r.response.acao}: ${r.response.ok ? 'executado' : `recusado (${r.response.erro})`}`);
    apply(r.state);
  });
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
};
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
