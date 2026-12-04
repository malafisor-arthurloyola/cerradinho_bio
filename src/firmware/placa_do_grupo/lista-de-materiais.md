# Lista de materiais: placa do grupo (v17)

A placa v17 já foi usinada, soldada e conferida pino a pino com multímetro.

## Soldar na placa

| Qtd | Componente | Onde |
|---|---|---|
| 2 | Barra de pinos fêmea de 19 (cortar de uma [tira 1x40, 180°](https://www.mercadolivre.com.br/10-pecas-barra-de-pinos-femea-1x40-passo-254mm-mci-180graus/up/MLBU1402453138?pdp_filters=item_id%3AMLB1219257329)) | J1 e J2 (ESP32) |
| 18 pinos | [Barra de pinos macho 1x40, 180°](https://www.mercadolivre.com.br/barra-de-pinos-macho-1x40-vias-254mm-180-10-pecas/up/MLBU5081581833) | J3, J4 e J6 a J10 (J5 fica vazio, ver abaixo) |
| 1 | Botão tátil 6x6 mm, 4 terminais | SW1 (ON/OFF) |
| 2 | Chave botão push button R13-507, 2 terminais, vermelha | SW2 (avançar) e SW3 (voltar) |
| 1 | Chave de balancim KCD11-101 | SW4 |
| 1 | Resistor 1 kΩ 1/4 W | R1 |
| 1 | Capacitor cerâmico 100 nF | C1 |
| 4 | Parafuso M3 com espaçador de nylon | cantos |

## Ligar por fio

| Qtd | Componente |
|---|---|
| 1 | ESP32 DevKitC de 38 pinos |
| 1 | Display LCD 16x2 com módulo I2C |
| 1 | Módulo GNSS, **modelo pendente** (ver abaixo) |
| 1 | Antena GNSS cerâmica com conector u.FL |
| 1 | Buzzer |
| 1 | Regulador LM2596 (HW-411), ajustado em 5,0 V — uso condicionado ao ensaio de carga e temperatura |
| 1 | [Carregador IP2326, versão 2S](https://www.mercadolivre.com.br/modulo-carga-bateria-de-litio-ip2326-2s-3s-com-boost-tipo-c/up/MLBU4192937589?pdp_filters=item_id%3AMLB4841165009) — dispensável no dispositivo somente com recarga externa 2S apropriada |
| 1 | [Proteção BMS 2S 20 A](https://www.mercadolivre.com.br/placa-de-protecao-bms-2s-20a-carregador-de-bateria-de-litio/p/MLB2054303108), já comprada e ainda não testada |
| 2 | Bateria 18650 Samsung 22P, em série (2S): 7,4 V nominais, 7,8 V medidos sem carga |
| 1 | Suporte para 2 baterias em série |
| alguns | Jumpers fêmea-fêmea |

## Condições para carregador e regulador

- Confirmar no módulo IP2326 a seleção de 2S, a tensão final, a corrente de carga, o NTC e se o circuito de balanceamento está montado.
- Sem o IP2326, retirar o pack do protótipo e usar somente carregador externo documentado para duas células em série. Não ligar USB ou fonte de bancada diretamente às células.
- Ajustar o HW-411 em 5,0 V antes de conectar J10 e testar a regulação com entrada de 8,4 V, 7,4 V, 6,5 V e 6,0 V.
- Medir corrente, queda de tensão e temperatura no boot e nas transmissões. O módulo 4G não deve compartilhar o HW-411 até que o pico da placa A7670SA seja identificado e aprovado no ensaio.

Procedimento, cálculos e critérios: [avaliação do carregador e do regulador](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-carregador-regulador.md).

## Módulo GNSS (pendente)

O modelo ainda não foi definido e o módulo a usar não chegou. O NEO-6M (GY-NEO6MV2) não enviou dados na bancada, e o ATGM336H-5N foi sugerido como opção.

## Espaço do potenciômetro (J5)

O J5 é opcional e fica vazio e sem solda. Ele só será usado em testes, se necessário (potenciômetro de 10 kΩ e 3 pinos macho). O potenciômetro não faz parte do dispositivo final e não entra nesta lista de compras.

A variante **v17-sem-pot** não tem o J5. A lista de materiais dela é a mesma desta página, porque os 18 pinos macho já excluem o J5 e nenhum item é trocado.

## Opcional: módulo 4G

| Qtd | Componente | Onde |
|---|---|---|
| 1 | Módulo A7670SA 4G em placa, com antena (entrada 5 V, UART 3,3 V) | ligado ao J11 |
| 7 pinos | Barra de pinos macho | J11 |
| 1 | Capacitor eletrolítico 1000 µF / 16 V (tem lado + e −) | C2 |
| 1 | Chip nano-SIM com plano de dados | no módulo |

J11 e C2 são reservados ao módulo 4G A7670SA. Sem o módulo, eles ficam vazios e a placa funciona pelo Wi-Fi (hotspot).

## Condições para adquirir e montar o conjunto 2S

- As duas células Samsung 22P devem ter o mesmo estado de conservação e estado de carga inicial; o pack apresentou 7,8 V sem carga no primeiro ensaio.
- O BMS precisa monitorar cada célula e documentar proteção contra sobretensão, subtensão, sobrecorrente e curto-circuito. A marcação comercial “20 A” sozinha não comprova essas funções.
- Confirmar no datasheet se o BMS possui balanceamento. Proteção e balanceamento são funções distintas; se não houver balanceamento, definir um carregador ou procedimento que trate o desbalanceamento do pack.
- Conferir o pinout e a polaridade com o multímetro antes de ligar J8. Não testar o sistema ponteando `P+` e `P−` nem ligando as células diretamente à placa.
- O BMS 2S 20 A já foi comprado, mas ainda precisa ser identificado e testado antes de alimentar a placa por J8.

Detalhes e justificativa: [avaliação da proteção da bateria](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-protecao-bateria.md).
