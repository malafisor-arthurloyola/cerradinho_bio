import {test,expect,type Locator,type Page} from '@playwright/test';

async function clickOutsideLinkText(page: Page, cell: Locator) {
  await cell.scrollIntoViewIfNeeded();
  const box=await cell.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.click(box!.x+box!.width/2, box!.y+box!.height/2);
}

async function openMobileMenu(page: Page) {
  const menu = page.getByRole('button', { name: 'Abrir menu', exact: true });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
}

async function expectDemoSource(page: Page){
  const menu=page.getByRole('button',{name:'Abrir menu',exact:true});
  if(await menu.isVisible()){
    await menu.click();
    await expect(page.locator('.sidebar-source').getByRole('button',{name:/Demonstração/})).toBeVisible();
    await page.locator('#sidebar').getByRole('button',{name:'Fechar menu',exact:true}).click();
  }else await expect(page.getByRole('button',{name:/Demonstração/})).toBeVisible();
}

test('auditoria recebe o ciclo do dashboard e persiste evidências após recarga', async ({ page }) => {
  await page.goto('/equipamentos?q=GT-0042');
  await page.getByRole('link', { name: 'Motor trifásico' }).filter({ visible: true }).first().click();
  await page.getByRole('link', { name: 'Auditar evidências' }).click();
  await expect(page).toHaveURL(/\/consulta\/auditoria\?/);
  const cycle = new URL(page.url()).searchParams.get('ciclo');
  expect(cycle).toBeTruthy();
  await expect(page.getByLabel('ID do ciclo')).toHaveValue(cycle!);
  await page.getByRole('link', { name: 'Usar evento no registro' }).click();
  await expect(page.getByRole('heading', { name: 'Registrar evidência' })).toBeFocused();
  await expect(page.getByText('Evento selecionado: Abertura não autorizada do lacre')).toBeVisible();

  const save = page.getByRole('button', { name: 'Salvar evidência' });
  const row = page.getByRole('row').filter({ hasText: 'captura-demo-001.png' });
  await page.getByLabel('Link ou caminho da evidência').fill('captura-demo-001.png');
  await page.getByLabel('Horário da coleta').fill('2026-12-13T15:30:00');
  await save.click();
  await expect(page.getByText(/Informe data, hora e fuso/)).toBeVisible();
  await page.getByLabel('Horário da coleta').fill('2026-12-13T15:30:00-03:00');
  await page.getByLabel('ID do ciclo').clear();
  await save.click();
  await expect(page.getByText('Informe o ID do ciclo ou o caso de teste.')).toBeVisible();

  await page.getByLabel('ID do ciclo').fill(cycle!);
  await page.getByLabel('Caso de teste (CT)').fill('CT-DEMO-001');
  await save.click();
  await expect(page.getByText('Evidência salva neste navegador.')).toBeVisible();
  await expect(row).toContainText('2026-12-13T15:30:00-03:00');
  await save.click();
  await expect(page.getByText(/evidência já está registrada/)).toBeVisible();
  await expect(row).toHaveCount(1);

  await page.reload();
  const search = page.getByRole('textbox', { name: 'Consultar por ciclo ou CT' });
  await search.fill('CT-INEXISTENTE');
  await expect(row).toHaveCount(0);
  await search.fill('ct-demo-001');
  await expect(row).toBeVisible();
  await search.fill(cycle!);
  await expect(row).toContainText('Demonstração');
  await expect(row).toContainText('Evento EV-1');
  await page.getByLabel('Filtrar origem').selectOption('mqtt-simulado');
  await expect(row).toHaveCount(0);
});

