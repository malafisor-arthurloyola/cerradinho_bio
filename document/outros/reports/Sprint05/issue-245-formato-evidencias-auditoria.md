# #245 — Formato das evidências de auditoria

O grupo aprovou este formato para o checkpoint da Sprint 05. Cada registro descreve uma evidência e permite localizar o material a partir do ciclo ou do caso de teste (CT) correspondente.

## Campos obrigatórios

| Campo | Como preencher |
| --- | --- |
| Origem do dado | Identifique a fonte do dado observado. Exemplos: `demonstracao`, `mqtt-simulado` e `esp32-fisico`. Use `esp32-fisico` quando o dado tiver vindo da placa. |
| Horário do registro | Registre quando a evidência foi coletada, com data, hora e fuso em ISO 8601. Exemplo: `2026-12-08T15:30:00-03:00`. |
| ID do ciclo ou do CT | Preencha ao menos um identificador. Quando a evidência pertencer a um CT e a um ciclo conhecido, registre ambos. |
| Tipo de evidência | Identifique o material coletado. Exemplos: `captura-de-tela`, `log-mqtt` ou `video`. |
| Referência | Informe o caminho do arquivo ou um link que o revisor possa abrir. |

A origem identifica quem gerou o dado. O tipo identifica como ele foi registrado. Uma captura do dashboard com dados enviados pelo simulador tem origem `mqtt-simulado` e tipo `captura-de-tela`. Registre uma linha por evidência e reutilize o ID do ciclo ou do CT para reunir os materiais do mesmo cenário.

## Cenário fictício

- **Ativo fictício** — `AT-DEMO-001`
- **Nota fiscal fictícia** — `NF-DEMO-001`
- **Ciclo fictício** — `CICLO-DEMO-001`
- **Situação de exemplo** — uma violação de lacre publicada pelo simulador MQTT gera um alerta no dashboard. A captura do alerta e o log da publicação ficam associados ao mesmo ciclo.

| Origem do dado | Horário do registro | ID do ciclo ou do CT | Tipo de evidência | Referência |
| --- | --- | --- | --- | --- |
| `mqtt-simulado` | `2026-12-08T15:30:02-03:00` | Ciclo `CICLO-DEMO-001` | `captura-de-tela` | `captura-lacre-demo-001.png` |
| `mqtt-simulado` | `2026-12-08T15:30:00-03:00` | Ciclo `CICLO-DEMO-001` | `log-mqtt` | `log-mqtt-lacre-demo-001.log` |

Os horários e nomes de arquivo são ilustrativos. Os dois registros exemplificam o formato com dados fictícios.

## Uso na implementação

O formato serve de referência para a etapa de registro e consulta da auditoria. Os exemplos permitem conferir se cada evidência tem uma referência própria e se a consulta pelo ciclo reúne os dois registros.
