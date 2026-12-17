# #246 — Panorama de operação do dashboard para o manual

Subsídio para Pablo Marchina consolidar o Artefato 18. O mapa de navegação abaixo foi conferido no código da `develop` (`e87314d2`), após a reorganização por perfil da #253. Os resultados de comparação da #244 vêm da base `39c4f9e2`, em Chromium desktop, com dados fictícios em Demonstração e com um simulador no EMQX local. A #244 não usou a ESP32 física. Para preparar a placa, siga as seções 3.3 e 4.4 do manual.

## Começar pelo modo certo

No topo do painel, confira a fonte dos dados antes de interpretar uma leitura ou enviar um comando.

- **Demonstração:** usa dados fictícios e permite praticar a operação sem broker ou placa. Nas telas de TAG, **Relógio do cenário** indica o tempo fictício usado pelos testes.
- **Simulador MQTT:** a faixa **Modo MQTT com dispositivo simulado** identifica a origem. O painel recebe mensagens do simulador pelo broker e mostra **Horário da última atualização do painel** nas telas de TAG. Uma resposta de comando confirma a execução pelo simulador.
- **Dispositivo real:** quando configurado para a placa física, confira a faixa **Modo MQTT com ESP32 físico**, o identificador da TAG e o estado de **Comunicação**. A preparação da bancada está nas seções 3.3 e 4.4 do manual.

## O que o operador vê e faz

Escolha o perfil no topo do painel. O menu lateral mostra as ações desse perfil e mantém as opções de **Consulta** acessíveis aos três.

| Onde abrir | O que o operador vê e faz |
| --- | --- |
| **Painel** (PCM, Fiscal ou Logística) | No PCM, acompanha os ativos e as etapas. No Fiscal, usa **Pendências** e **Prazos fiscais** para verificar NFs e prazos. Na Logística, consulta o transporte e abre **Atrasos por etapa** para identificar gargalos. PCM e Logística também têm **Calendário de prazos**. |
| **Ativos → ficha do ativo** | Busca por ativo, TAG, OM, NF ou oficina. Abre a ficha para consultar a etapa e o histórico e acessar as ações do ciclo disponíveis ao perfil. |
| **Novo envio** (PCM) | Preenche o assistente. Na Demonstração, pratica com dados fictícios. No MQTT, seleciona a TAG e aguarda a confirmação da fonte antes de considerar o ciclo aberto. O fluxo completo de remessa a retorno ficou fora do ensaio da #244. |
| **Onde estão** | Acompanha a posição recebida, a etapa e as cercas, e localiza as placas do broker em MQTT. Interpreta a coordenada como última posição conhecida e consulta a ficha do ativo para obter mais detalhes. |
| **Consulta → Oficinas** | Consulta as oficinas cadastradas e abre os detalhes da oficina selecionada. |
| **Consulta → Relatórios** | Na Demonstração, consulta os indicadores e usa **Exportar CSV simulado**. Em MQTT, a página exibe **Relatórios indisponíveis no modo MQTT**. |
| **Consulta → Auditoria** | Registra ou filtra evidências por origem, ciclo e CT. Na ficha de um ativo, também pode usar **Auditar evidências**. O navegador guarda o registro e a referência informada. Para compartilhar o material, a referência precisa estar acessível ao destinatário. |
| **Avisos → Alertas das TAGs** | Abre **Avisos** pelo topo e segue o atalho **Alertas das TAGs** para consultar e tratar alertas. A lista de alertas oferece **Reiniciar cenário** na Demonstração e **Limpar sessão local** em MQTT. O tratamento de um novo alerta MQTT ao vivo ficou fora do ensaio da #244. |
| **Ver dispositivo** (MQTT) | Abre o atalho junto ao resumo de conexão e seleciona a TAG. Consulta lacre, bateria, comunicação, fila local e posição. Na **Central de comandos**, distingue **Enviar comando ao simulador** de **Enviar comando ao ESP32** e acompanha a resposta da fonte. |

Ao atualizar instruções do menu anterior, procure **Painel** e **Ativos** para o que aparecia em **Visão da TAG** e **Equipamentos**. Use a ficha do ativo para as ações e o histórico de **Ciclos e retornos**, **Onde estão** para **Mapa da TAG**, **Avisos → Alertas das TAGs** para **Alertas** e o atalho **Ver dispositivo** em MQTT para **Dispositivos**.

## Estados a explicar no manual

| Estado | Como reconhecer e orientar o operador |
| --- | --- |
| **Pesquisa sem resultado** | Em **Ativos**, revise o termo de busca e os filtros antes de concluir que o ativo está ausente. A mensagem **Nenhum equipamento encontrado** foi observada na lista da versão comparada pela #244. |
| **MQTT sem primeira leitura** | Nas telas da TAG, a última atualização pode aparecer como **Não informado**. A linha provisória pode mostrar **Sem leitura** e **Sem posição válida**. O rótulo **NaN dias fora**, observado na #244, foi corrigido para **Dias fora indisponíveis**. |
| **Perda de comunicação da TAG** | O cartão **Comunicação** pode mostrar **Conexão perdida (LWT)**. Na Demonstração, o estímulo exibe esse estado com o sufixo **simulado**. Conferir **Último contato** para saber quando houve comunicação com o dispositivo. |
| **Painel sem conexão com o broker** | No CT99 automatizado, o painel mostrou **Dashboard sem conexão com o broker MQTT** e manteve os últimos valores marcados como desatualizados. Quando reconectou, exibiu **Aguardando telemetria após reconexão**. A mensagem retida não fez avançar o horário da última atualização. O aviso saiu após a chegada de um status novo. |
| **Comando pendente ou sem resposta** | Conferir **Comunicação**, **Último contato** e o histórico do comando antes de decidir se deve reenviar. A publicação no broker indica que o pedido foi enviado. A confirmação de execução vem da resposta da fonte. |

## Onde incorporar

- **Seções 3.2 e 3.3:** orientar a identificação da origem e diferenciar Demonstração, Simulador MQTT e Dispositivo real.
- **Seções 5.3 e 5.4:** incluir o mapa de telas e separar as ações da central de comandos por modo. Na parte de alertas, explicar o destino do histórico e do tratamento local conforme a versão descrita.
- **Seções 5.5 e 7:** separar ausência de primeira leitura, perda de comunicação da TAG e desconexão entre painel e broker. Usar o CT99 para descrever o estado de reconexão do navegador.
- **Auditoria:** documentar a opção **Consulta → Auditoria** e o atalho na ficha do ativo. Usar os campos da #245 para registrar a origem, o horário, o ID do ciclo ou CT, o tipo e a referência. Explicar que a consulta depende do navegador em que o registro foi criado.

**Referências:** [matriz e limites do ensaio da #244](issue-244-paridade-dashboard.md) e [manual de instruções em uso](../../../manual-de-instrucoes.md).
