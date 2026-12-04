# Placa do grupo (KiCad)

Placa-base do ESP32 DevKitC de 38 pinos que substitui a protoboard no protótipo de 3 botões. Tem uma face de cobre e foi projetada para usinagem na prototipadora do laboratório.

> **Situação:** a versão **v17** já foi usinada, soldada e conferida pino a pino com multímetro. Os botões AVANÇAR e VOLTAR são chaves push button R13-507 vermelhas, de 2 terminais, no lugar dos botões táteis 6x6 mm; o ON/OFF continua sendo o botão tátil 6x6 mm. O potenciômetro (J5) foi removido do projeto na Sprint 4, porque não tinha mais uso: a bateria será medida pelo divisor de tensão, que a placa ainda não tem. Na v17 usinada o J5 ficou vazio e sem solda, e a variante **v17-sem-pot**, que o retira do desenho, ainda não foi usinada.

## O que tem nesta pasta

| Item | Para que serve |
|---|---|
| [`versoes/v17/`](versoes/v17/) | **Versão atual.** Zip para usinagem (Gerber, furação e instruções) e projeto no KiCad 10 |
| [`versoes/v17-sem-pot/`](versoes/v17-sem-pot/) | **Variante da v17 sem o potenciômetro (J5)**, para uma segunda placa. Mesmo desenho, GPIO34 sem ligação. Zip espelhado pronto para usinagem |
| [`versoes/v15/`](versoes/v15/) | Versão anterior, sem o espaço do módulo 4G, guardada como referência |
| [`previas/`](previas/) | Imagem do cobre de cada versão |
| [`visualizacao-3d.html`](visualizacao-3d.html) | Modelo 3D interativo da variante v17-sem-pot (a v17 sem o J5) (baixar e abrir no navegador, com internet) |
| [`lista-de-materiais.md`](lista-de-materiais.md) | Componentes para montar a placa |

## Prévia da v17 (vista do lado do cobre)

![Prévia do cobre da placa v17](previas/placa-v17.png)

## Variante v17-sem-pot

Idêntica à v17, sem o conector J5 (potenciômetro) e sem as trilhas dele. É a versão do desenho que vale daqui em diante, e a segunda placa sai dela. Tem 96 × 74 mm (chapa de pelo menos 106 × 84 mm) e 87 furos: 83 de 1,2 mm e 4 de 3,2 mm. O DRC não aponta pad desconectado nem aviso novo em relação à v17. Os pads do SW1 (ON/OFF) passaram de 2,4 para 2,8 mm e a trilha do GPIO19 entre os pinos dele, de 0,8 para 1,2 mm, para reduzir o risco de mau contato. A comparação está em [`previas/placa-v17-vs-sem-pot.png`](previas/placa-v17-vs-sem-pot.png). O esquemático é o da v17: na variante, basta ignorar o J5.

O potenciômetro foi removido na Sprint 4 porque não tinha mais uso no dispositivo. A bateria será medida pelo divisor de tensão, que ainda não está montado na placa: a v17 não tem lugar para ele, o ensaio CT91 o liga por fio e, por enquanto, o nível da bateria não é lido. Os casos de teste que usaram o potenciômetro (CT12, CT13, CT23, CT51, CT55 e CT60) seguem válidos como registro da bancada e do simulador.

O GPIO34 solto só não atrapalha se o firmware não ler o ADC. Entre os ambientes de 3 botões, só o `bancada-3botoes-pot` e o `bancada-3botoes-bateria-real` leem o GPIO34. Os ambientes `demo`, `weekly`, `bancada`, `bancada-antiga` e `bancada-alternada` também leem, porque `BATTERY_INPUT_ENABLED` vale 1 por padrão, e o `demo` é o ambiente padrão do PlatformIO (um `pio run -t upload` sem `-e` leria um pino solto). Na v17-sem-pot, grave sempre com `-e bancada-3botoes`, que não lê o ADC: o LCD mostra "sem sensor" e o `status` publica `bateria_pct` nulo.

