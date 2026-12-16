# Diagrama de 3 botões

Circuito do Wokwi com só três botões (**ON/OFF**, **AVANÇAR** e **VOLTAR**), na mesma montagem da bancada: duas protoboards de 830 furos empilhadas (`bb1` em cima e `bb2` embaixo), com a placa **ESP32 DevKitC de 38 pinos** (ESP32-WROOM-32, `board-esp32-devkit-c-v4` no Wokwi) sobre o trilho do meio, USB à esquerda. Não substitui nenhum outro diagrama: `prototipo_wokwi` segue com chaves e os CTs do Wokwi continuam nele.

## Mapa de pinos

| Item | GPIO | Observação |
|---|---|---|
| ON/OFF | 19 | botão entre o GPIO e o GND; segurar 3 s |
| AVANÇAR | 25 | botão entre o GPIO e o GND; próxima tela do LCD |
| VOLTAR | 4 | botão entre o GPIO e o GND; tela anterior |
| Bateria (potenciômetro) | 34 | ADC1; extremos em 3V3 e GND |
| Buzzer | 13 | positivo no GPIO, negativo no GND |
| LCD I2C | SDA 21, SCL 22 | VCC no 5V |
| GNSS (chip `gps`) | RX do ESP no 36 (VP), TX do ESP no 17 | VCC no 5V |

Não há LED. Na placa, o ambiente é `bancada-3botoes` (`pio run -e bancada-3botoes`), que não lê a bateria porque o J5 do potenciômetro fica vazio. O `wokwi.toml` aponta para o `bancada-3botoes-pot`, igual mas lendo o potenciômetro no GPIO34, como no diagrama. Só VOLTAR, buzzer e SCL diferem do padrão do `config.h` (por `-D` no `platformio.ini`); ON/OFF, AVANÇAR e SDA não são configuráveis por `-D`.

## Posição dos pinos na placa (DevKitC de 38 pinos, USB à esquerda)

Contagem a partir do USB, da esquerda para a direita, de 1 a 19 em cada fileira.

| Fileira | Pinos usados (posição) |
|---|---|
| de cima | 5V = 1, GPIO13 = 5, GND = 6, GPIO25 = 11, GPIO34 = 15, VP (GPIO36) = 17, 3V3 = 19 |
| de baixo | GPIO4 = 7, GPIO17 = 9, GPIO19 = 12, GND = 13, GPIO21 = 14, GPIO22 = 17, GND = 19 |

Fileira de cima completa: 5V, CMD, D3, D2, 13, GND, 12, 14, 27, 26, 25, 33, 32, 35, 34, VN, VP, EN, 3V3. Fileira de baixo completa: CLK, D0, D1, 15, 2, 0, 4, 16, 17, 5, 18, 19, GND, 21, RX, TX, 22, 23, GND. No diagrama, a fileira de cima fica na linha j de `bb1` e a de baixo na linha d de `bb2`, nas colunas 20 a 38. O firmware não muda: o ambiente continua `esp32dev`.

## Alimentação (3 pares de trilhos)

| Trilho | + | − |
|---|---|---|
| de cima (`bb1`) | 3V3 | GND |
| do meio (`bb2`) | sem uso | GND |
| de baixo (`bb2`) | 5 V | GND |

Os GND dos três pares são unidos por jumpers. Na placa real os trilhos são divididos ao meio (há uma interrupção na coluna 30). Por isso cada um dos 5 trilhos usados tem uma ponte curta (furos 23 e 28) ligando a metade esquerda à direita; sem elas, a metade esquerda e boa parte da direita ficariam sem GND e sem alimentação do ESP32.

## Controles simulados

Nesta montagem, lacre, rede, autorização e ciclo são simulados pelos comandos MQTT descritos na seção 3.4.3 da documentação. Os três botões físicos são somente ON/OFF, AVANÇAR e VOLTAR: não há botão de lacre, componente físico de debounce nem LED. O debounce existente é uma regra de software aplicada às entradas que realmente usam contato. A violação é indicada no LCD e pelo buzzer no GPIO13; o resistor de 100 Ω do buzzer foi retirado na Sprint 3. Esses comandos permitem exercitar as regras do protótipo, mas não validam um sensor de lacre definitivo nem a autenticação do operador.

## Modo de teste e modo economia

São dois modos separados, escolhidos na gravação (`pio run -e <ambiente> -t upload`):

| Modo | Ambiente | Quando usar | Envio |
|---|---|---|---|
| **Teste** | `teste-rapido` | Vídeo e ensaios | Sempre ligado; `status` e GNSS a cada 10 s; sem regra de cercas; alarme funciona |
| **Economia** | `economia-3botoes-diario` | Uso real | Deep sleep; 24 h longe, 5 min perto, 1 h em trânsito por 6 h |
| Economia, ensaio | `economia-3botoes-cerca` | Ensaiar a economia na bancada | Deep sleep; 10 min longe, 30 s perto, 2 min em trânsito |

## Modo economia (deep sleep entre janelas)

