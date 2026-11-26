# Placa do protótipo de 3 botões (KiCad)

Placa-base do ESP32 DevKitC de 38 pinos que substitui a protoboard, com as mesmas ligações do `diagram.json` desta pasta, mais o conector do lacre e os conectores de energia. Projetada para usinagem na prototipadora do laboratório. **Ainda não foi usinada nem testada.**

| Arquivo | O que é |
|---|---|
| `guaratracking_placa.kicad_pcb` / `.kicad_pro` | projeto no KiCad 10 (só PCB, sem esquemático) |
| `fabricacao/` | Gerber do cobre e do contorno, furação Excellon e instruções de usinagem |
| `visualizacao-3d.html` | modelo 3D interativo da placa e dos módulos (abrir no navegador, com internet) |

## Resumo

- Uma face de cobre, 96,1 × 74,1 mm, trilha de 0,8 mm, furos de 1,2 mm e 4 furos de fixação de 3,2 mm.
- DevKitC com o USB virado para a borda de cima: fileira do 5 V em J1 (direita) e do CLK em J2 (esquerda), 25,40 mm entre as fileiras.
- J3 LCD, J4 GNSS, J5 potenciômetro, J6 buzzer, J7 lacre (GPIO27, com R1 de 1 kΩ e C1 de 100 nF), SW1 a SW3 botões.
- Energia: 2 células 18650 em série, proteção BMS 2S, J8, chave SW4 (KCD11-101), J9, regulador LM2596 ajustado em 5,0 V e J10. Carregador IP2326 (2S) ligado na saída da proteção.

## Pendências

- Usinar, soldar e conferir pino a pino com multímetro antes de alimentar.
- Confirmar o espaçamento dos terminais da chave (5,6 mm) e os 4 furos de 3,2 mm (acima do limite de furo da máquina).
- A bateria real ainda não é lida pelo firmware: falta o divisor de tensão no GPIO34 (J5 continua com o potenciômetro).
- O módulo GNSS fica sempre alimentado: não há circuito para desligá-lo durante o sono.
- O lacre está desativado nos ambientes de economia (`SEAL_INPUT_ENABLED=0`).
