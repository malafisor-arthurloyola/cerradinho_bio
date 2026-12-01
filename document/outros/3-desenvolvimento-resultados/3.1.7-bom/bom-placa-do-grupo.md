# Componentes da placa do grupo (versão 17)

Complemento da [seção 3.1.7 da documentação](../../../documentacao.md#317-bill-of-material-bom-sprint-1). A placa já foi usinada, soldada e conferida pino a pino com multímetro. A tabela lista o que ela acrescenta à montagem em protoboard, com as quantidades por dispositivo. Os preços ainda não foram cotados, e os valores estimados na seção 3.1.7 não incluem estes itens.

| Componente | Quantidade | Montagem | Preço |
|---|---:|---|---|
| Placa de fenolite com cobre em uma face (mínimo de 106 × 84 mm) | 1 | Usinada | A cotar |
| Barra de pinos fêmea de 19 vias | 2 | Soldada (ESP32) | A cotar |
| Barra de pinos macho | 18 pinos | Soldada (J3, J4 e J6 a J10) | A cotar |
| Botão tátil 6 × 6 mm | 1 | Soldado (ON/OFF) | A cotar |
| Chave push button R13-507, 2 terminais | 2 | Soldada (avançar e voltar) | A cotar |
| Chave de balancim KCD11-101 | 1 | Soldada | A cotar |
| Resistor de 1 kΩ, 1/4 W (filtro do lacre) | 1 | Soldado | A cotar |
| Capacitor cerâmico de 100 nF (filtro do lacre) | 1 | Soldado | A cotar |
| Parafuso M3 com espaçador de nylon | 4 conjuntos | Fixação | A cotar |
| Bateria 18650 Samsung 22P (7,4 V nominais, 7,8 V medidos em série) | 2 | Por fio | A cotar |
| Suporte para duas células em série | 1 | Por fio | A cotar |
| Proteção BMS 2S de 20 A, comprada e ainda não testada | 1 | Por fio | A cotar |
| Carregador IP2326 (2S), USB-C | 1 | Por fio | A cotar |
| Regulador LM2596 (HW-411), ajustado em 5,0 V | 1 | Por fio | A cotar |

O ESP32, o LCD e o buzzer são os mesmos da montagem em protoboard. O espaço do potenciômetro (J5) fica vazio e só será usado em testes, se necessário. O modelo do módulo GNSS ainda não foi definido, porque o NEO-6M não enviou dados na bancada; a antena cerâmica tem conector u.FL. O módulo 4G é opcional e não integra o protótipo: módulo A7670SA com antena, barra de 7 pinos, capacitor de 1000 µF / 16 V e chip com plano de dados. O protótipo não usa LEDs externos, e a case em acrílico ainda não tem material e quantidade definidos.
