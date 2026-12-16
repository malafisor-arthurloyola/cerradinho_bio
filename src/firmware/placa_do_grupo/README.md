# Placa do grupo (KiCad)

Placa-base do ESP32 DevKitC de 38 pinos que substitui a protoboard no protótipo de 3 botões. Tem uma face de cobre e foi projetada para usinagem na prototipadora do laboratório.

> **Situação:** a versão **v17** já foi usinada, soldada e conferida pino a pino com multímetro. Os botões AVANÇAR e VOLTAR são chaves push button R13-507 vermelhas, de 2 terminais, no lugar dos botões táteis 6x6 mm; o ON/OFF continua sendo o botão tátil 6x6 mm. O potenciômetro (J5) foi removido do projeto na Sprint 4, porque não tinha mais uso. Na v17 usinada o J5 ficou vazio e sem solda. A **v17** é também a placa do protótipo final: foi ela que o grupo montou na case da Sprint 5. A **v19** é a versão final do projeto da placa: reúne a v18, que retira o J5 e acrescenta o divisor de tensão da bateria, e afasta os furos do lacre (J7). A v18 e a v19 foram usinadas, mas não foram soldadas. Por isso, a placa do protótipo (v17) não lê a tensão da bateria.

## O que tem nesta pasta

| Item | Para que serve |
|---|---|
| [`versoes/v17/`](versoes/v17/) | **Versão da Sprint 4 e do protótipo final**, usinada, soldada e montada na case. Zip para usinagem (Gerber, furação e instruções) e projeto no KiCad 10 |
| [`versoes/v18/`](versoes/v18/) | **Versão intermediária da Sprint 5: usinada, não soldada.** A v17 sem o J5 e com o divisor da bateria no GPIO34. Zip espelhado usado na usinagem |
| [`versoes/v19/`](versoes/v19/) | **Versão final do projeto da placa (Sprint 5): usinada, mas não soldada; soldá-la fica como próximo passo.** A v18 com os furos do lacre (J7) afastados, para soldar o anel. Ver a seção "Versão v19" |
| [`versoes/v15/`](versoes/v15/) | Versão anterior, sem o espaço do módulo 4G, guardada como referência |
| [`previas/`](previas/) | Imagem do cobre de cada versão |
| [`visualizacao-3d.html`](visualizacao-3d.html) | Modelo 3D interativo da v18 (baixar e abrir no navegador, com internet) |
| [`lista-de-materiais.md`](lista-de-materiais.md) | Componentes para montar a placa |

## Prévia da v17 (vista do lado do cobre)

![Prévia do cobre da placa v17](previas/placa-v17.png)

## Versão v19

> Versão final do projeto da placa, da Sprint 5. A v19 foi usinada, mas não foi soldada: a placa soldada e montada no case é a v17. Soldar a v19 fica como próximo passo. Os arquivos da v17 e da v18 não foram alterados.

Igual à v18, com uma única mudança: os dois furos do lacre (J7) ficaram mais distantes. O lacre é um anel de fio (GPIO27 até o GND) e as duas pontas são soldadas direto nos furos; com o passo de 2,54 mm sobravam só 0,54 mm de cobre entre eles.

| J7 | v18 | v19 |
|---|---|---|
| Pad 1 (LACRE_IN, GPIO27) | (53,0; 63,0), 2,6 × 2,0 mm | (53,0; 60,4), redondo de 3,0 mm |
| Pad 2 (GND) | (53,0; 65,54), 2,6 × 2,0 mm | (53,0; 65,54), redondo de 3,0 mm |
| Distância entre os centros | 2,54 mm | 5,14 mm |
| Cobre entre os furos | 0,54 mm | 2,14 mm |
| Furo | 1,2 mm | 1,2 mm |

A trilha do LACRE_IN (0,8 mm) sai do R1, segue em y = 63 até x = 50,4 e sobe até o pad 1; a do GND não mudou. O texto "J7" foi para (53; 56,2) e a marca "+" do C2 andou 0,3 mm para a direita, para manter a folga. A checagem de regras (isolamento de 0,4 mm) dá 0 erro e 0 ligação faltando. Com a regra de 0,8 mm, nenhuma violação aparece na área do J7 (pads, trilha, marca "+"): essa é a menor folga medida ali. Os avisos que já existiam na v18 continuam, e o menor isolamento da placa (0,46 mm, no SW1) não foi mexido. A marca "+" fica com 0,9 mm até a trilha de +5 V.

**Não foi feito:** a v19 não foi soldada nem testada (nem o anel no J7). O modelo 3D (`visualizacao-3d.html`) e o esquemático ainda são os da v18/v17, sem a nova posição do J7; a lista de materiais não mudou. O ERC não foi rodado, porque a v18 não tem esquemático próprio.

