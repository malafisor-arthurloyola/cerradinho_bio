# Componentes da placa do grupo (versão 17)

Complemento da [seção 3.1.7 da documentação](../../../documentacao.md#317-bill-of-material-bom-sprint-1). A placa já foi usinada, soldada e conferida pino a pino com multímetro. A tabela lista o que ela acrescenta à montagem em protoboard, com as quantidades por dispositivo. Os preços da última coluna são **estimativas de mercado**, consultadas em 05/12/2026 em lojas brasileiras de eletrônica, e não o valor pago pelo grupo. Podem ter mudado e não incluem frete. Os valores estimados na seção 3.1.7 não incluem estes itens.

| Componente | Quantidade | Montagem | Preço de referência (loja, consulta em 05/12/2026) |
|---|---:|---|---|
| Placa de fenolite com cobre em uma face (mínimo de 106 × 84 mm) | 1 | Usinada | R$ 11,99 (placa 10×15 cm, Casa da Robótica; estoque incerto) |
| Barra de pinos fêmea de 19 vias | 2 | Soldada (ESP32) | R$ 8,90 (tira 1×40 torneada, Eletrogate; rende as 2 barras) |
| Barra de pinos macho | 18 pinos (19 na v18) | Soldada (J3, J4 e J6 a J10 e, na v18, o J12) | R$ 1,90 (tira 1×40, MakerHero) |
| Botão tátil 6 × 6 mm | 1 | Soldado (ON/OFF) | R$ 0,25 (Baú da Eletrônica) |
| Chave push button R13-507, 2 terminais | 2 | Soldada (avançar e voltar) | R$ 8,00 (2 × R$ 4,00, Eletrogate) |
| Chave de balancim KCD11-101 | 1 | Soldada | R$ 1,00 (Eletrogate) |
| Resistor de 1 kΩ, 1/4 W (filtro do lacre) | 1 | Soldado | R$ 0,90 (kit com 10, Eletrogate) |
| Capacitor cerâmico de 100 nF (filtro do lacre) | 1 | Soldado | R$ 0,14 (Baú da Eletrônica) |
| Resistor de 100 kΩ, 1%, 1/4 W (divisor da bateria, v18) | 1 | Soldado (R2) | R$ 0,90 (kit com 10, Eletrogate; tolerância de 1% não confirmada) |
| Resistor de 33 kΩ, 1%, 1/4 W (divisor da bateria, v18) | 1 | Soldado (R3) | R$ 0,90 (kit com 10, Eletrogate; tolerância de 1% não confirmada) |
| Capacitor cerâmico de 100 nF (filtro do divisor, v18) | 1 | Soldado (C3) | R$ 0,14 (Baú da Eletrônica) |
| Fio fino isolado, do J9 pino 1 ao J12 (v18) | 1 | Por fio | Não cotado (sobra de fio) |
| Parafuso M3 com espaçador de nylon | 4 conjuntos | Fixação | R$ 6,56 (kit de 10 espaçadores de nylon M3 de 10 mm, Usinainfo; parafusos não cotados) |
| Bateria 18650 Samsung 22P (7,4 V nominais, 7,8 V medidos em série) | 2 | Por fio | R$ 35,90 cada (célula 18650 de 2200 mAh genérica, MakerHero; a Samsung 22P não foi achada) |
| Suporte para duas células em série | 1 | Por fio | R$ 4,90 (Eletrogate) |
| Módulo GNSS ATGM336H-5N (GPS e BeiDou) | 1 | Por fio (J4) | R$ 125,00 (Curto Circuito, esgotado em 05/12/2026) |
| Antena GNSS cerâmica com conector u.FL | 1 | Por fio | Não achada avulsa; antena GPS ativa com IPEX, R$ 35,50 (Curto Circuito), é outro tipo |
| Proteção BMS 2S de 20 A, comprada e ainda não testada | 1 | Por fio | R$ 12,90 (HX-2S-D20, Eletrogate; ficha indica 13 A contínuos) |
| Carregador IP2326 (2S), USB-C | 1 | Por fio | R$ 17,15 (carregador 2S/3S USB-C com balanceamento LX-USC-V2, Usinainfo; chip não identificado como IP2326) |
| Regulador LM2596 (HW-411), ajustado em 5,0 V | 1 | Por fio | R$ 8,90 (módulo LM2596 básico, Eletrogate; HW-411 não identificado) |

**Total estimado dos itens cotados: cerca de R$ 318**, sem frete. O módulo GNSS (R$ 125,00, esgotado na loja citada) pesa mais de um terço desse valor. A antena GNSS, o fio fino e os parafusos M3 ficaram sem cotação adequada, e a bateria e o carregador foram cotados por equivalentes, como indicado em cada linha. O módulo 4G opcional não foi cotado.

O ESP32, o LCD e o buzzer são os mesmos da montagem em protoboard. O potenciômetro (J5) foi removido do projeto na Sprint 4, porque não tinha mais uso; ele não entra nesta lista, e a v18 da placa, adiantamento da Sprint 5, nem tem o J5 e traz o divisor da bateria (R2, R3, C3 e J12). O módulo GNSS é o ATGM336H-5N, que substitui o NEO-6M porque este não enviou dados na bancada. Segundo o fabricante, o chip aceita 2,7 a 3,6 V, consome menos de 25 mA em operação contínua e usa NMEA a 9.600 bit/s de fábrica; o funcionamento com o firmware do grupo ainda não foi ensaiado. O módulo 4G é opcional e não integra o protótipo: módulo A7670SA com antena, barra de 7 pinos, capacitor de 1000 µF / 16 V e chip com plano de dados. O protótipo não usa LEDs externos, e a case em acrílico ainda não tem material e quantidade definidos.
