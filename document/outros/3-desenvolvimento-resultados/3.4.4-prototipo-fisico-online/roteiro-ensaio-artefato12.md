# Roteiro de ensaio integrado do artefato 12

O roteiro físico do **CT102** aguarda execução. No teste em computador, o firmware usa entradas e transporte simulados. Os resultados e as evidências dos demais casos estão na seção 3.4.4.

## Montagem proposta

Com a alimentação desligada, confira o modelo e a pinagem do ESP32, a continuidade dos pontos acessíveis na placa v17 e a ausência de curto. O ambiente `bancada-artefato12` usa a pinagem da bancada de três botões, contato de lacre no GPIO27 e entrada analógica no GPIO34. Ele acrescenta dois LEDs externos: verde no GPIO18 para dispositivo ligado e vermelho no GPIO26 para violação lógica do lacre. Confira que esses pinos estão livres na montagem concreta antes de conectá-los. Cada LED deve ter **seu próprio resistor em série** (por exemplo, 1 kΩ): GPIO → resistor → ânodo do LED; cátodo → GND comum. Não ligar LED diretamente ao GPIO nem aplicar tensão externa ao pino.

| Ligação | Ponto na placa v17 com DevKitC de 38 pinos |
|---|---|
| LED verde, dispositivo ligado | GPIO18 na ilha J2 pino 11, com resistor em série e cátodo no GND |
| LED vermelho, violação | GPIO26 na ilha J1 pino 10, com resistor em série e cátodo no GND |
| Referência comum | GND no J6 pino 2 ou J7 pino 2 |
| AVANÇAR e VOLTAR | SW2 (GPIO25) e SW3 (GPIO4) |
| Contato do lacre | J7, GPIO27 e GND |
| Entrada analógica | J1 pino 15, GPIO34 |
| Sinalização e comunicação local | Buzzer no J6, GPIO13. LCD no J3, SDA GPIO21 e SCL GPIO22. |

Use o número do pino no KiCad e confirme continuidade com o pino correspondente do DevKitC pela face do cobre. As ilhas de GPIO18 e GPIO26 estão sem rede roteada no projeto v17. [Mapa da placa e arquivos KiCad](../../../../src/firmware/placa_do_grupo/README.md) · [Mapa do DevKitC e da bancada](../../../../src/firmware/prototipo_3botoes/README.md).

Escolha a fonte analógica antes de gravar o firmware. Faça as ligações com a alimentação desligada. Use apenas uma fonte no GPIO34.

- **Entrada de teste com potenciômetro.** Ligue um potenciômetro de 10 kΩ entre 3,3 V e GND, com o cursor no GPIO34. Confira a faixa do cursor com multímetro antes de ligá-lo ao ADC. Alimente o ESP32 por USB e grave `pio run -e bancada-artefato12 -t upload`. Registre a leitura como nível simulado.
- **Medição do pack protegido pelo divisor.** Monte e confira o divisor de 100 kΩ / 33 kΩ com o capacitor de 100 nF conforme o guia da placa. Com o pack em 8,4 V, o ponto nominal do divisor é de cerca de 2,08 V. Confira o ponto dividido com o multímetro antes de conectá-lo ao GPIO34. Use a alimentação definida na placa e grave `pio run -e bancada-artefato12-bateria-real -t upload`. Registre tensão do pack, tensão medida no divisor, leitura publicada e diferença em pelo menos três pontos estáveis. A calibração é relevante porque a referência do ADC pode variar entre chips. [Guia da placa](../../../../src/firmware/placa_do_grupo/README.md) · [Espressif, calibração do ADC](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc/adc_calibration.html).

O contato do lacre fecha GPIO27 ao GND. Aberto, o pull-up indica abertura. Mantenha LCD I²C, botões e GNSS conforme a montagem de três botões. Verifique a alimentação com o buzzer acionado. Primeiro execute três aberturas em bancada com alimentação estabilizada e acompanhe o monitor serial. O critério é manter o ESP32 em execução, com `uptime_ms` crescente e sem `Brownout detector was triggered`. Se houver reinício, meça as linhas de 5 V e 3,3 V durante o acionamento e revise a fonte e o circuito de acionamento antes de repetir. O CT87 registrou o reinício durante a violação, sem medição que isolasse a causa. Conecte o dispositivo ao broker e o dashboard ao mesmo `device_id` conforme o manual, com dados fictícios e credenciais de teste configuradas fora dos arquivos versionados.