test('visão geral, pesquisa e detalhe',async({page})=>{await page.goto('/telemetria');await expect(page.getByRole('heading',{name:'Visão geral'})).toBeVisible();await expectDemoSource(page);await page.goto('/equipamentos?q=GT-0042');await expect(page.locator('a:visible').filter({hasText:'Motor trifásico'}).first()).toBeVisible();await page.locator('a:visible').filter({hasText:'Motor trifásico'}).first().click();await expect(page.getByRole('heading',{name:'Motor trifásico'})).toBeVisible();await expect(page.getByRole('heading',{name:'Última posição válida'})).toBeVisible();});
test('comando sem resposta não apresenta execução',async({page})=>{await page.goto('/dispositivos');await expect(page.getByRole('heading',{name:'Central de comandos'})).toBeVisible();await page.locator('.gt-form select').first().selectOption('authorize');await page.getByLabel('Resposta de teste').selectOption('timeout');await page.getByLabel('Justificativa').fill('Teste de ausência de resposta');await page.getByRole('checkbox',{name:/Confirmo/}).check();await page.getByRole('button',{name:'Enviar comando simulado'}).click();await expect(page.getByText('Nenhuma resposta simulada; nenhuma alteração aplicada.')).toBeVisible({timeout:12000});await expect(page.getByText('Executado (simulado)',{exact:true})).toHaveCount(0);});
test('GNSS sem fix preserva posição válida',async({page})=>{await page.goto('/dispositivos');await expect(page.getByText('Ponto A (simulado)')).toBeVisible();await page.getByLabel('Estímulo').selectOption('no_fix');await page.getByRole('button',{name:'Aplicar estímulo'}).click();await expect(page.locator('.status').getByText('GNSS sem fix',{exact:true})).toBeVisible();await expect(page.getByText('Ponto A (simulado)')).toBeVisible();});
test('layout sem overflow global nas sete rotas',async({page})=>{for(const path of ['/','/fiscal','/logistica','/ativos/novo','/telemetria','/equipamentos','/alertas','/mapa','/ciclos','/dispositivos','/relatorios']){await page.goto(path);await expect(page.locator('main h1')).toBeVisible();await expectDemoSource(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();}});

test('bateria na lista e gráfico de alertas com dados textuais',async({page},testInfo)=>{
  await page.goto('/equipamentos');
  if(testInfo.project.name==='mobile'){
    await expect(page.locator('.mobile-assets').getByText(/Bateria: (\d+%|Sem leitura|Falha)/).first()).toBeVisible();
  }else{
    await expect(page.locator('.table-wrap th').getByText('Bateria')).toBeVisible();
    await expect(page.locator('.table-wrap td').getByText(/^(\d+%|Sem leitura|Falha)$/).first()).toBeVisible();
  }
  await page.goto('/relatorios');
  const alerts=page.locator('.card').filter({has:page.getByRole('heading',{name:'Alertas por tipo'})});
  await expect(alerts.locator('svg.recharts-surface')).toBeVisible();
  await alerts.getByText('Dados do gráfico').click();
  await expect(alerts.getByText(/Violação de lacre: /).first()).toBeVisible();
});


test('cadastro sem ciclo não aparece entre ciclos encerrados',async({page})=>{
  await page.goto('/equipamentos');
  await page.getByLabel('ID do ativo',{exact:true}).fill('AT-0100');
  await page.getByLabel('Nome',{exact:true}).fill('Equipamento novo sem ciclo');
  await page.getByLabel('TAG inicial',{exact:true}).fill('GT-0100');
  await page.getByRole('button',{name:'Cadastrar (simulado)',exact:true}).click();
  await expect(page.getByText('Equipamento criado.',{exact:false})).toBeVisible();

  // Navegue pela aplicação: recarregar descartaria o equipamento recém-cadastrado.
  // A rota de ciclos continua disponível sem ocupar o menu principal.
  await page.evaluate(() => {
    window.history.pushState(null, '', '/ciclos');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  const asset=page.getByRole('link',{name:'Equipamento novo sem ciclo',exact:true});
  await expect(asset).toBeVisible();
  await expect(page.getByText('Sem ciclo',{exact:true})).toBeVisible();
  await page.locator('.filter-field select').first().selectOption('closed');
  await expect(asset).toHaveCount(0);
  await page.locator('.filter-field select').first().selectOption('all');
  await expect(asset).toBeVisible();
});

test('Geraldo consulta ativos e oficinas com os atalhos técnicos fora do menu', async ({page,isMobile}) => {
  await page.goto('/');
  if (isMobile) await openMobileMenu(page);
  const sidebar=page.getByRole('navigation',{name:'Menu principal'});
  await expect(sidebar.getByRole('link')).toHaveText([
    'Painel','Ativos','Novo envio','Calendário de prazos','Onde estão','Oficinas','Relatórios','Auditoria',
  ]);
  await sidebar.getByRole('link',{name:'Oficinas',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Oficinas',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Desempenho',exact:true}).click();
  await expect(page.getByText('Últimos 90 dias', { exact: false })).toBeVisible();
  const busyOffice=page.locator('main tbody tr').filter({has:page.locator('td[data-label="Em reparo"]').filter({hasText:/^[1-9]\d*$/})}).first();
  const officeName=await busyOffice.getByRole('link').innerText();
  await clickOutsideLinkText(page, busyOffice.locator('td[data-label="Em reparo"]'));
  await expect(page.getByRole('heading',{name:officeName,exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Contato e prazos'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Retornos nos últimos 90 dias'})).toBeVisible();
  const inRepair=page.getByRole('region',{name:'Ativos em reparo'});
  const assetLink=inRepair.getByRole('link').first();
  const assetName=await assetLink.innerText();
  await clickOutsideLinkText(page, inRepair.locator('tbody tr').first().locator('td[data-label="Prazo"]'));
  await expect(page.locator('main h1')).toHaveText(assetName);
  await page.goto('/');
  await page.getByRole('link',{name:'Ver todos os ativos',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Acompanhe cada ativo do envio ao retorno'})).toBeVisible();
  const first=page.locator('main tbody tr').first();
  const firstAsset=await first.getByRole('link').getAttribute('href');
  await clickOutsideLinkText(page, first.locator('td').last());
  await expect(page).toHaveURL(url=>url.pathname===firstAsset);
});

test('Clarice e Izidio mantêm seu perfil em Ativos, no mapa e nos avisos', async ({page}) => {
  const cases = [
    { home: '/fiscal', person: /CLARICE/, menu: ['Painel','Pendências','Ativos','Prazos fiscais','Onde estão','Oficinas','Relatórios','Auditoria'] },
    { home: '/logistica', person: /IZIDIO/, menu: ['Painel','Ativos','Calendário de prazos','Onde estão','Atrasos por etapa','Oficinas','Relatórios','Auditoria'] },
  ];
  const menu = page.getByRole('button',{name:'Abrir menu',exact:true});
  const sidebar = page.getByRole('navigation',{name:'Menu principal'});
  for (const item of cases) {
    await page.goto(item.home);
    if (item.home === '/fiscal') {
      await expect(page.getByRole('heading',{name:'Painel da Clarice'})).toBeVisible();
      await page.getByRole('link',{name:/Ativos que voltaram sem NF de retorno/}).click();
      await expect(page.getByRole('tab',{name:/NF de remessa a emitir/})).toBeVisible();
      await expect(page.getByRole('tab',{name:/Voltaram sem NF de retorno/})).toHaveAttribute('aria-selected','true');
    } else await expect(page.getByRole('heading',{name:'Coletas e ativos na estrada'})).toBeVisible();
    if (await menu.isVisible()) await menu.click();
    await expect(sidebar.getByRole('link')).toHaveText(item.menu);
    await sidebar.getByRole('link',{name:'Ativos',exact:true}).click();
    await expect(page.locator('main h1')).toHaveText('Acompanhe cada ativo do envio ao retorno');
    if (await menu.isVisible()) await menu.click();
    await expect(sidebar.getByText(item.person)).toBeVisible();
    await sidebar.getByRole('link',{name:'Onde estão',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Mapa dos ativos fora da usina'})).toBeVisible();
    await page.getByRole('link',{name:/^Avisos:/}).click();
    await expect(page.locator('main h1')).toHaveText(item.home === '/fiscal' ? /Avisos de Clarice/ : /Avisos de Izidio/);
  }
});

test('o topo cabe no desktop estreito e retrai com a janela', async ({page}) => {
  for (const width of [360, 768, 1024, 1100, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.getByRole('link',{name:/^Avisos:/})).toBeVisible();
    expect(await page.locator('.topbar').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  }
});

test('Ativos acompanha apenas o perfil selecionado no topo', async ({page,isMobile}) => {
  await page.goto('/logistica');
  if (isMobile) await openMobileMenu(page);
  await page.getByRole('navigation',{name:'Menu principal'}).getByRole('link',{name:'Ativos',exact:true}).click();
  await expect(page).toHaveURL(/\/ativos$/);
  const profiles=page.getByRole('navigation',{name:'Visão por pessoa'});
  await expect(profiles).toHaveCount(1);
  await expect(page.getByRole('group',{name:'Com quem'})).toHaveCount(0);
  for (const name of ['Izidio', 'Clarice', 'Geraldo']) {
    const profile = profiles.getByRole('link',{name:new RegExp(name)});
    await expect(profile).toHaveAttribute('href', '/ativos');
    await profile.click();
    await expect(page).toHaveURL(/\/ativos$/);
    await expect(profile).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText(`Ativos sob responsabilidade de ${name}.`, {exact:false})).toBeVisible();
    const expected = Number(await profile.getByTitle('Ativos na mesa').innerText());
    await expect(page.getByText(`${expected} ${expected === 1 ? 'ativo' : 'ativos'}`, {exact:true})).toBeVisible();
  }
  await page.getByRole('textbox',{name:'Buscar',exact:true}).fill('ativo-inexistente-123');
  await expect(page.getByRole('status')).toContainText('Nenhum ativo encontrado com os filtros atuais.');
  await expect(page.locator('main table')).toHaveCount(0);
});

test('Avisos conta apenas os não lidos do perfil selecionado', async ({page}) => {
  await page.goto('/');
  const link = page.getByRole('link', {name:/^Avisos:/});
  await expect(link).toHaveAccessibleName('Avisos: Nenhum aviso não lido');
  await expect(link.locator('svg')).toHaveClass(/desligado/);
  await page.getByRole('navigation',{name:'Visão por pessoa'}).getByRole('link',{name:/Clarice/}).click();
  await expect(link).toHaveAccessibleName(/Avisos: [1-9]\d* avisos? não lidos?/);
  const total = await link.locator('b').innerText();
  await link.click();
  await expect(page.getByText(new RegExp(`, ${total} não lidos?\\.`))).toBeVisible();
  await page.getByRole('button',{name:'Marcar como lidos'}).click();
  await expect(link).toHaveAccessibleName('Avisos: Nenhum aviso não lido');
  await expect(link.locator('svg')).toHaveClass(/desligado/);
});

test('a ficha abre Onde estão acompanhando o ativo selecionado', async ({page}) => {
  await page.goto('/');
  await page.getByRole('link',{name:'Ver todos os ativos',exact:true}).click();
  const assetLink = page.locator('main tbody tr').first().getByRole('link');
  const name = await assetLink.locator('b').innerText();
  await assetLink.click();
  await expect(page.locator('main h1')).toHaveText(name);
  await page.getByRole('link',{name:'Acompanhar no mapa'}).click();
  await expect(page).toHaveURL(/\/onde-estao\?ativo=/);
  const focus = page.getByRole('region',{name:'Ativo em acompanhamento'});
  await expect(focus.getByRole('heading',{name,exact:true})).toBeVisible();
  await focus.getByRole('link',{name:'Abrir ficha'}).click();
  await expect(page.locator('main h1')).toHaveText(name);
});

test('formulário de autorização inicia com validade de três dias',async({page})=>{
  await page.goto('/dispositivos');
  await page.locator('.filter-field select').first().selectOption('AT-0055');
  await page.locator('.gt-form select').first().selectOption('authorize');
  await expect(page.getByLabel('Validade simulada (min)',{exact:true})).toHaveValue('4320');
});

test('reaplicação recusa lacre aberto e só confirma após fechamento',async({page})=>{
  await page.goto('/dispositivos');
  const seal=page.locator('.card').filter({has:page.getByRole('heading',{name:'Lacre',exact:true})});
  const latestCommand=page.locator('.command-record').first();
  await page.getByLabel('Estímulo').selectOption('reconnect');
  await page.getByRole('button',{name:'Aplicar estímulo',exact:true}).click();
  await expect(page.getByText('Conectado ao broker · simulado',{exact:true})).toBeVisible();
  await page.getByLabel('Estímulo').selectOption('open_seal');
  await page.getByRole('button',{name:'Aplicar estímulo',exact:true}).click();
  await expect(seal.getByText('Violado',{exact:true})).toBeVisible();

  await page.locator('.gt-form select').first().selectOption('reapply');
  await page.getByLabel('Justificativa',{exact:true}).fill('Conferência do lacre de demonstração');
  await page.getByRole('button',{name:'Enviar comando simulado',exact:true}).click();
  await expect(latestCommand.getByText('Feche o lacre antes de confirmar a reaplicação.',{exact:true})).toBeVisible({timeout:12000});
  await expect(seal.getByText('Violado',{exact:true})).toBeVisible();
  await expect(page.getByText('Executado (simulado)',{exact:true})).toHaveCount(0);

  await page.getByLabel('Estímulo').selectOption('close_seal');
  await page.getByRole('button',{name:'Aplicar estímulo',exact:true}).click();
  await expect(seal.getByText('Aguardando reaplicação',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Enviar comando simulado',exact:true}).click();
  await expect(latestCommand.getByText('Operação aplicada somente no simulador.',{exact:true})).toBeVisible({timeout:12000});
  await expect(seal.getByText('Íntegro',{exact:true})).toBeVisible();
  await expect(page.locator('.command-record')).toHaveCount(2);
});
