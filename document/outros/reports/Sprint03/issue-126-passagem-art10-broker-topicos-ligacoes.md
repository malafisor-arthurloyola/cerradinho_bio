# Issue #126: passagem ao Art. 10 (broker, tópicos e ligações)

> **Pergunta investigada:** o que quem monta o Art. 10 precisa saber do broker, dos tópicos e das ligações do protótipo para usar o MQTT sem reler a 3.4.3 inteira?
> **O que foi feito:** resumo do que a 3.4.3 e a 3.3.4 já registram (EMQX Cloud, mapa de tópicos, QoS, Wi-Fi, I2C, UART e GPIOs do protótipo de 3 botões), com os limites do que foi verificado.
> **Evidência:** seção 3.4.3 da `documentacao.md` (Comunicação MQTT, Montagem, Casos de teste e Resultados, estado de 15/11/2026) e RTM da 3.3.4, tabela "Protótipo físico com MQTT (CT70 a CT85)".
> **Em aberto:** ACK de entrega ao dispositivo (QoS 1 ou resposta própria); leitura dos tópicos pelo painel; CT84 e CT85 no protótipo; credenciais do broker, que só o Arthur repassa fora do repositório.
> **Alimenta:** Artefato 10 (integração e uso do broker pelo painel), seções 3.3.1, 3.3.3 e 3.3.4.
> **Implicação:** o contrato de tópicos está disponível para a implementação do painel, mas o consumo pelo painel e o WSS do EMQX Cloud ainda não foram validados. Quem monta o Art. 10 não deve prometer confirmação de entrega de eventos.

Card: #126. Autor: Arthur Loyola. Revisor: Pablo Marchina. Data: 18/11/2026.

## Broker

- EMQX Cloud Serverless, TLS na porta 8883, usuário e senha do deployment, WebSocket seguro para o painel. O firmware embute a CA pública do EMQX.
- Para desenvolvimento, EMQX 5.8.9 local no Docker (`src/broker/emqx`), porta 1883, sem TLS nem login, só com dados fictícios.
- Host, usuário e senha **não** vão para o repositório: ficam no `src/firmware/include/secrets.h` de cada pessoa. Peça ao Arthur por fora do Git.
- O broker recusa assinar `#` e `$SYS/#`.

## Tópicos

Prefixo `guaratracking/<device_id>/`; no protótipo, o `device_id` é o `MQTT_DEVICE_ID` do `secrets.h` (padrão `prototipo-001`). As publicações normais do dispositivo usam QoS 0; o Last Will retido de `online` é registrado com QoS 1. Isso não fornece ACK de entrega dos eventos ao dispositivo.

| Tópico | Quem publica | Retido | Conteúdo |
|---|---|---|---|
| `status` | dispositivo | sim | Retrato do estado (lacre, bateria, ciclo, NF, fila); ao conectar, a cada 60 s e após evento que muda o estado |
| `evento` | dispositivo | não | Um JSON por acontecimento, igual ao da Serial |
| `online` | dispositivo / broker | sim | `online` ao conectar; `offline` pelo Last Will, cerca de 34 a 47 s depois da queda |
| `cmd` | painel | não | Comando em JSON (`avancar`, `voltar`, `lacre`, `rede`, `remessa`, `nf_retorno`, `autorizar`, `ciclo_iniciar`, `ciclo_encerrar`, `ligar`, `desligar`) |
| `cmd/resposta` | dispositivo | não | Resultado de cada comando, com `id` e `ok` ou `erro` |

Quem não está assinando na hora perde `evento` e `cmd/resposta`; só `status` e `online` chegam a quem assina depois.

## Ligações do protótipo de 3 botões

| Função | Ligação |
|---|---|
| Wi-Fi | 2,4 GHz, configurado no `secrets.h`; fora da rede do Inteli |
| LCD I2C | SDA no GPIO21 e SCL no GPIO22; VCC no 5 V |
| GNSS (UART) | TX do módulo no GPIO36 e RX do módulo no GPIO17; 5 V |
| ON/OFF, AVANÇAR, VOLTAR | GPIO19, GPIO25 e GPIO4 |
| Bateria (ADC) | GPIO34 |
| Buzzer | GPIO13 |

Na montagem alternada, o LCD usa SCL no GPIO23 e há mais botões (autorizar, ciclo, rede, lacre); a tabela completa está na 3.4.3.

## O que o Art. 10 não pode afirmar

- Entrega confirmada ao dispositivo: QoS 0, sem ACK (CT09 segue bloqueado no simulador).
- Latência do alerta: nenhuma medida com relógios sincronizados (RNF02.1 não medido).
- Painel lendo os tópicos: ainda não verificado.
