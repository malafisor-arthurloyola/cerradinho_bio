# Roteiro de ensaio integrado do artefato 12

O CT102 usa a configuração `bancada-3botoes-anel` da placa v17. Em computador, o firmware foi testado com dublês de GPIO, Wi-Fi e cliente MQTT. A execução física integrada está pendente.

## Montagem proposta

Com o dispositivo desligado, confira os botões AVANÇAR (GPIO25) e VOLTAR (GPIO4), o anel entre GPIO27 e GND no J7, o LCD I²C no J3 e o buzzer no J6 (GPIO13). Use a pinagem e as orientações de alimentação da placa. Grave o ambiente com `pio run -e bancada-3botoes-anel -t upload`. Configure o mesmo identificador no ESP32 e no dashboard e use dados fictícios. [Guia da placa](../../../../src/firmware/placa_do_grupo/README.md) · [Guia do firmware](../../../../src/firmware/README.md).

## Sequência e critérios de aceitação

| Ação | Resultado esperado | Evidência |
|---|---|---|
| Ligar com o anel fechado e conexão MQTT ativa. Pressionar AVANÇAR e VOLTAR. | As telas avançam e voltam na ordem prevista. O painel recebe o estado íntegro. | Vídeo dos botões e do LCD com a situação inicial no painel. |
| Interromper o acesso do ESP32 ao broker sem desligar a placa e manter o navegador conectado. Abrir o anel sem autorização e recolocá-lo. | O LCD sinaliza a violação, o buzzer toca e para ao fechar. A fila registra a violação e o fechamento. | Gravação com áudio, horário da abertura e da sinalização local. Monitor serial para verificar se houve reinício por subtensão. |
| Restaurar a conexão. | O broker recebe `VIOLACAO_LACRE` e `LACRE_FECHADO`. O `status` mostra lacre íntegro e fila vazia. | Logs com horários do retorno e dos eventos, captura do histórico da sessão do painel e verificação de perdas ou duplicatas. |

A medição da bateria real exige o divisor montado e calibrado. Os ensaios CT90 e CT91 verificam essa leitura e os limites de alerta separadamente.

## Registro do resultado físico

| Abertura | Aviso local | Reconexão | Evento recebido no broker | Atualização do painel | Reinício ou duplicata |
|---|---|---|---|---|---|
| — | — | — | — | — | — |

Use a mesma referência de horário para as medições e anexe o vídeo e os logs da execução.
