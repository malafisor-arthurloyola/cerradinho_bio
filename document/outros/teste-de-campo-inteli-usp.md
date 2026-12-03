# Teste de campo Inteli → USP (issue #223)

Objetivo: o ativo sai do Inteli (usina), chega à USP (oficina de teste), "conserta", sai da USP e volta ao Inteli, com a etapa, o histórico, os avisos e o alarme atualizando sozinhos.

Este roteiro separa o que **já foi verificado por software** do que **só o hardware confirma**.

## 1. O que já foi verificado (sem o ESP32)

| O quê | Como | Resultado |
|---|---|---|
| Coordenadas | Nominatim (OpenStreetMap): Inteli, Av. Prof. Almeida Prado, 520 = -23,55585 / -46,73395 (bate com a cerca "Inteli" já desenhada). USP, Rua do Matão (Cidade Universitária) = -23,56004 / -46,73235 | 0,49 km do Inteli em linha reta. Conferido pela busca, não no local |
| Regras da cerca | `tests/scenario.node.test.mjs`, `geoAutomation.node.test.mjs` | Passam: ida, oficina, retorno, na usina, saída sem NF, desvio, lacre, prazos |
| Caminho MQTT completo | Broker local (aedes) + dashboard em modo MQTT + um publicador que imita o `status` do firmware (latitude, longitude, `gnss_idade_s`) | As 4 mudanças de etapa ocorreram sozinhas, com histórico "Sistema (cerca)" |
| Alarme | Ativo sem NF saindo do Inteli | O dashboard publicou `{"id":"AL-...","acao":"alarme","segundos":10}` em `guaratracking/prototipo-001/cmd` |
| Avisos | Mesmo teste | PCM e Fiscal receberam "ALTA PRIORIDADE: ... saiu da usina sem NF de remessa" |
| Simular reparo | Ficha do ativo de teste | Reparo iniciado, em andamento, +7 dias e concluído, no histórico e nos prazos |
| Banco compartilhado | Os testes automáticos interceptaram as gravações | Nenhuma linha de teste foi para o Supabase |

Latência medida no teste (broker local, 1 leitura a cada 2,5 s): a mudança de etapa aparece em **até ~2,5 a 5 s** depois da leitura que a causa. O dashboard consulta o dispositivo a cada 2 s, então esse é o piso.

**Não foi verificado:** o ESP32 real, o GNSS ao ar livre, o Wi-Fi do celular, o broker EMQX de verdade, o buzzer tocando. Nada foi gravado na placa.

## 2. Qual firmware gravar

Use **`bancada-3botoes`** (`DEMO_MODE=1`). Nele, o firmware faz:

- uma amostra de posição a cada **30 s** (`SampleIntervalMs`), publicada no tópico `evento` como `location_sample`, com latitude e longitude;
- o `status` retido a cada **60 s** (`MqttStatusMs`), ou antes (no mínimo 1 s) quando um evento muda o estado. O `status` leva `latitude`, `longitude` e `gnss_idade_s`.

O dashboard lê a posição dos dois tópicos, então na prática chega **uma leitura a cada ~30 s**.

**Não use `economia-3botoes` para a caminhada.** No teste ele acorda a cada 120 s (uma leitura por janela, deep sleep entre elas): 3 leituras levam ~6 min e o Wi-Fi reconecta a cada janela.

### O que 3 leituras seguidas significam a pé (≈ 1,2 m/s, 36 m por leitura)

- Sair do Inteli: cerca de 100 m de raio mais 20 m de margem. A saída só é confirmada depois de 3 leituras a mais de 120 m do centro, isto é, perto de **200 m do centro, uns 2,5 a 3 min depois de sair**.
- Chegar na USP: cerca de 120 m de raio. Cada leitura precisa estar a pelo menos 20 m para dentro, e a confirmação sai com o ativo perto do centro, uns **1,5 min depois de entrar**.
- Os 500 m entre os dois pontos levam ~7 min, então as duas confirmações cabem, mas com atraso de 1 a 3 minutos.

