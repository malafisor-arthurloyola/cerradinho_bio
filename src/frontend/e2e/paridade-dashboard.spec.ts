import { expect, test } from '@playwright/test';

const cenario = process.env.PARIDADE_CENARIO;
const mqtt = cenario === 'mqtt-vazio' || cenario === 'mqtt-normal';
const semPublicacao = cenario === 'mqtt-vazio';
const tag = process.env.VITE_MQTT_DEVICE_ID || 'prototipo-001';
const rotas = [
  '/', '/fiscal', '/logistica', '/ativos/novo', '/telemetria', '/equipamentos',
  '/alertas', '/mapa', '/ciclos', '/dispositivos', '/relatorios',
];

test.skip(!cenario, 'Defina PARIDADE_CENARIO conforme o README do frontend.');
if (cenario && cenario !== 'demo' && !mqtt) {
  throw new Error('PARIDADE_CENARIO deve ser demo, mqtt-vazio ou mqtt-normal.');
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(fonte => {
    localStorage.setItem('guaratracking.fonte', fonte);
  }, mqtt ? 'mqtt' : 'demo');
});

test('confere as telas, a fonte e o resultado vazio da pesquisa', async ({ page }) => {
  const conteudo = page.locator('main');
  for (const rota of rotas) {
    await test.step(rota, async () => {
      await page.goto(rota, { waitUntil: 'domcontentloaded' });
      if (mqtt) {
        await expect(conteudo.getByText('Modo MQTT com dispositivo simulado.', { exact: true })).toBeVisible();
      } else {
        await expect(page.getByRole('button', { name: 'Demonstração', pressed: true })).toBeVisible();
      }
      await expect(conteudo.getByRole('heading', { level: 1 }).first()).toBeVisible();
      if (rota === '/relatorios' && mqtt) {
        await expect(conteudo.getByText('Relatórios indisponíveis no modo MQTT', { exact: true })).toBeVisible();
      }
    });
  }

  await page.goto('/equipamentos', { waitUntil: 'domcontentloaded' });
  const busca = conteudo.getByRole('textbox', { name: 'Buscar equipamento, TAG, NF ou fornecedor' });
  await busca.fill('PARIDADE-SEM-CORRESPONDENCIA');
  await expect(conteudo.getByText('Nenhum equipamento encontrado', { exact: true })).toBeVisible();
  await busca.clear();
  if (!semPublicacao) {
    await conteudo.locator('a:visible[href*="/equipamentos/"]').first().click();
    await expect(conteudo.getByRole('heading', { name: 'Ciclo de manutenção' })).toBeVisible();
  }
});

test('distingue a atualização do painel e a disponibilidade da telemetria', async ({ page }) => {
  await page.goto('/dispositivos', { waitUntil: 'domcontentloaded' });
  const conteudo = page.locator('main');
  if (!mqtt) {
    await expect(conteudo.getByText(/Relógio do cenário:/)).toBeVisible();
    await conteudo.getByLabel('Estímulo').selectOption('offline');
    await conteudo.getByRole('button', { name: 'Aplicar estímulo' }).click();
    await expect(conteudo.getByText('Conexão perdida (LWT) · simulado', { exact: true })).toBeVisible();
    return;
  }

  const atualizacao = conteudo.getByText(/Horário da última atualização do painel:/);
  await expect(atualizacao).toBeVisible();
  if (semPublicacao) {
    await expect(atualizacao).toContainText('Não informado');
    await page.goto('/equipamentos', { waitUntil: 'domcontentloaded' });
    const dispositivo = conteudo.getByRole('row').filter({ hasText: tag });
    await expect(dispositivo).toContainText('Sem leitura');
    await expect(dispositivo).toContainText('Sem posição válida');
    return;
  }

  await expect(atualizacao).not.toContainText('Não informado', { timeout: 10_000 });
  await expect(conteudo.getByText('68%', { exact: true }).first()).toBeVisible();
  await expect(conteudo.getByText('-21.12, -48.52', { exact: true })).toBeVisible({ timeout: 10_000 });
  await expect(conteudo.getByText('Conectado ao broker', { exact: true })).toBeVisible();
  await conteudo.locator('.gt-form select').first().selectOption('authorize');
  await conteudo.getByRole('checkbox', { name: /Confirmo/ }).check();
  await conteudo.getByRole('button', { name: 'Enviar comando ao simulador' }).click();
  await expect(conteudo.getByText('Executado pelo simulador', { exact: true }).first()).toBeVisible();
});
