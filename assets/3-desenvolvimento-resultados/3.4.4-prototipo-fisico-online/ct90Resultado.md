# CT90 — registro da preparação de 02/12/2026

## Resultado

**NÃO EXECUTADO no protótipo físico.** O caso exige o pack 2S protegido, o divisor de 100 kΩ / 33 kΩ conferido com multímetro e o ambiente `bancada-3botoes-bateria-real`. O repositório não contém medição do pack, da saída do divisor e do GPIO34, nem captura conjunta de LCD, broker e dashboard. Por isso, os testes automatizados não são apresentados como aprovação do ensaio ponta a ponta.

## Partes executadas

| Parte | Comando ou inspeção | Resultado |
|---|---|---|
| Contrato de bateria do dashboard | `node --experimental-strip-types src/frontend/tests/batteryContract.node.test.mjs` | 7 testes aprovados: 0%, 20%, 100%, ausência, falha, mensagens incompletas, faixa inválida e histerese |
| Testes Node do frontend | `npm run test:domain` | 6 arquivos de teste aprovados, incluindo o contrato da bateria |
| Testes Vitest | `npm test` | 14 testes aprovados, incluindo o cenário de falha de sensor atrasada |
| Compilação do dashboard | `npm run build` | TypeScript e build Vite aprovados; permaneceu apenas o aviso preexistente de bundle acima de 500 kB |
| Contrato do firmware | `src/firmware/tests/firmware_battery_contract_tests.cpp` | Implementado para comparar ADC, LCD e MQTT, mas não executado nesta estação porque `g++` e PlatformIO não estão instalados |
| Perfil de bateria real | `src/firmware/tests/firmware_battery_real_tests.cpp` e `src/firmware/tests/battery_real_rules_tests.cpp` | Implementado para conferir divisor, leitura nula, escala provisória e limiares; não substitui a medição física |
| Montagem física | `platformio.ini` | O ambiente `bancada-3botoes-bateria-real` habilita a entrada real e a atenuação do ADC, mas não há registro da montagem e das medições |

## O que falta para aprovar

1. Montar o pack 2S protegido e o divisor de 100 kΩ / 33 kΩ, mantendo o GPIO34 desconectado até a conferência com multímetro.
2. Medir no mesmo ponto a tensão do pack, a saída do divisor e o valor lido pelo ADC; confirmar que a entrada permanece abaixo de 3,3 V.
3. Gravar o ambiente `bancada-3botoes-bateria-real` e colocar ESP32 e dashboard no mesmo broker.
4. Registrar os pontos correspondentes a 26%, 20% e 19% simultaneamente no LCD, em `status` e no dashboard.
5. Abaixo de 20%, capturar o único `BATERIA_BAIXA` em `evento` e o alerta aberto no dashboard.
6. Guardar vídeo conjunto, log das medições e payloads do broker, sem credenciais.

O simulador do frontend permite repetir somente o trecho broker–dashboard com `MQTT_BATTERY_CT90=1`; ele não substitui o pack, o divisor, o GPIO34, o firmware e o LCD físicos.