O firmware tem dois modos de energia, escolhidos **na hora de gravar**, pelo ambiente do PlatformIO:

| Modo | Ambiente | Comportamento |
|---|---|---|
| Normal / bancada (padrão) | `bancada-3botoes` | Tudo sempre ligado, como antes. Use em testes e na demonstração. Não lê a bateria (GPIO34 sem potenciômetro). |
| Normal, com potenciômetro | `bancada-3botoes-pot` | Igual ao anterior, lendo o potenciômetro no GPIO34. Use no Wokwi e na placa só com o potenciômetro soldado no J5. |
| Economia, teste | `economia-3botoes` | Deep sleep; janela a cada 120 s (GNSS até 45 s, rede até 45 s). |
| Economia, produção | `economia-3botoes-diario` | Deep sleep; 1 janela por dia (GNSS até 90 s, rede até 60 s). |
| Economia, ensaio das cercas | `economia-3botoes-cerca` | Deep sleep; janela a cada 10 min, 30 s perto da cerca e 2 min em trânsito (#269, RN26). |

A [auditoria técnica de 30/11/2026](../../../document/outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/auditoria-modo-economia.md) classifica o modo como **implementado em software, mas ainda dependente de ajustes e validação física**. No início de cada janela, a Serial informa `corte_gnss` e `despertar_lacre`; esses campos devem ser conferidos antes de atribuir economia ao conjunto completo.

**Como trocar (placa na COM5):**

```powershell
# modo economia (teste)
pio run -e economia-3botoes -t upload
# voltar ao modo normal
pio run -e bancada-3botoes -t upload
```

Use os ambientes acima para que o modo de energia, a escala real do ciclo (`DEMO_MODE=0`) e a pinagem sejam configurados juntos. Não ative `POWER_MODE_ECONOMY` isoladamente no `secrets.h`.

**O que acontece em economia:** no protótipo atual, acorda por timer (prazo absoluto no RTC). Na janela: coleta GNSS com limite de tempo; liga Wi-Fi e MQTT com limite de tentativas; publica o `status` retido e a fila de eventos; lê o comando retido em `cmd`; desliga o rádio e dorme. Fila, ciclo e última posição ficam na NVS; só os prazos ficam no RTC. Falta de energia, botão EN ou nova gravação abrem uma janela imediata e reancoram o próximo prazo na configuração gravada. Como não há contato no GPIO27, o lacre é simulado pelo dashboard e o comando será recebido apenas quando a janela periódica ligar a rede.

**Ligações específicas do modo economia:**

- **Suporte futuro ao lacre no GPIO27:** ligado ao GND = íntegro; solto = violação e acorda o ESP32. Essa ligação não existe no protótipo atual, está desabilitada nos ambientes acima e ainda precisa ser ensaiada na placa nova.
- Os botões **não** acordam o dispositivo e o ON/OFF é ignorado (ele dorme sozinho). O LCD só acende dentro da janela.
- Sem chave de alimentação do GNSS (`GNSS_POWER_PIN`, -1 por padrão), o módulo fica alimentado durante o sono: só o ESP32 dorme. A chave externa ainda precisa ser definida na placa.

**Envio mais frequente durante a viagem (RN26, #269):** o painel publica retido o comando `cercas` (usina, oficina e viagem). Com várias usinas cadastradas, vai a mais próxima do ativo na saída. Em viagem e a até 1 km de uma cerca, a placa envia a cada 5 min; ao sair, a cada 1 h por 6 h; nos demais casos, a cada 24 h. Depois de registrar a coleta no painel, reinicie a placa (botão EN) para ela ler o aviso na hora. O protótipo só envia onde há Wi-Fi conhecido. Religada no meio da viagem, a placa parte como perto. Consumo não medido e modo perto ainda não visto na placa.

Fora do modo economia (`teste-rapido` e `bancada-*`), a placa ignora o `cercas` e não apaga o retido. Antes de trocar para um `economia-*`, publique uma mensagem vazia retida em `cmd` para não receber uma viagem antiga.

**Pedir posição na hora:** o dashboard publica um comando **retido** em `guaratracking/<id>/cmd`, por exemplo `{"id":"p1","acao":"posicao"}`. A tag responde em `cmd/resposta` na próxima janela (campo `posicao`: `atual`, `historica` ou `ausente`) e limpa o retido. Comando não retido só é visto se a tag estiver acordada.

**Opcional, desligado por padrão:** `-DECONOMY_CHECK_INTERVAL_S=14400` acorda a cada ~4 h só para checar Wi-Fi/MQTT e ler um comando, sem GNSS.

O NVS é compartilhado entre os ambientes e não é apagado por uma nova gravação. O contexto só é restaurado quando a versão e a duração de um dia (`dayMs`) coincidem. Por isso, ao passar de `bancada-3botoes` (`DEMO_MODE=1`) para um ambiente de economia (`DEMO_MODE=0`), o contexto demo é descartado e o ciclo recomeça sem vínculo; a troca entre os dois ambientes de economia pode preservar o contexto.
