# Arquivos para a prototipadora PCB-Proto 1S (fluxo no FlatCAM / PCB-Proto Studio)

Gerados do `guaratracking_placa.kicad_pcb` (KiCad 10). Placa de **uma face de cobre** (a de baixo, B.Cu): as peças ficam em cima e são soldadas pelo lado do cobre. Sem máscara de solda nem verniz, e a máquina não faz furo metalizado.

| Arquivo | Conteúdo |
|---|---|
| `guaratracking_placa-B_Cu.gbl` | cobre de baixo: trilhas, pads e nomes das peças (sem espelhar) |
| `guaratracking_placa-Edge_Cuts.gm1` | contorno da placa, 96,1 × 74,1 mm |
| `guaratracking_placa.drl` | furação Excellon em mm: 81 furos, sendo 77 de 1,2 mm (todos os de componente) e 4 de 3,2 mm (fixação, nos cantos) |
| `guaratracking_placa-job.gbrjob` | resumo das camadas (o programa pode ignorar) |

## Como usar no FlatCAM (conforme o tutorial da TTP)

1. File > Open Gerber: o cobre (`-B_Cu.gbl`) e o contorno (`-Edge_Cuts.gm1`). File > Open Excellon: o `.drl`.
2. **Espelhar o cobre de baixo no FlatCAM** (Tools > Double-Sided PCB Tool > "Mirror Object"). O arquivo vem sem espelhar de propósito.
3. Chapa de fenolite de pelo menos 106 × 84 mm: a máquina deixa 5 mm de margem em cada borda e rejeita arquivo que passe disso.
4. A placa é de uma face, então não precisa dos furos de alinhamento para virar.

## Orientação do ESP32 DevKitC

Conferida com o desenho oficial do ESP32-DevKitC V4 da Espressif: placa de 27,94 × 48,26 mm, **25,40 mm entre as duas fileiras de pinos**, passo de 2,54 mm. Com o USB virado para a borda de cima, a fileira do 5V cai em **J1, à direita**, e a do CLK em **J2, à esquerda**.

## Parâmetros do projeto

- Trilha 0,8 mm, isolamento mínimo 0,4 mm. Pads de 2,0 mm (furo de 1,2 mm, anel de 0,4 mm) e de 2,4 mm (botões e chave).
- Nomes das peças em cobre na face de baixo (letras de 2,2 mm, traço de 0,5 mm).
- Lacre: J7 (fio do lacre e GND), R1 de 1 kΩ em série e C1 de 100 nF para o GND, no GPIO27. Valores do filtro: sugestão do Luiz, a decidir.
- Energia (2 células 18650 em série, 6,0 a 8,4 V). Nada disso muda o desenho da placa, são ligações por fio:
  - suporte das células → proteção para 2 células (BMS 2S, ligada por B+, BM e B−);
  - saída da proteção (P+ e P−) → J8 (pino 1: positivo; pino 2: GND) → chave SW4 → J9 → entrada IN+ e IN− do regulador LM2596 (HW-411);
  - saída OUT+ e OUT− do LM2596 → J10 (pino 1: +5 V; pino 2: GND). **Ajustar o LM2596 para 5,0 V com multímetro antes de ligar no J10.**
  - carregador IP2326 configurado para 2S, por USB-C, ligado no mesmo ponto da proteção (P+ e P−) e, se o módulo tiver o terminal de equilíbrio, no ponto do meio das células. Ele é só carregador e não substitui a proteção. Conferir a ligação no manual do módulo recebido.
  - não ligar o USB do DevKitC junto com o J10 sem um diodo.
- **SW4 é a chave de balancim KCD11-101, de 2 terminais, com 5,6 mm entre eles** (medido com paquímetro; confira se foi de centro a centro dos terminais).
- Verificação no KiCad (DRC): 0 violações, 0 pads desconectados.

## A confirmar no laboratório

- Se existe broca de **1,2 mm** (o tutorial da TTP cita brocas de 0,6, 0,9 e 1,2 mm) e se a máquina **fresa** os 4 furos de fixação de 3,2 mm (o limite de furo da máquina é 2,5 mm). Se não fresar, é só não selecionar esses furos.
- A prévia no programa antes de usinar.