**Se for ligar algo ao GPIO34 por fio (só em ensaio):** o furo do GPIO34 em J1 (pino 15) fica ocupado pelo soquete, então o fio é soldado na ilha, pelo lado do cobre. GND em J6 pino 2 ou J7 pino 2, e 3,3 V em J4 pino 1.
- **Potenciômetro:** cursor no GPIO34, uma ponta no 3,3 V e a outra no GND, com o ambiente `bancada-3botoes-pot`.
- **Divisor da bateria:** 100 kΩ entre o J9 pino 1 (nó depois da SW4) e o GPIO34, e 33 kΩ entre o GPIO34 e o GND, com o ambiente `bancada-3botoes-bateria-real`. O divisor não usa o 3,3 V. Conferir antes, com o multímetro, que o GPIO34 fica abaixo de 3,3 V em toda a faixa.

![Prévia do cobre da v17-sem-pot](previas/placa-v17-sem-pot.png)

## Antes de usinar

- Os arquivos **já vêm espelhados**: não espelhar de novo no programa da máquina.
- A folga até o cobre que sobra é de 0,8 mm (0,6 mm na v15). A fresa precisa de várias passadas de isolamento para limpar essa largura.
- Entre pinos vizinhos das barras a folga é de cerca de 0,54 mm. Depois de usinar e de soldar, conferir com o multímetro.
- Furar primeiro marcas rasas em dois pads de cantos opostos e conferir se estão centradas, sem zerar X e Y de novo na troca de ferramenta.
- A chapa precisa ter pelo menos 106 × 84 mm.

## Resumo da placa

- 96,1 × 74,1 mm, trilha de 0,8 mm ou mais, furos de 1,2 mm e 4 furos de fixação de 3,2 mm.
- DevKitC com o USB virado para a borda de cima: fileira do 5 V em J1 e do CLK em J2, com 25,40 mm entre as fileiras.

| Conector | Ligação |
|---|---|
| J3 | LCD I2C: GND, 5 V, SDA (GPIO21), SCL (GPIO22) |
| J4 | GNSS: 1 VCC (3,3 V), 2 sem ligação, 3 TX do módulo (GPIO36), 4 GND |
| J5 | **Removido na Sprint 4.** Era o potenciômetro da bateria simulada (GND, GPIO34, 3,3 V). Na v17 usinada ficou vazio e sem solda, e a v17-sem-pot não o tem |
| J6 | Buzzer: GPIO13 e GND |
| J7 | Lacre: GPIO27, com R1 de 1 kΩ e C1 de 100 nF |
| J8, SW4, J9, J10 | Energia (ver abaixo) |
| J11 (v17, opcional) | Módulo 4G: 2 GND, 3 +5 V, 5 saída do módulo (GPIO39), 6 entrada do módulo (GPIO14); 1, 4 e 7 sem ligação |
| SW1, SW2, SW3 | Botões ON/OFF (GPIO19), avançar (GPIO25) e voltar (GPIO4). SW1 é o botão tátil 6x6 mm; SW2 e SW3 receberam chaves push button R13-507 (2 terminais, vermelhas), soldadas na mesma posição mostrada na [visualização 3D](visualizacao-3d.html): um terminal no pino 1 (GPIO25 no SW2, GPIO4 no SW3) e o outro no pino 2 (GND). Cada pino tem dois furos ligados entre si, então qualquer um dos dois serve |

