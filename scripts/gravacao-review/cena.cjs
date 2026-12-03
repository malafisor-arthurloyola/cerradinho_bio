// Gravação do fluxo de uso do painel (dados reais, painel motor SEM alarme automático). Uso:
//   node cena.cjs --url http://127.0.0.1:5178 --contagem 10 --nome cena
const path = require('path'), fs = require('fs'), { execFileSync, spawn } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const { chromium } = require(path.resolve(__dirname, '../../src/frontend/node_modules/playwright'));
const base = arg('url', 'http://127.0.0.1:5178'), cont = Number(arg('contagem', 10)), nome = arg('nome', 'cena'), espera = Number(arg('espera', 60));
const fixMax = Number(arg('fixmax', 8)); // segundos esperando o fix no painel antes da contagem (o fix já foi confirmado na placa)
const pasta = arg('pasta', 'C:/Users/Inteli/Videos/GuaraTracking-gravacao');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const beep = (f, ms) => { try { spawn('powershell', ['-NoProfile', '-Command', '[console]::beep(' + f + ',' + ms + ')'], { stdio: 'ignore', windowsHide: true }); } catch (e) { /* sem som */ } };
// Tela simples e grande: limpa a janela e mostra só uma frase.
const big = (txt) => { console.clear(); console.log('\n\n\n          ' + txt + '\n\n\n'); };
let T0 = Date.now();
const FFMPEG = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return 'ffmpeg'; } catch (e) { return null; } })();
(async () => {
  if (process.argv.includes('--dry-run')) { // só confere o ambiente e mostra a contagem: não abre o painel, não grava e não envia nada
    for (let s = 3; s > 0; s--) { big('TESTE (dry-run)     ' + s); beep(1000, 200); await sleep(1000); }
    const pw = (process.env.LOCALAPPDATA || '') + '\\ms-playwright\\ffmpeg-1013\\ffmpeg-win64.exe';
    let panel = 'nao respondeu';
    try { const r = await fetch(base + '/'); panel = 'responde ' + r.status; } catch (e) { /* servidor parado */ }
    big('DRY-RUN OK');
    console.log('   Painel ' + base + ': ' + panel);
    console.log('   ffmpeg do Playwright (gravacao): ' + (fs.existsSync(pw) ? 'ok' : 'FALTA'));
    console.log('   ffmpeg no PATH (conversao para mp4): ' + (FFMPEG ? 'ok' : 'nao encontrado (fica o .webm)'));
    console.log('   Pasta de saida: ' + pasta);
    return;
  }
  fs.mkdirSync(pasta, { recursive: true });
  big('Preparando...');
  const tmp = path.join(process.env.TEMP, 'gt-gravacao', 'raw-' + Date.now());
  const b = await chromium.launch({ channel: 'chrome', args: ['--hide-scrollbars'] });
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: tmp, size: { width: 1920, height: 1080 } } });
  const p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  const tLoad = Date.now();
  for (let i = 1; i <= 3; i++) { try { await p.goto(base + '/', { waitUntil: 'domcontentloaded', timeout: 90000 }); break; } catch (e) { if (i === 3) throw e; await sleep(3000); } }
  await p.waitForFunction(() => /Dispositivo: conectado/.test(document.querySelector('.device-chip')?.textContent || ''), null, { timeout: 90000 }).catch(() => {});
  // Espera curta pelo fix no painel (chip "posição há N s" com N pequeno); esse trecho é cortado do vídeo.
  const tFix = Date.now();
  while (Date.now() - tFix < fixMax * 1000) {
    const chip = await p.locator('.device-chip').innerText().catch(() => '');
    const m = chip.match(/posição há (\d+) s/);
    if (m && Number(m[1]) <= 30) break;
    await sleep(1000);
  }
  const preroll = (Date.now() - tLoad) / 1000;
  // Contagem grande e simples
  for (let s = cont; s > 0; s--) { big('Fix ok     ' + s); beep(1000, 250); await sleep(1000); }
  big('GRAVANDO');
  T0 = Date.now();

  // Navegação SEM recarregar a página (clica no menu): o estado e os avisos ficam na memória do painel.
  const go = async (nome) => { await p.locator('nav a.nav-link', { hasText: nome }).first().click().catch(() => {}); };
  const persona = async (re) => { const x = p.locator('a.persona-tab', { hasText: re }); if (await x.count()) await x.first().evaluate(el => el.click()).catch(() => {}); };
  const rolar = async () => { await p.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })).catch(() => {}); };
  const ficha = async () => { const l = p.locator('main a[href^="/ativos/"]:not([href="/ativos/novo"])').first(); if (await l.count()) { await l.click().catch(() => {}); return true; } return false; };
  const problema = async () => /Problema · \d+ cr[ií]ticos/i.test(await p.locator('.led-status').innerText().catch(() => ''));

  // 1. PCM abre o ciclo
  await go('Novo envio'); await sleep(3000);
  await p.getByText('Abrir ciclo na placa').first().click().catch(() => {});
  await p.waitForSelector('[role=status].status', { timeout: 15000 }).catch(() => {}); await sleep(4500);
  // 2. Mapa
  await go('Onde estão'); await sleep(8000);
  // 3. Avisos e ficha antes de romper
  await go('Avisos'); await sleep(5000);
  await go('Trajetórias'); await sleep(1500); if (await ficha()) { await sleep(2500); await rolar(); await sleep(3500); }
  // 4. Fiscal lança a NF
  await persona(/Clarice/); await sleep(800); await go('Pendências'); await sleep(2500);
  const row = p.locator('.fiscal-row').first();
  if (await row.count()) {
    await row.click(); await sleep(800);
    await p.locator('input[placeholder="NF-000123"]').first().fill('NF-' + String(Date.now()).slice(-6));
    await p.locator('input.mono[inputmode=decimal]').first().fill('1500');
    await p.locator('input[type=checkbox]').first().check();
    await p.locator('button[type=submit]').first().click();
    await p.waitForSelector('text=NF registrada na placa', { timeout: 15000 }).catch(() => {}); await sleep(4500);
  } else { await sleep(3000); }
  // 5. Romper o lacre
  await persona(/Geraldo/); await sleep(800); await go('Painel'); await sleep(1500);
  big('>>> PUXE O JUMPER AGORA <<<'); beep(1500, 900);
  const tPuxe = Date.now(); let violado = false;
  while (Date.now() - tPuxe < espera * 1000) { if (await problema()) { violado = true; break; } await sleep(400); }
  const dPuxe = ((Date.now() - tPuxe) / 1000).toFixed(1);
  big(violado ? 'Lacre violado detectado' : 'Lacre NAO detectado (' + espera + ' s)');
  await sleep(3000); await go('Avisos'); await sleep(6000);
  if (await ficha()) { await sleep(3000); await rolar(); await sleep(4000); }
  // 6. Fechar o lacre
  big('>>> FECHE O JUMPER <<<'); beep(900, 900);
  const tFecha = Date.now(); let integro = false;
  while (Date.now() - tFecha < espera * 1000) { if (!(await problema())) { integro = true; break; } await sleep(400); }
  const dFecha = ((Date.now() - tFecha) / 1000).toFixed(1);
  big(integro ? 'Lacre integro de novo' : 'Lacre NAO voltou a integro (' + espera + ' s)');
  await sleep(2500); await go('Avisos'); await sleep(6000);
  if (await ficha()) { await sleep(2500); await rolar(); await sleep(5000); }
  big('FIM. Gerando o video...');
  const vid = p.video(); await ctx.close(); await b.close();
  const raw = await vid.path();
  const out = path.join(pasta, nome + '-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19));
  fs.copyFileSync(raw, out + '.webm');
  try { if (!FFMPEG) throw new Error('sem ffmpeg'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', preroll.toFixed(2), '-i', out + '.webm', '-vf', 'fps=30,scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out + '.mp4']); } catch (e) { console.log('   ffmpeg falhou'); }
  console.log('\n   Lacre violado ' + dPuxe + ' s depois do cue; lacre íntegro ' + dFecha + ' s depois do outro cue.');
  console.log('   MP4: ' + out + '.mp4');
  console.log('   Terminou.');
  beep(800, 400);
})().catch(e => { console.error(e.message); process.exit(1); });
