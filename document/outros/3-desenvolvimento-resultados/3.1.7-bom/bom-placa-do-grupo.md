# Componentes da placa do grupo (versão 17)

Complemento da [seção 3.1.7 da documentação](../../../documentacao.md#317-bill-of-material-bom-sprint-1). A placa já foi usinada, soldada e conferida pino a pino com multímetro. A tabela lista o que ela acrescenta à montagem em protoboard, com as quantidades por dispositivo. Os preços ainda não foram cotados, e os valores estimados na seção 3.1.7 não incluem estes itens.

| Componente | Quantidade | Montagem | Preço |
|---|---:|---|---|
| Placa de fenolite com cobre em uma face (mínimo de 106 × 84 mm) | 1 | Usinada | A cotar |
| Barra de pinos fêmea de 19 vias | 2 | Soldada (ESP32) | A cotar |
| Barra de pinos macho | 18 pinos (19 na v18) | Soldada (J3, J4 e J6 a J10 e, na v18, o J12) | A cotar |
| Botão tátil 6 × 6 mm | 1 | Soldado (ON/OFF) | A cotar |
| Chave push button R13-507, 2 terminais | 2 | Soldada (avançar e voltar) | A cotar |
| Chave de balancim KCD11-101 | 1 | Soldada | A cotar |
| Resistor de 1 kΩ, 1/4 W (filtro do lacre) | 1 | Soldado | A cotar |
| Capacitor cerâmico de 100 nF (filtro do lacre) | 1 | Soldado | A cotar |
| Resistor de 100 kΩ, 1%, 1/4 W (divisor da bateria, v18) | 1 | Soldado (R2) | A cotar |
| Resistor de 33 kΩ, 1%, 1/4 W (divisor da bateria, v18) | 1 | Soldado (R3) | A cotar |
| Capacitor cerâmico de 100 nF (filtro do divisor, v18) | 1 | Soldado (C3) | A cotar |
| Fio fino isolado, do J9 pino 1 ao J12 (v18) | 1 | Por fio | A cotar |
| Parafuso M3 com espaçador de nylon | 4 conjuntos | Fixação | A cotar |
| Bateria 18650 Samsung 22P (7,4 V nominais, 7,8 V medidos em série) | 2 | Por fio | A cotar |
| Suporte para duas células em série | 1 | Por fio | A cotar |
| Módulo GNSS ATGM336H-5N (GPS e BeiDou) | 1 | Por fio (J4) | A cotar |
| Antena GNSS cerâmica com conector u.FL | 1 | Por fio | A cotar |
| Proteção BMS 2S de 20 A, comprada e ainda não testada | 1 | Por fio | A cotar |
| Carregador IP2326 (2S), USB-C | 1 | Por fio | A cotar |
| Regulador LM2596 (HW-411), ajustado em 5,0 V | 1 | Por fio | A cotar |

O ESP32, o LCD e o buzzer são os mesmos da montagem em protoboard. O potenciômetro (J5) foi removido do projeto na Sprint 4, porque não tinha mais uso; ele não entra nesta lista, e a v18 da placa, adiantamento da Sprint 5, nem tem o J5 e traz o divisor da bateria (R2, R3, C3 e J12). O módulo GNSS é o ATGM336H-5N, que substitui o NEO-6M porque este não enviou dados na bancada. Segundo o fabricante, o chip aceita 2,7 a 3,6 V, consome menos de 25 mA em operação contínua e usa NMEA a 9.600 bit/s de fábrica; o funcionamento com o firmware do grupo ainda não foi ensaiado. O módulo 4G é opcional e não integra o protótipo: módulo A7670SA com antena, barra de 7 pinos, capacitor de 1000 µF / 16 V e chip com plano de dados. O protótipo não usa LEDs externos, e a case em acrílico ainda não tem material e quantidade definidos.
