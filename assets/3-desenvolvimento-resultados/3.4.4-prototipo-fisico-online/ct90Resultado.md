# CT90 — registro da execução de 02/12/2026

## Resultado

**REPROVADO na execução ponta a ponta.** A montagem de três botões disponível não atende à pré-condição do caso: o J5 está sem potenciômetro e os ambientes correspondentes usam `BATTERY_INPUT_ENABLED=0`. Nessas condições, o firmware não lê o GPIO34 e publica `bateria_pct: null`. O ensaio não foi apresentado como aprovado por meio de valores injetados apenas no dashboard.

## Partes executadas

| Parte | Comando ou inspeção | Resultado |
|---|---|---|
| Contrato de bateria do dashboard | `node --experimental-strip-types src/frontend/tests/batteryContract.node.test.mjs` | 7 testes aprovados: 0%, 20%, 100%, ausência, falha, mensagens incompletas, faixa inválida e histerese |
| Testes Node do frontend | `npm run test:domain` | 6 arquivos de teste aprovados, incluindo o contrato da bateria |
| Testes Vitest | `npm test` | 14 testes aprovados, incluindo o cenário de falha de sensor atrasada |
| Compilação do dashboard | `npm run build` | TypeScript e build Vite aprovados; permaneceu apenas o aviso preexistente de bundle acima de 500 kB |
| Contrato do firmware | `tests/firmware_battery_contract_tests.cpp` | Implementado para comparar ADC, LCD e MQTT, mas não executado nesta estação porque `g++` e PlatformIO não estão instalados |
| Montagem física | `platformio.ini` e `tests/firmware_battery_disabled_tests.cpp` | Confirmado que a montagem atual desabilita a entrada e não deve ler o GPIO34 flutuante |

## O que falta para aprovar

1. Conectar o potenciômetro ao J5/GPIO34 e compilar um ambiente com `BATTERY_INPUT_ENABLED=1`.
2. Colocar ESP32 e dashboard no mesmo broker.
3. Registrar 26%, 20% e 19% simultaneamente no LCD, em `status` e no dashboard.
4. Abaixo de 20%, capturar o único `BATERIA_BAIXA` em `evento` e o alerta aberto no dashboard.
5. Guardar foto ou vídeo conjunto e os payloads do broker, sem credenciais.

O simulador do frontend permite repetir somente o trecho broker–dashboard com `MQTT_BATTERY_CT90=1`; ele não substitui GPIO34, firmware e LCD físicos.
