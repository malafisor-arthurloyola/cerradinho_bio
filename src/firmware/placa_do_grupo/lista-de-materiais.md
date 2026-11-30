# Lista de materiais: placa do grupo (v17)

## Soldar na placa

| Qtd | Componente | Onde |
|---|---|---|
| 2 | Barra de pinos fêmea de 19 (cortar de uma [tira 1x40, 180°](https://www.mercadolivre.com.br/10-pecas-barra-de-pinos-femea-1x40-passo-254mm-mci-180graus/up/MLBU1402453138?pdp_filters=item_id%3AMLB1219257329)) | J1 e J2 (ESP32) |
| 21 pinos | [Barra de pinos macho 1x40, 180°](https://www.mercadolivre.com.br/barra-de-pinos-macho-1x40-vias-254mm-180-10-pecas/up/MLBU5081581833) | J3 a J10 |
| 3 | Botão tátil 6x6 mm, 4 terminais | SW1, SW2, SW3 |
| 1 | Chave de balancim KCD11-101 | SW4 |
| 1 | Resistor 1 kΩ 1/4 W | R1 |
| 1 | Capacitor cerâmico 100 nF | C1 |
| 4 | Parafuso M3 com espaçador de nylon | cantos |

## Ligar por fio

| Qtd | Componente |
|---|---|
| 1 | ESP32 DevKitC de 38 pinos |
| 1 | Display LCD 16x2 com módulo I2C |
| 1 | GPS ATGM336H-5N (ou GY-NEO6MV2) |
| 1 | Buzzer |
| 1 | Potenciômetro 10 kΩ |
| 1 | Regulador LM2596 (HW-411), ajustado em 5,0 V — uso condicionado ao ensaio de carga e temperatura |
| 1 | [Carregador IP2326, versão 2S](https://www.mercadolivre.com.br/modulo-carga-bateria-de-litio-ip2326-2s-3s-com-boost-tipo-c/up/MLBU4192937589?pdp_filters=item_id%3AMLB4841165009) — dispensável no dispositivo somente com recarga externa 2S apropriada |
| 1 | [Proteção BMS 2S 20 A](https://www.mercadolivre.com.br/placa-de-protecao-bms-2s-20a-carregador-de-bateria-de-litio/p/MLB2054303108) |
| 2 | Bateria 18650 |
| 1 | Suporte para 2 baterias em série |
| alguns | Jumpers fêmea-fêmea |

## Condições para carregador e regulador

- Confirmar no módulo IP2326 a seleção de 2S, a tensão final, a corrente de carga, o NTC e se o circuito de balanceamento está montado.
- Sem o IP2326, retirar o pack do protótipo e usar somente carregador externo documentado para duas células em série. Não ligar USB ou fonte de bancada diretamente às células.
- Ajustar o HW-411 em 5,0 V antes de conectar J10 e testar a regulação com entrada de 8,4 V, 7,4 V, 6,5 V e 6,0 V.
- Medir corrente, queda de tensão e temperatura no boot e nas transmissões. O módulo 4G não deve compartilhar o HW-411 até que o pico da placa A7670SA seja identificado e aprovado no ensaio.

Procedimento, cálculos e critérios: [avaliação do carregador e do regulador](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-carregador-regulador.md).

## Opcional: módulo 4G

| Qtd | Componente | Onde |
|---|---|---|
| 1 | Módulo A7670SA 4G em placa, com antena (entrada 5 V, UART 3,3 V) | ligado ao J11 |
| 7 pinos | Barra de pinos macho | J11 |
| 1 | Capacitor eletrolítico 1000 µF / 16 V (tem lado + e −) | C2 |
| 1 | Chip nano-SIM com plano de dados | no módulo |

Sem o módulo, J11 e C2 ficam vazios e a placa funciona pelo Wi-Fi (hotspot).