O módulo GNSS liga no J4 por VCC, TX e GND; os pinos RX e PPS ficam soltos. O modelo ainda está pendente (ver a [lista de materiais](lista-de-materiais.md#módulo-gnss-pendente)), então essa ligação ainda não foi testada com o módulo.

## Energia

Duas células 18650 em série → proteção BMS 2S → J8 → chave SW4 (KCD11-101) → J9 → entrada do regulador LM2596. A saída do regulador, **ajustada em 5,0 V antes de ligar**, vai ao J10. O carregador IP2326 (2S) liga na saída da proteção. Não ligar o USB do ESP32 junto com o J10 sem um diodo.

### Decisão sobre a proteção da bateria

O [estudo da proteção do pack 2S](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-protecao-bateria.md) concluiu que o **BMS é obrigatório nesta arquitetura e não deve ser ponteado**. O regulador limita a tensão entregue à placa e o carregador controla a recarga normal, mas nenhum dos dois substitui a proteção individual das células contra sobretensão, subtensão, sobrecorrente e curto-circuito.

As células foram identificadas como **Samsung 22P** e o conjunto em série apresentou **7,8 V no multímetro**, sem carga. O BMS genérico “2S 20 A” já foi comprado, mas ainda não foi testado: antes de alimentar a placa por J8, registrar fabricante/modelo ou o CI da placa, conferir o pinout `B+`, `BM`, `B−`, `P+` e `P−`, comparar os limiares com a ficha das células e verificar se existe balanceamento.

As células e o LM2596 já foram energizados em bancada para medir 7,8 V no pack e 5,0 V na saída do regulador, sem carga. Isso não valida o BMS nem autoriza alimentar a placa por J8: primeiro é preciso testar o módulo de proteção comprado. Duas células individualmente protegidas só dispensariam outro módulo se o fornecedor documentasse o conjunto completo como um pack 2S protegido, compatível com a carga e o carregador usados.

## Módulo 4G (opcional)

Sem o módulo, J11 e C2 ficam vazios e a placa funciona pelo Wi-Fi. O J11 segue a ordem de pinos de uma placa A7670SA com entrada de 5 V e UART de 3,3 V (S, G, V, K, T, R, G). C2 é um capacitor eletrolítico de 1000 µF / 16 V, com polaridade.

### Decisão sobre carregador e regulador

A [avaliação do carregador e do regulador](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-carregador-regulador.md) concluiu que o IP2326 não é necessário para alimentar a placa a partir de um pack já carregado. Ele só pode ser omitido quando houver um carregador externo próprio para 2S, compatível com as células e com recarga fora do dispositivo. O BMS permanece necessário durante carga e descarga.

O LM2596 aceita a tensão do pack 2S, mas o HW-411 ainda não está validado para manter 5 V em toda a descarga. Em 6,0 V há pouca margem para a queda interna do regulador, do BMS e dos fios. Não usar o rótulo “3 A” como corrente contínua garantida: validar tensão, corrente, perdas e temperatura no módulo físico.

No primeiro ensaio, o pack Samsung 22P apresentou 7,8 V e o HW-411, previamente ajustado, entregou 5,0 V; ambas as medições foram feitas sem carga. Elas não substituem o ensaio com a placa conectada nem a validação do BMS.

Sem 4G, testar a carga real nos pontos de 8,4 V, 7,4 V, 6,5 V e 6,0 V. Com o A7670SA, o conjunto não está aprovado: primeiro identificar a placa adaptadora, medir o pico e decidir se o modem precisa de conversor separado.

## Pendências

- Testar a proteção BMS 2S 20 A, já comprada. As células e a tensão com o regulador já foram medidas no laboratório.
- Confirmar o encaixe da chave SW4 (terminais a 5,6 mm) e os 4 furos de 3,2 mm, acima do limite de furo da máquina.
- O firmware ainda não usa o módulo 4G. Os picos de corrente dele (2 A) com o regulador LM2596 precisam ser testados.
- O HW-411 ainda precisa do ensaio de regulação e temperatura; não operar perto do limite anunciado de 3 A sem essa validação.
- A bateria real ainda não é lida: falta o divisor de tensão no GPIO34. O J5 (potenciômetro) foi removido do projeto; na v17 usinada ele segue vazio e sem solda, e a v17-sem-pot não o tem.
- O módulo GNSS fica sempre alimentado: não há circuito para desligá-lo durante o sono.
- O lacre está desativado nos ambientes de economia (`SEAL_INPUT_ENABLED=0`).