Se a caminhada ficar curta demais, no painel **Teste de campo** escolha **"2 leituras (teste curto a pé)"** em "Leituras para confirmar". O padrão do produto continua 3; essa troca vale só no navegador e é lembrada.

## 3. Antes de sair (no notebook)

1. **Wi-Fi do ESP32 = hotspot do celular (2,4 GHz).** Wi-Fi corporativo do Inteli normalmente tem login ou isolamento de clientes e não vai funcionar.
2. **Broker MQTT acessível pelo ESP32 no hotspot.** Duas opções:
   - EMQX em Docker no notebook, com o notebook também no hotspot, e `MQTT_HOST` no `include/secrets.h` apontando para o IP do notebook (porta 1883);
   - EMQX Cloud (TLS, `MQTT_TLS 1`), que funciona de qualquer rede.
3. `include/secrets.h` com o Wi-Fi do hotspot e o broker (o arquivo é local e não vai para o Git).
4. Gravar o firmware (você decide quando; eu não gravo): `pio run -e bancada-3botoes -t upload`.
5. Dashboard em **modo MQTT** (`VITE_DATA_SOURCE=mqtt`, `VITE_MQTT_URL=ws://IP:8083/mqtt`, `VITE_MQTT_DEVICE_ID=prototipo-001`) e **aberto no notebook durante todo o teste**.
6. No dashboard, abra `/onde-estao` → painel **Teste de campo** → **Preparar cenário de teste**. Isso cria (veja a lista de reversão no item 7) e liga o dispositivo ao ativo `AT-TESTE-1`.
7. Confira no painel: "Último sinal do dispositivo: há X s" deve ficar abaixo de ~60 s, "Conectado ao broker" e uma posição. Sem posição = GNSS sem fix; espere ao ar livre.

## 4. A pé, passo a passo

Leve o ESP32 alimentado pela bateria (duas 18650 + regulador 5 V), com a antena GNSS voltada para o céu, e o celular com o hotspot ligado. Deixe o notebook aberto no `/onde-estao`.

| # | Faça | Espere |
|---|---|---|
| 1 | Fique **dentro da cerca do Inteli**, ao ar livre, até o painel mostrar posição | Etapa **Aguardando coleta**. Nada muda |
| 2 | Caminhe para a USP (Rua do Matão) | ~2,5 a 3 min depois de sair da cerca: etapa **Indo para a oficina**, histórico "Saiu da usina (cerca)" |
| 3 | Entre na cerca "USP (teste)" e pare perto do centro | ~1,5 min depois: **Em reparo**, "Entrou na oficina (USP (teste))" |
| 4 | No notebook, abra a ficha do `AT-TESTE-1` → **Simular reparo**: Iniciar, Em andamento, +7 dias, Concluir | Histórico "Reparo iniciado / em andamento / concluído (simulado)" e os prazos andam. Logística recebe "Pode retirar na oficina" |
| 5 | Saia da cerca da USP em direção ao Inteli | ~2,5 a 3 min: **Voltando**, "Saiu da oficina a caminho da usina" |
| 6 | Entre na cerca do Inteli | ~1,5 min: **Na usina sem baixa**, aviso ao Fiscal "chegou na usina sem NF de retorno" |
| 7 | (Alarme) No painel, ligue o dispositivo ao `AT-TESTE-2` e saia do Inteli | Aviso "ALTA PRIORIDADE ... saiu da usina sem NF" e o comando `alarme` de 10 s em `cmd`; o buzzer toca por 10 s se o ESP32 estiver ouvindo o `cmd` |

## 5. Limites, ditos com franqueza

