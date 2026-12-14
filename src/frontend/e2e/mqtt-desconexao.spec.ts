import {test, expect, type WebSocketRoute} from '@playwright/test';
import {generate, parser} from 'mqtt-packet';

test('CT99 aplica o status retido e mantém o aviso até receber um status novo', async ({page}) => {
  let broker: {socket: WebSocketRoute; statusTopic: string} | undefined;
  let sessions = 0;

  await page.addInitScript(() => {
    localStorage.setItem('guaratracking.fonte', 'mqtt');
    Object.defineProperty(navigator, 'onLine', {get: () => false});
  });
  await page.routeWebSocket(url => url.pathname === '/mqtt', socket => {
    const packets = parser();
    const send = (packet: Parameters<typeof generate>[0]) => socket.send(generate(packet));

    packets.on('packet', packet => {
      if (packet.cmd === 'connect') {
        send({cmd: 'connack', sessionPresent: false, returnCode: 0});
      }
      if (packet.cmd === 'subscribe') {
        sessions++;
        const topics = packet.subscriptions.map(item => item.topic);
        const statusTopic = topics.find(topic => topic.endsWith('/status'))!.replace('/+/', '/prototipo-ct99/');
        const onlineTopic = topics.find(topic => topic.endsWith('/online'))!.replace('/+/', '/prototipo-ct99/');
        broker = {socket, statusTopic};
        send({cmd: 'suback', messageId: packet.messageId, granted: topics.map(() => 0)});
        send({cmd: 'publish', topic: onlineTopic, payload: 'online', qos: 0, retain: true});
        const firstSession = sessions === 1;
        send({cmd: 'publish', topic: statusTopic, payload: JSON.stringify({
          bateria_pct: firstSession ? 68 : 65,
          lacre: firstSession ? 'integro' : 'violado',
        }), qos: 0, retain: true});
      }
      if (packet.cmd === 'pingreq') send({cmd: 'pingresp'});
    });
    socket.onMessage(message => packets.parse(Buffer.from(message)));
  });

  await page.goto('/dispositivos');
  const battery = page.locator('.card').filter({has: page.getByRole('heading', {name: 'Bateria', exact: true})});
  const seal = page.locator('.card').filter({has: page.getByRole('heading', {name: 'Lacre', exact: true})});
  const stale = page.getByText('Dados desatualizados. A tela mantém os últimos valores recebidos.');
  const updatedAt = page.getByText(/Horário da última atualização do painel/);
  await expect(battery.getByText('68%', {exact: true})).toBeVisible();
  await expect(seal.getByText('Íntegro', {exact: true})).toBeVisible();
  await expect(page.getByText('Conectado ao broker', {exact: true})).toBeVisible();
  await expect(updatedAt).not.toContainText('Não informado');
  const lastUpdate = await updatedAt.innerText();

  broker!.socket.close({code: 1011, reason: 'Interrupção do WebSocket'});
  await expect(page.getByText('Dashboard sem conexão com o broker MQTT')).toBeVisible();
  await expect(stale).toBeVisible();
  await expect(battery.getByText('68%', {exact: true})).toBeVisible();

  await expect.poll(() => sessions).toBe(2);
  await expect(page.getByText('Aguardando telemetria após reconexão')).toBeVisible();
  await expect(stale).toBeVisible();
  await expect(battery.getByText('65%', {exact: true})).toBeVisible();
  await expect(seal.getByText('Violado', {exact: true})).toBeVisible();
  await expect(updatedAt).toHaveText(lastUpdate);
  broker!.socket.send(generate({cmd: 'publish', topic: broker!.statusTopic, payload: '{"bateria_pct":67}', qos: 0}));
  await expect(battery.getByText('67%', {exact: true})).toBeVisible();
  await expect(stale).toBeHidden();

  await page.goto('/consulta/auditoria');
  await expect.poll(() => sessions).toBe(3);
  await page.getByLabel('Origem da evidência').selectOption('mqtt-simulado');
  await page.getByLabel('Caso de teste (CT)').fill('CT-DEMO-RECONEXAO');
  await page.getByLabel('Tipo de evidência').selectOption('log-mqtt');
  await page.getByLabel('Link ou caminho da evidência').fill('reconexao-demo.log');
  await page.getByRole('button', {name: 'Salvar evidência'}).click();
  const evidence = page.getByRole('row').filter({hasText: 'CT-DEMO-RECONEXAO'});
  await expect(evidence).toContainText('MQTT simulado');
  broker!.socket.close({code: 1011, reason: 'Interrupção do WebSocket'});
  await expect(evidence).toContainText('reconexao-demo.log');
  await expect.poll(() => sessions).toBe(4);
  await page.reload();
  await expect(evidence).toContainText('reconexao-demo.log');
});