![Prévia do cobre da v19](previas/placa-v19.png)

## Versão v18

> Sprint 5: usinada, mas não soldada. A versão final do projeto é a v19, e a placa soldada e montada na case é a v17.

Igual à v17, sem o conector J5 (potenciômetro) e sem as trilhas dele, e com o divisor de tensão da bateria no GPIO34. Tem 96 × 74 mm (chapa de pelo menos 106 × 84 mm) e 94 furos: 90 de 1,2 mm e 4 de 3,2 mm. O DRC não aponta pad desconectado nem violação de isolamento; resta só um aviso de contorno (courtyard) entre o J12 e o R2, que não afeta a usinagem. Os pads do SW1 (ON/OFF) passaram de 2,4 para 2,8 mm e a trilha do GPIO19 entre os pinos dele, de 0,8 para 1,2 mm, para reduzir o risco de mau contato. O esquemático é o da v17: na v18, ignore o J5 e acrescente o divisor descrito abaixo.

**Divisor da bateria (R2, R3, C3 e J12).** Fica à esquerda, onde ficava o J5. O J12 é um pad de 1 pino onde se solda **um fio vindo do J9 pino 1** (positivo depois da chave SW4, até 8,4 V). O R2 (100 kΩ, 1%) liga o J12 ao GPIO34, o R3 (33 kΩ, 1%) liga o GPIO34 ao GND, e o C3 (100 nF, sem polaridade) filtra o sinal. Com 8,4 V no J12, o GPIO34 recebe cerca de 2,1 V. Monte primeiro o R2, o R3 e o C3 e só depois o fio do J9 ao J12; esses componentes fazem parte da v18, que não foi soldada. O fio é necessário porque, numa face só, não há caminho de cobre entre o J9 e o GPIO34. Se o fio soltar, o GPIO34 cai a 0 V e o firmware reporta falha do sensor em vez de uma bateria falsa. Os ambientes `bancada-3botoes-bateria-real` e `bancada-artefato12-bateria-real` interpretam o sinal do divisor como tensão da bateria; antes de gravá-lo, confira com o multímetro que o GPIO34 fica abaixo de 3,3 V em toda a faixa.

O potenciômetro foi removido na Sprint 4 porque não tinha mais uso no dispositivo. Os casos de teste que o usaram (CT12, CT13, CT23, CT51, CT55 e CT60) seguem válidos como registro da bancada e do simulador. Para um ensaio com potenciômetro, solde um fio na ilha do GPIO34 em J1 (pino 15), pelo lado do cobre, e use o ambiente `bancada-3botoes-pot`: cursor no GPIO34, uma ponta no 3,3 V (J4 pino 1) e a outra no GND (J6 pino 2 ou J7 pino 2).

**Cuidado com o firmware:** o ADC lê o GPIO34 nos ambientes `bancada-3botoes-pot`, `bancada-3botoes-bateria-real` e nos ensaios propostos `bancada-artefato12` e `bancada-artefato12-bateria-real`, e também em `demo`, `weekly`, `bancada`, `bancada-antiga` e `bancada-alternada`, porque `BATTERY_INPUT_ENABLED` vale 1 por padrão. O `demo` é o ambiente padrão do PlatformIO. Se o fio do J12 ainda não estiver soldado e não houver potenciômetro ligado, grave com `-e bancada-3botoes`, que não lê o ADC: o LCD mostra "sem sensor" e o `status` publica `bateria_pct` nulo. As duas configurações do artefato 12 ainda aguardam ensaio físico. Ligue os LEDs e a entrada analógica conforme o [roteiro de bancada](../../../document/outros/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/roteiro-ensaio-artefato12.md).

![Prévia do cobre da v18](previas/placa-v18.png)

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
| J5 | **Removido na Sprint 4.** Era o potenciômetro da bateria simulada (GND, GPIO34, 3,3 V). Na v17 usinada ficou vazio e sem solda, e a v18 não o tem |
| J12 (v18) | Entrada do divisor da bateria: fio vindo do J9 pino 1, depois da SW4. R2 (100 kΩ) até o GPIO34, R3 (33 kΩ) do GPIO34 ao GND e C3 (100 nF) de filtro |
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
- O divisor da bateria existe a partir da v18, usinada e não soldada, e nunca foi ensaiado (CT91). Na v17, a placa montada na case, ele não existe e a bateria não é lida. O J5 (potenciômetro) foi removido do projeto; na v17 ele segue vazio e sem solda, e a v18 não o tem.
- O módulo GNSS fica sempre alimentado: não há circuito para desligá-lo durante o sono.
- O lacre está desativado nos ambientes de economia (`SEAL_INPUT_ENABLED=0`).