- **GNSS dentro de prédio não dá fix.** No arranque a frio o módulo pode levar vários minutos ao ar livre. Sem fix, o firmware publica a última posição válida (com idade), e o dashboard pode confirmar a posição antiga: a etapa não muda por causa de posição velha, mas também não avança.
- **O motor roda no navegador aberto.** Dashboard fechado, aba suspensa ou notebook dormindo = nenhuma mudança automática, mesmo com o ESP32 publicando. Não há processo no servidor fazendo isso.
- **O ESP32 só recebe o `alarme` se estiver conectado ao broker.** O firmware está em modo contínuo na `bancada-3botoes`, então ouve o `cmd`. No modo economia o comando fica retido para a próxima janela.
- A precisão do GNSS (algumas dezenas de metros em áreas com prédios) é parecida com a margem de 20 m; perto da borda o motor ignora a leitura (zona de borda) e pode demorar mais.
- O dashboard só vê um dispositivo (`prototipo-001`) e liga um único ativo a ele.
- As coordenadas foram confirmadas pela busca do OpenStreetMap, não no local. Se o ponto da USP cair num prédio fechado, mova a cerca "USP (teste)" no mapa (clique nela → Editar cerca) antes de sair.

## 6. Latências e intervalos (resumo)

| Item | Valor |
|---|---|
| Amostra de posição (`bancada-3botoes`) | 30 s |
| `status` periódico | 60 s (ou na hora, com intervalo mínimo de 1 s, quando um evento muda o estado) |
| Consulta do dashboard ao dispositivo | 2 s |
| Leituras seguidas para confirmar | 3 (padrão) ou 2 (opção de teste) |
| Medido, broker local | mudança de etapa em até ~2,5 a 5 s depois da leitura que a causa |
| Esperado em campo | 1 a 3 min depois de cruzar a borda (pelas 3 leituras de 30 s e a margem de 20 m) |

## 7. Dados que "Preparar cenário de teste" cria (para reverter)

O botão **Limpar cenário** remove tudo abaixo e não toca nos dados reais:

- ativo `AT-TESTE-1` (com NF) e ativo `AT-TESTE-2` (sem NF);
- oficina `SUP-TESTE-USP` ("USP (teste)");
- cerca `cerca-teste-usp` (oficina, ligada à `SUP-TESTE-USP`);
- cerca `cerca-teste-inteli`, só se não existir uma cerca de usina a menos de 300 m do Inteli (a cerca "Inteli" já desenhada é reaproveitada);
- avisos desses ativos.

Se você apertar **Preparar** no dashboard real, essas linhas vão para as tabelas `ativos`, `oficinas` e `cercas` do Supabase. Aperte **Limpar** depois do teste.

## 8. Modo híbrido para a gravação do vídeo (Supabase e placa ao mesmo tempo)

1. Firmware a gravar, **a partir da branch `feat/223-comando-alarme`** (onde está o comando `alarme`): `bancada-3botoes-anel`. O lacre é o anel de fio entre o GPIO27 e o GND (anel inteiro = fechado; romper = violação, e o buzzer do GPIO13 apita sozinho), com o GNSS no pino de RX já usado. O `bancada-3botoes` simples não tem entrada de lacre.
2. No `src/frontend/.env.local` (só neste computador): `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `VITE_MQTT_URL`, `VITE_MQTT_USERNAME` e `VITE_MQTT_PASSWORD`. Não colocar `VITE_DATA_SOURCE=mqtt`: o modo deve ser a carteira.
3. Dashboard: cadastrar o ativo, emitir a NF e liberar para a entrega. Em `/onde-estao` → painel "Teste de campo" → escolher o ativo em "Ativo ligado ao dispositivo" → marcar "Conectar dispositivo (MQTT)". O topo passa a mostrar o estado do dispositivo.
4. Com a placa ligada ao Wi-Fi, o ativo aparece no mapa com a posição real. Romper o anel do lacre marca o ativo como violado, com aviso de alta prioridade. Sair da cerca do Inteli com um ativo sem NF dispara o alarme, e o buzzer da placa toca por 10 s.
5. Plano B se o GNSS não fixar: o teste de trajeto envia posições simuladas (rótulo "Posição simulada") ao mesmo ativo, enquanto o lacre e o buzzer continuam reais.
