# Case em MDF da placa v18

Case de MDF de 3 mm, cortada a laser, para a placa v18. Medida externa de 110 × 126 × 76 mm (90 mm com a sela), em três andares: células embaixo, placa v18 no meio com o BMS 2S, o LM2596 e o carregador IP2326 no mesmo andar, LCD e botões na tampa.

| Arquivo | Para que serve |
|---|---|
| [`fonte_ttf.py`](../../../../../src/scripts/fonte_ttf.py) | Lê a fonte .ttf do sistema (Liberation Sans Bold ou Arial Bold) e transforma os textos em contornos. A fonte não fica no repositório; outra pode ser escolhida com `--fonte arquivo.ttf` |
| [`gerar_case.py`](../../../../../src/scripts/gerar_case.py) | Gerador paramétrico (só Python padrão). Todas as medidas ficam no topo do arquivo |
| `case-v18-corte.dxf` | Corte a laser com o kerf já compensado. Camadas: `CORTE` (vermelho), `GRAVACAO` (azul), `MARCACAO` (verde). Os textos saem como contorno fechado das letras, preenchidos igual às setas e aos desenhos (o laser não lê entidades TEXT) |
| `case-v18-corte.svg` | O mesmo plano de corte em SVG |
| `case-v18-3d.html` | Modelo 3D com camadas, vista explodida e corte em altura. Abra no navegador (precisa de internet para carregar o three.js) |
| `relatorio-folgas.txt` | Folgas e interferências que o gerador conferiu |

## Gerar de novo

Meça a espessura real da chapa e corte primeiro o gabarito para descobrir o kerf. Depois gere tudo de novo, a partir da raiz do repositório:

```powershell
python src/scripts/gerar_case.py --mdf 3.0 --kerf 0.16 --folga 0.2
```

A `--folga` é a folga total de cada encaixe (espigas e dedos das quinas). Com 0,2 mm, a espiga fica 0,2 mm mais estreita que o rasgo, e o rasgo fica 0,1 mm mais largo que a chapa. Assim a case fecha mesmo com o MDF um pouco inchado. Se ainda ficar justo, suba para 0,3; se ficar folgado, desça para 0,1. O gabarito de teste sai sem folga, porque serve para medir o kerf. Os rasgos das costelas da sela no fundo têm mais 0,2 mm (`SELA_FOLGA`), porque as costelas são coladas e a cola preenche o vão. O andar da placa tem mais 0,3 mm (`DECK_FOLGA`): as 8 espigas entram nas paredes ao mesmo tempo e a borda inteira encosta nelas, então com a folga normal ele só entrava a marteladas. Os rasgos dele nas paredes crescem e a chapa recua um pouco das paredes.

## O que mudou em relação à placa