## Sequência e critérios de aceitação

| Passo | Ação e pré-condição | Resultado esperado | Registro necessário |
|---|---|---|---|
| 1 | Ligar com lacre fechado, sem autorização, ciclo ativo e broker conectado | LED verde aceso, vermelho apagado; LCD operacional; estado íntegro no dashboard | Foto geral legível da montagem e captura do painel com horário |
| 2 | Usar AVANÇAR e VOLTAR | As telas mudam nos dois sentidos; nenhuma ação de ciclo é executada pela navegação | Vídeo mostrando os dois botões e o LCD |
| 3 | Abrir o anel sem autorização três vezes, fechando e restabelecendo o estado inicial entre repetições | A cada abertura, LED vermelho acende, LCD e buzzer sinalizam e `VIOLACAO_LACRE` e o estado violado chegam ao broker. A primeira ocorrência abre um alerta e as seguintes constam no histórico da sessão | Vídeo com áudio e relógio visível. Anote os instantes da abertura, da sinalização local, da chegada ao broker e da atualização do painel. Registre quantas das três ocorrências chegaram e qualquer reinício ou duplicação de evento |
| 4 | Fechar o anel | LED vermelho apaga, buzzer para, evento `LACRE_FECHADO` e estado íntegro são publicados; conferir separadamente o tratamento do alerta | Continuação do vídeo e capturas; registrar qualquer divergência |
| 5 | Com o potenciômetro, gire lentamente após medir a tensão. Com o divisor, meça pontos estáveis e siga CT90/CT91 quando for possível controlar a tensão com segurança | LCD e `status` concordam após a estabilização. A primeira queda abaixo de 20% emite um evento. Um segundo evento só aparece após passar de 25% e voltar a cair abaixo de 20% | Vídeo com multímetro, LCD e painel. Tabela com fonte analógica, tensão, porcentagem e eventos observados |
| 6 | Com o lacre aberto, solicitar encerramento pelo painel; em seguida fechá-lo e repetir com as demais pré-condições do CT87 | Primeiro pedido recusado com `lacre_aberto`; segundo aceito quando os requisitos de encerramento forem cumpridos | Capturas das respostas correlacionadas aos pedidos e dos estados antes/depois |
| 7 | Interromper a conexão do dispositivo ao broker, abrir e fechar o anel e restaurar a conexão | Sinalização local continua; registrar fila e verificar no broker quais eventos são reenviados | Vídeo, log da Serial e mensagens do broker com horários; anotar perdas ou duplicatas |

Registre data, versão do firmware, ambiente, identificação fictícia do dispositivo, componentes, configuração do broker, pré-condições e responsáveis. Para cada passo, anote resultado observado, aprovado/reprovado, horário e caminho da evidência. Se houver reinício, ausência de mensagem, tensão fora da faixa ou comportamento diferente, interrompa a etapa, registre o resultado e corrija a causa antes de repetir. Remova ou anonimize coordenadas, credenciais e dados do parceiro antes de incluir imagens ou logs na entrega.

O LED vermelho representa a violação lógica, não apenas o contato aberto: uma abertura autorizada pode manter o vermelho apagado. O verde indica que o dispositivo está logicamente ligado, não garante conexão ao broker. No desligamento lógico ambos apagam. Essas definições precisam ser conferidas na bancada, inclusive após reinício e durante a desconexão.


## Registro do resultado físico

| Repetição | Abertura | LED e buzzer | Recebimento no broker | Exibição no dashboard | Reinício / duplicata | Evidência |
|---|---|---|---|---|---|---|
| 1 | — | — | — | — | — | — |
| 2 | — | — | — | — | — | — |
| 3 | — | — | — | — | — | — |

Use a mesma referência de horário para calcular abertura → sinalização local, abertura → broker e broker → dashboard. Durante a repetição sem rede, registre também a hora da reconexão e de cada evento reenviado. Para o ADC, anote a fonte, a tensão de entrada medida no GPIO34, a leitura no LCD, a leitura no painel e a ocorrência do alerta. Anexe foto com os dois LEDs e a fonte analógica identificáveis e uma gravação contínua que vincule a montagem ao mesmo dispositivo no dashboard.
