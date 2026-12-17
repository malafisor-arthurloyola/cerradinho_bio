# Auditoria técnica do modo economia

**Data da auditoria:** 30/11/2026  
**Conclusão:** precisa de ajustes e validação física.

O firmware implementa o ciclo acordar → coletar posição → conectar Wi-Fi/MQTT → publicar estado e fila → desligar recursos controláveis → entrar em deep sleep. A auditoria separa o comportamento demonstrável pelo código das afirmações que ainda dependem de ensaio na placa.

## Configurações auditadas

| Ambiente | Intervalo periódico | Limite do GNSS | Limite da rede | Lacre como despertar |
|---|---:|---:|---:|---|
| `economia-3botoes` | 120 s | 45 s | 45 s | desabilitado |
| `economia-3botoes-diario` | 1 dia | 90 s | 60 s | desabilitado |

Os dois ambientes usam `DEMO_MODE=0`, preservando a escala real do relógio do ciclo. O timer do RTC é a única fonte de despertar habilitada na configuração atual. O código possui suporte a `ext0` no GPIO27, com o nível oposto ao estado estável do lacre, mas `SEAL_INPUT_ENABLED=0` impede seu uso até que o contato do J7 seja montado e ensaiado.

## Fluxo verificado no código

1. `economyBegin()` identifica reset, timer ou `ext0`, escolhe a janela e inicia a coleta quando aplicável.
2. A janela periódica limita a espera do GNSS e só depois liga Wi-Fi e MQTT.
3. A fase de rede permite duas tentativas de Wi-Fi de até 15 s e três tentativas de MQTT. Com o broker conectado, o firmware publica o `status` retido, tenta esvaziar a fila e escuta o comando retido durante 2,5 s; a janela pode terminar quando esse tempo acaba, desde que o `status` tenha sido publicado e a fila esteja vazia.
4. `economySleep()` tenta remover o comando retido, publica `offline`, desconecta MQTT e Wi-Fi, apaga LCD e buzzer, persiste contexto e fila, calcula o próximo prazo e arma o timer antes do deep sleep.
5. Em falha de Wi-Fi, MQTT ou estouro do tempo da rede, a janela termina pelo orçamento; não existe garantia de publicação do `status` naquela janela. Os eventos pendentes continuam na fila local para uma tentativa posterior.

O contexto do ciclo, a fila e a última posição usam NVS. Os prazos entre janelas usam memória RTC. Falta total de energia zera o prazo RTC; por isso, tempo sem alimentação não é equivalente ao tempo transcorrido em deep sleep.

## Sensores e periféricos

| Item | Resultado da auditoria | Situação física |
|---|---|---|
| ESP32 | Entra em deep sleep por `esp_deep_sleep_start()` e acorda pelo timer. | Precisa ser gravado e observado na placa. |
| Wi-Fi/MQTT | São ativados somente na fase de rede e desligados antes do sono. | Precisa de ensaio com o broker e perda de rede. |
| GNSS | O software oferece `GNSS_POWER_PIN` para comandar uma chave externa. | A v17 já foi soldada e conferida pino a pino, mas a ligação do GNSS ainda não foi testada e não há chave de alimentação; o módulo permanece alimentado durante o sono. |
| Lacre | O código suporta interrupção ativa e despertar `ext0` no GPIO27. | J7 existe na v17, mas a ligação não foi testada e os ambientes usam `SEAL_INPUT_ENABLED=0`; não há despertar pelo lacre validado. |
| LCD e buzzer | Tela, luz e buzzer são desligados antes do deep sleep. | O LCD continua alimentado; é preciso medir a corrente residual do conjunto. |
| Bateria e alimentação | A leitura do GPIO34 ocorre durante a janela ativa. | Potenciômetro/divisor, LM2596, DevKit e demais cargas continuam no orçamento; não há medição do consumo do conjunto. |

## Evidências de teste

O repositório contém três níveis de verificação:

- `src/firmware/tests/model_tests.c` cobre prazos absolutos, janelas perdidas, despertar pelo lacre, checagem rápida e limites de Wi-Fi/MQTT;
- `src/firmware/tests/firmware_economy_compile_tests.cpp` compila o caminho real do firmware com `POWER_MODE_ECONOMY=1`; suas asserções descrevem somente as macros definidas pelo próprio alvo e não conferem os flags do `platformio.ini`;
- `src/scripts/verify-host.sh` reúne esses testes e as demais regressões do firmware.

Em 30/11/2026, na revisão do MR, o `src/scripts/verify-host.sh` passou no commit `e374313` e os ambientes `economia-3botoes`, `economia-3botoes-diario` e `bancada-3botoes` compilaram no PlatformIO. Não houve gravação na placa nem medição de corrente.

## Pendências para aprovação física

1. Adicionar uma chave de alimentação do GNSS e atribuir um GPIO RTC seguro a `GNSS_POWER_PIN`, ou adaptar o firmware com `gpio_deep_sleep_hold_en()` quando o circuito exigir outro pino; caso contrário, assumir explicitamente o consumo contínuo do módulo no orçamento energético.
2. Montar o contato do lacre em J7, habilitar `SEAL_INPUT_ENABLED=1` em um ambiente específico e verificar despertar, debounce e ausência de loops por nível mantido (CT24 e CT31).
3. Gravar `economia-3botoes`, observar ao menos três ciclos de 120 s e registrar causa do despertar, `status`, fila, comportamento sem rede e retorno ao sono (CT24, CT25 e CT26).
4. Medir corrente ativa e em deep sleep do conjunto completo, sem USB em paralelo, incluindo ESP32, GNSS, LCD, regulador, DevKit e demais periféricos (CT27).
5. Calcular a autonomia usando as correntes medidas e o ciclo de trabalho; não usar apenas a capacidade nominal da bateria (CT27).

Até concluir essas etapas, o modo economia pode ser apresentado como implementação de software com testes portáveis, mas não como economia comprovada do dispositivo físico nem como validação de autonomia.