- Os botões VOLTAR e AVANÇAR (push buttons de painel com anel de 14,40 mm, medido; furo de 16 mm, definido na montagem, porque com 12,3 e 13,2 mm o botão não passava) vão na tampa, do lado esquerdo (8 mm afastados do canto), ligados por fio aos pads do SW3 e do SW2, em paralelo com os botões táteis da placa. Soldados na placa, ficariam 35 mm abaixo da tampa.
- Janela do LCD com recorte em trapézio na ponta direita, para o LED do backlight: medido 15,38 mm na base e 4,63 mm para fora da moldura (topo do recorte com 10 mm, mais 0,5 mm de folga em volta).
- Parede da frente com dois desenhos gravados (camada GRAVACAO, preenchidos): o guará do logo do projeto (`src/frontend/public/logo-guaratracking.svg`), com o bico virado para um caranguejo. As áreas não se sobrepõem, porque o laser preenche em par-ímpar.
- Posições conferidas com o `guaratracking_placa_v18.kicad_pcb`: o C2 e o J11 (4G opcional) ficam vazios, mas o espaço deles cabe na caixa.
- A tampa e o fundo são presos por 8 parafusos M3 × 12 com porca em rasgo em T: o parafuso passa pela chapa e entra num rasgo aberto na borda da parede, e a porca fica presa num alojamento atravessado na parede, a 4 mm da borda. São 4 na tampa (um por parede) e 4 sob o fundo (2 na frente e 2 atrás, entre as costelas da sela; nas laterais o motor fica a cerca de 3 mm do fundo e não sobra espaço para a cabeça). Use parafuso de cabeça cilíndrica com sextavado interno (Allen): embaixo, a cabeça fica a cerca de 29 mm do motor, e uma chave Allen em L de 2,5 mm alcança sem tirar a caixa do equipamento. A grade de ventilação de baixo da parede da frente desvia dos dois rasgos.
- O ON/OFF (SW1, botão tátil 6×6) fica dentro da caixa, soldado na placa. Para apertá-lo, tire a tampa.
- Antena Wi-Fi externa na parede esquerda (furo "WI-FI" de 6,5 mm para SMA de painel, cabo IPEX até o ESP32). Medida real em `WIFI_EXT`: 118,22 mm reta, Ø9,33 mm no conector; dobrada em L, sai 39,07 mm da parede e sobe cerca de 88 mm. Exige ESP32 com conector de antena (ex.: WROOM-32U).
- Fiação: o gerador confere 10 mm livres acima de cada conector dupont. O LCD fica deslocado para a direita para o módulo I2C não cobrir o J6, e os 4 fios do LCD são soldados direto nos pinos do I2C. Use jumpers de 20 cm nas peças da tampa para conseguir abri-la sem desligar nada.
- Fixação no equipamento (proposta A da 3.4.3): quatro costelas coladas sob o fundo formam uma sela com dois canais de 26 mm para a cinta de 25 mm (uma volta por canal), e EVA no arco. Raio da sela em `SELA_R` (80 mm). O fundo fica preso no equipamento; a caixa sai dele soltando os 4 parafusos de baixo. Três deles ficam dentro dos canais, sob a cinta: afrouxe a cinta antes (o cabo do lacre impede tirar sem cortar). Os parafusos de baixo ficam nas mesmas posições das paredes já cortadas, então a parede da frente antiga serve no fundo novo.
- O USB do ESP32 tem recorte de 13 × 12 mm na parede do fundo (“USB ESP32”): dá para gravar o firmware sem abrir a caixa. O DevKitC vai soldado direto nos pinos da placa, sem soquete fêmea (`ESP_SOQUETE = 0`), e o recorte fica na altura do conector nessa montagem; o plugue do cabo tem cerca de 10 mm de altura.
- Motobomba modelada no 3D (camada “Motobomba e fixação”, medidas estimadas no dicionário `BOMBA`): a sela assenta no topo do motor, a cinta de 25 mm dá a volta na carcaça em cada canal e o cabo do lacre passa pelos furos da parede esquerda (Ø6 mm, com folga para o cabo passar fácil) e por dentro do olhal de içamento do motor.
- BMS 2S, LM2596 e carregador IP2326 ficam no mesmo andar da placa v18, numa faixa de 42 mm na frente, com fios curtos até J8, J9 e J10. A chave da bateria (KCD11-101) vai soldada no SW4 da placa. Como o corpo dela encosta no J8 e no J9, esses dois ficam sem barra de pinos: os fios são soldados direto nos pads, por baixo da placa. O USB-C do IP2326 sai pelo recorte “CARGA” da parede direita, rente ao andar: o IP2326 vai colado com fita dupla face fina (1 mm, `IP_FITA`). Só os fios das células sobem, pelo rasgo “FIOS” (36 × 15 mm), que é aberto na borda da frente do andar: como os fios já vêm soldados nas células e no BMS, eles entram pela lateral do rasgo ao encaixar o andar, sem dessoldar nada nem quebrar o MDF. Para ligar ou desligar, tire a tampa.
- GNSS: módulo ATGM336H-5N colado atrás do LCD e antena GNSS (IPEX 1.3) sob a tampa, no retângulo marcado ao lado do texto "ANTENA GNSS". Medidas reais com 1 mm de margem: módulo 16,13 × 13,24 × 5,55 mm e antena 20,17 × 6,06 × 6,13 mm.
- As chapas desta versão já foram cortadas e montadas. O suporte 2×18650, o BMS 2S, o IP2326 e o comprimento dos cabos IPEX seguem medidas estimadas no gerador: se algum desses módulos for trocado, confira as medidas antes de um novo corte.
