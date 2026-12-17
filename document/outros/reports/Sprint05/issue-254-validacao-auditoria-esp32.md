# Validação física da auditoria — #254

Em 14/12/2026, foi verificado o registro de uma evidência de telemetria da ESP32 física no dashboard. O ensaio usou o firmware `bancada-3botoes`, o broker EMQX Cloud e o dashboard em modo observador. A versão do dashboard testada foi a do commit `45fb550d` no !180.

1. Um cliente de inspeção assinou o tópico de status da placa e recebeu uma publicação nova, sem a marca de mensagem retida. A coleta foi registrada às 15:34:34, horário de Brasília.
2. Na auditoria, a publicação foi cadastrada como **ESP32 físico**, com o identificador de ensaio `AUD-ESP32-MQTT`, o tipo **Log MQTT** e a referência do arquivo. O registro foi localizado pelos filtros de CT e origem.
3. A placa foi reiniciada e o boot foi confirmado pela serial. O broker recebeu um novo status depois do reinício. O registro permaneceu disponível durante o reinício e foi recuperado após recarregar o dashboard.

## Evidências

- [Amostra anonimizada do status MQTT](../../../../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/status-mqtt-esp32.json)
- [Captura da consulta após a recarga](../../../../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/auditoria-esp32-mqtt.png)
- [Horários do reinício e da retomada do status](../../../../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/resultado-reconexao-esp32.txt)

A persistência foi verificada no mesmo navegador e endereço do dashboard. O ensaio cobriu a origem do dado e a recuperação da evidência após recarga e reconexão da placa. A validação de sensores fica fora deste ensaio de auditoria.
