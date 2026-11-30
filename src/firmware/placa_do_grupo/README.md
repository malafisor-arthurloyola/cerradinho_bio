# Placa do grupo (KiCad)

Placa-base do ESP32 DevKitC de 38 pinos que substitui a protoboard no protótipo de 3 botões. Tem uma face de cobre e foi projetada para usinagem na prototipadora do laboratório.

> **Situação:** a versão **v17** ainda não foi usinada, soldada nem testada.

## O que tem nesta pasta

| Item | Para que serve |
|---|---|
| [`versoes/v17/`](versoes/v17/) | **Versão atual.** Zip para usinagem (Gerber, furação e instruções) e projeto no KiCad 10 |
| [`versoes/v15/`](versoes/v15/) | Versão anterior, sem o espaço do módulo 4G, guardada como referência |
| [`previas/`](previas/) | Imagem do cobre de cada versão |
| [`visualizacao-3d.html`](visualizacao-3d.html) | Modelo 3D interativo da v17 (baixar e abrir no navegador, com internet) |
| [`lista-de-materiais.md`](lista-de-materiais.md) | Componentes para montar a placa |

## Prévia da v17 (vista do lado do cobre)

![Prévia do cobre da placa v17](previas/placa-v17.png)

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
| J5 | Potenciômetro da bateria simulada: GND, GPIO34, 3,3 V |
| J6 | Buzzer: GPIO13 e GND |
| J7 | Lacre: GPIO27, com R1 de 1 kΩ e C1 de 100 nF |
| J8, SW4, J9, J10 | Energia (ver abaixo) |
| J11 (v17, opcional) | Módulo 4G: 2 GND, 3 +5 V, 5 saída do módulo (GPIO39), 6 entrada do módulo (GPIO14); 1, 4 e 7 sem ligação |
| SW1, SW2, SW3 | Botões ON/OFF (GPIO19), avançar (GPIO25) e voltar (GPIO4) |

O GNSS ATGM336H-5N liga no J4 por VCC, TX e GND; os pinos RX e PPS ficam soltos. Essa ligação ainda não foi testada com o módulo.

## Energia

Duas células 18650 em série → proteção BMS 2S → J8 → chave SW4 (KCD11-101) → J9 → entrada do regulador LM2596. A saída do regulador, **ajustada em 5,0 V antes de ligar**, vai ao J10. O carregador IP2326 (2S) liga na saída da proteção. Não ligar o USB do ESP32 junto com o J10 sem um diodo.

### Decisão sobre a proteção da bateria

O [estudo da proteção do pack 2S](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-protecao-bateria.md) concluiu que o **BMS é obrigatório nesta arquitetura e não deve ser ponteado**. O regulador limita a tensão entregue à placa e o carregador controla a recarga normal, mas nenhum dos dois substitui a proteção individual das células contra sobretensão, subtensão, sobrecorrente e curto-circuito.

O modelo das células físicas ainda não foi registrado. O modelo 3D usa a Samsung ICR18650-22P apenas como referência visual; isso não identifica as células que serão montadas nem comprova proteção interna. O BMS genérico “2S 20 A” da lista também permanece pendente: antes de energizar, registrar fabricante/modelo ou o CI da placa, conferir o pinout `B+`, `BM`, `B−`, `P+` e `P−`, comparar os limiares com a ficha das células e verificar se existe balanceamento.

Se o BMS identificado e documentado não estiver disponível, solicitar ao responsável pela aquisição um módulo 2S adequado e manter a montagem desenergizada. Duas células individualmente protegidas só dispensariam outro módulo se o fornecedor documentasse o conjunto completo como um pack 2S protegido, compatível com a carga e o carregador usados.

## Módulo 4G (opcional)

Sem o módulo, J11 e C2 ficam vazios e a placa funciona pelo Wi-Fi. O J11 segue a ordem de pinos de uma placa A7670SA com entrada de 5 V e UART de 3,3 V (S, G, V, K, T, R, G). C2 é um capacitor eletrolítico de 1000 µF / 16 V, com polaridade.

## Pendências

- Usinar, soldar e conferir pino a pino antes de alimentar.
- Confirmar o encaixe da chave SW4 (terminais a 5,6 mm) e os 4 furos de 3,2 mm, acima do limite de furo da máquina.
- O firmware ainda não usa o módulo 4G. Os picos de corrente dele (2 A) com o regulador LM2596 precisam ser testados.
- A bateria real ainda não é lida: falta o divisor de tensão no GPIO34.
- Confirmar o modelo das duas células e obter a ficha técnica do BMS 2S; o item genérico da BOM não está validado.
- O módulo GNSS fica sempre alimentado: não há circuito para desligá-lo durante o sono.
- O lacre está desativado nos ambientes de economia (`SEAL_INPUT_ENABLED=0`).
