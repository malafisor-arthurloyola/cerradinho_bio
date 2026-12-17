import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const exec = promisify(execFile);
const tracks = [
  ['01_evento', 9.131], ['02_legenda', 13.376], ['03_esp32', 16.341], ['04_entradas', 13.995],
  ['05_lacre', 15.381], ['06_saidas', 15.211], ['07_atuadores', 16.704], ['08_topologia', 15.936],
  ['09_offline', 16.576], ['10_mqtt', 16.277], ['11_dashboard', 14.891], ['12_fluxo', 15.787],
  ['13_rf', 18.368], ['14_rnf', 23.610], ['15_evidencias', 14.379], ['16_fechamento', 15.339],
];

await mkdir('assets/voice-v2', { recursive: true });
let timeline = 0;
let html = await readFile('index.html', 'utf8');
for (const [index, [name]] of tracks.entries()) {
  const { stdout } = await exec('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nokey=1:noprint_wrappers=1', `assets/voice-elevenlabs/${name}.mp3`]);
  const source = Number(stdout.trim());
  if (!Number.isFinite(source)) throw new Error(`Duração inválida para ${name}`);
  await exec('ffmpeg', ['-y', '-i', `assets/voice-elevenlabs/${name}.mp3`, '-ar', '48000', '-ac', '2', `assets/voice-v2/${name}.wav`]);
  const chapter = String(index + 1).padStart(2, '0');
  const sceneDuration = source + 0.75;
  const start = timeline.toFixed(3);
  html = html.replace(new RegExp(`(<section class="clip scene" id="s${chapter}" data-start=")[^"]+(" data-duration=")[^"]+"`), `$1${start}$2${sceneDuration.toFixed(3)}"`);
  html = html.replace(new RegExp(`(<audio id="v${chapter}" class="clip" src="assets/voice-v2/${name}\\.wav" data-start=")[^"]+(" data-duration=")[^"]+"`), `$1${start}$2${source.toFixed(3)}"`);
  timeline += sceneDuration;
  console.log(`${name}: ${source.toFixed(3)}s; cena ${sceneDuration.toFixed(3)}s`);
}
html = html.replace(/(<div id="root" data-composition-id="main" data-start="0" data-duration=")[^"]+"/, `$1${timeline.toFixed(3)}"`);
await writeFile('index.html', html);
