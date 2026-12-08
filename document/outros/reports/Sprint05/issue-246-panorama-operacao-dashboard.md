# #246 — Panorama de operação do dashboard para o manual

Subsídio para Pablo Marchina consolidar o Artefato 18. A comparação usou a base `39c4f9e2` em Chromium desktop, com dados fictícios em Demonstração e com um simulador conectado ao EMQX local. As orientações para o ESP32 físico abaixo se referem ao manual existente. A comparação da #244 dispensou a placa.

## Começar pelo modo certo

No topo do painel, confira a fonte dos dados antes de interpretar uma leitura ou enviar um comando.

- **Demonstração:** usa dados fictícios e permite praticar a operação sem broker ou placa. Nas telas de TAG, **Relógio do cenário** indica o tempo fictício usado pelos testes.
- **Simulador MQTT:** a faixa **Modo MQTT com dispositivo simulado** identifica a origem. O painel recebe mensagens do simulador pelo broker e mostra **Horário da última atualização do painel** nas telas de TAG. Uma resposta de comando confirma a execução pelo simulador.
- **Dispositivo real:** quando configurado para a placa física, confira a faixa **Modo MQTT com ESP32 físico**, o identificador da TAG e o estado de **Comunicação**. A preparação da bancada está nas seções 3.3 e 4.4 do manual.

## O que o operador vê e faz

| Tela | O que vê | O que faz e o que muda entre os modos |
| --- | --- | --- |
| **Painel (PCM), Pendências (Fiscal) e Gargalos (Logística)** | Filas e indicadores de acordo com o perfil selecionado. | Escolher o perfil e consultar riscos, pendências de NF ou passagens entre áreas. A Demonstração tem uma carteira fictícia. A carteira ficou vazia no ensaio MQTT, que usou somente telemetria e comandos de uma TAG. |
| **Novo envio** | Assistente de cadastro na Demonstração. No MQTT, tela **Abrir o ciclo do ativo**. | Na Demonstração, percorrer o cadastro de exemplo. No MQTT, identificar a TAG antes de abrir o ciclo. O botão apareceu como **Abrir ciclo na placa** mesmo com a fonte simulada. A ação foi inspecionada, sem envio nesse ensaio. |
| **Visão da TAG** | Indicadores de manutenção, atraso, violação e falta de atualização, além de equipamentos que exigem atenção e eventos recentes. | Consultar os indicadores para decidir qual equipamento abrir. Interpretar totais conforme a fonte e os equipamentos carregados. |
| **Equipamentos e detalhe** | Lista pesquisável por equipamento, TAG, NF ou fornecedor. O detalhe reúne ciclo, telemetria, comandos e histórico. | Pesquisar, limpar os filtros e abrir o equipamento correto. Cadastro fictício e laboratório de cenários estão disponíveis na Demonstração. |
| **Alertas** | Lista com filtros por situação, tipo e fornecedor. | No fluxo já descrito na seção 5.3, abrir o alerta do ativo e registrar o tratamento. **Reiniciar cenário** reinicia a Demonstração. **Limpar sessão local** limpa os registros locais no modo MQTT. O tratamento de um novo alerta MQTT ao vivo ficou fora do ensaio da #244. |
| **Mapa da TAG** | Últimas posições válidas e lista de equipamentos. | Pesquisar o ativo ou a TAG, filtrar por GNSS e consultar a idade da posição. A posição representa o último ponto obtido. A #244 verificou a abertura da rota e, separadamente, a posição recebida no detalhe da TAG. |
| **Ciclos e retornos** | Lista por situação, dados da remessa e histórico de encerramentos. | Filtrar ciclos em manutenção, com baixa pendente ou encerrados. Usar **Operar ciclo** para abrir a central de comandos. O percurso completo da remessa ao retorno nos dois modos ainda precisa de conferência. |
| **Dispositivos** | Cartões de lacre, bateria, comunicação, fila local e última posição válida. | Selecionar a TAG, ler os cartões e acompanhar o resultado na **Central de comandos**. Na Demonstração, usar **Enviar comando simulado**. No MQTT de teste, usar **Enviar comando ao simulador**. Com a placa física, o botão é **Enviar comando ao ESP32**. Em MQTT, aguardar a resposta da fonte antes de considerar a ação executada. |
| **Relatórios** | Indicadores e gráficos da Demonstração. | Consultar os gráficos ou usar **Exportar CSV simulado**. No MQTT da versão comparada, a tela informa que os relatórios estão indisponíveis. |

## Estados a explicar no manual

| Estado | Como reconhecer e orientar o operador |
| --- | --- |
| **Pesquisa sem resultado** | A lista mostra **Nenhum equipamento encontrado**. Limpar os filtros ou verificar o termo antes de concluir que o ativo está ausente. |
| **MQTT sem primeira leitura** | A última atualização aparece como **Não informado**. A linha provisória da TAG pode mostrar **Sem leitura** e **Sem posição válida**. **NaN dias fora** foi identificado como problema de exibição na #244. Tratar a duração como indisponível enquanto faltar a leitura. |
| **Perda de comunicação da TAG** | O cartão **Comunicação** pode mostrar **Conexão perdida (LWT)**. Na Demonstração, o estímulo exibe esse estado com o sufixo **simulado**. Conferir **Último contato** para saber quando houve comunicação com o dispositivo. |
| **Painel sem conexão com o broker** | No CT99 automatizado, o painel mostrou **Dashboard sem conexão com o broker MQTT** e manteve os últimos valores marcados como desatualizados. Quando reconectou, exibiu **Aguardando telemetria após reconexão**. A mensagem retida não fez avançar o horário da última atualização. O aviso saiu após a chegada de um status novo. |
| **Comando pendente ou sem resposta** | Conferir **Comunicação**, **Último contato** e o histórico do comando antes de decidir se deve reenviar. A publicação no broker indica que o pedido foi enviado. A confirmação de execução vem da resposta da fonte. |

## Onde incorporar

- **Seções 3.2 e 3.3:** orientar a identificação da origem e diferenciar Demonstração, Simulador MQTT e Dispositivo real.
- **Seções 5.3 e 5.4:** incluir o mapa de telas e separar as ações da central de comandos por modo. Na parte de alertas, explicar o destino do histórico e do tratamento local conforme a versão descrita.
- **Seções 5.5 e 7:** separar ausência de primeira leitura, perda de comunicação da TAG e desconexão entre painel e broker. Usar o CT99 para descrever o estado de reconexão do navegador.
- **Auditoria:** enquanto registro e consulta estiverem em implementação, descrever o histórico que a versão já exibe. Ao coletar evidências, usar o formato da #245 com origem, horário, ID do ciclo ou CT, tipo e referência.

**Referências:** [matriz e limites do ensaio da #244](issue-244-paridade-dashboard.md) e [manual de instruções em uso](../../../manual-de-instrucoes.md).
