# MANUAL DE INSTRUÇÕES — GuaráTracking
<br><br>
**Parceiro de Negócio:** CerradinhoBio<br>
**Grupo:** G01<br>
**Instituição:** Inteli - Instituto de Tecnologia e Liderança
<br><br>

O GuaráTracking foi projetado para acompanhar equipamentos enviados à manutenção externa, informar a última localização válida, monitorar o prazo de retorno e identificar a abertura do lacre de fixação.

Este manual apresenta os materiais e recursos para reproduzir o protótipo de três botões montado na placa do grupo. A placa recebe a alimentação de duas células 18650 ou do USB, e o nível da bateria e a abertura do lacre ainda são simulados. O painel web oferece demonstração com dados simulados e comunicação MQTT com o protótipo. A seção 6 traz orientações iniciais de descarte. Esta é a versão 2 do manual: as instruções completas de montagem, instalação, configuração e operação serão incluídas somente depois da validação da montagem de campo; por isso, elas não devem ser inferidas dos exemplos do template.

---

## 📋 Controle do Documento & Histórico de Revisões

| Data | Versão | Autor | Resumo da Atividade / Alterações |
| :---: | :---: | :--- | :--- |
| 18/11/2026 | 0.1 | Grupo G01 | Identificação do projeto e levantamento dos componentes, quantidades e recursos da seção 1.1, com separação entre a montagem atual e os itens previstos. |
| 18/11/2026 | 0.2 | Grupo G01 | Revisão da redação para simplificar as descrições e reduzir repetições na apresentação e na seção 1.1. |
| 18/11/2026 | 0.3 | Grupo G01 | Atualização dos componentes e medidas, separação da antena GNSS e conferência de 29 jumpers no diagrama. Registro das pendências de bancada e atualização dos recursos do painel. |
| 18/11/2026 | 0.4 | Grupo G01 | Confirmação da retirada do resistor do buzzer na Sprint 3 e remoção dessa pendência da lista de componentes. |
| 19/11/2026 | 0.5 | Grupo G01 | Preenchimento inicial da seção 6 com orientações de reaproveitamento, manuseio e descarte dos componentes atuais e nota sobre a bateria prevista. |
| 20/11/2026 | 0.6 | Grupo G01 | Revisão de entrega: substituição de exemplos genéricos do template pelos requisitos reais de conectividade e delimitação explícita das seções ainda previstas. |
| 26/11/2026 | 0.7 | Grupo G01 | Seção 6: inclusão da Tabela 5, com vida útil estimada, método de descarte e riscos do LCD, das protoboards e dos jumpers. O protótipo não usa LEDs externos de sinalização. |
| 26/11/2026 | 2.0 | Grupo G01 | Início da versão 2: lista de componentes da seção 1.1 refeita a partir da placa do grupo, que substitui as protoboards e os jumpers e acrescenta o filtro do lacre, a alimentação por duas células 18650, a proteção, o regulador de 5 V, o carregador e a chave liga/desliga. Medidas de referência comercial para os módulos ainda não medidos. Retirada desses itens da tabela de previstos, inclusão do GNSS ATGM336H-5N e do módulo 4G opcional como alternativas, e conferência dos requisitos de conectividade da seção 1.2 com o firmware e o painel. |

---

## 1. Componentes e Recursos

> 📌 **Cronograma de Preenchimento:**
> * **Rascunho / Planejamento:** Sprint 3 — Definição dos componentes, sensores e arquitetura de rede.
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

### 1.1. Componentes Externos

Para reproduzir **um protótipo**, separe os componentes da Tabela 1 e os recursos de apoio da Tabela 2. A Tabela 3 apresenta as alternativas em avaliação para a versão de campo. Esses itens serão definidos antes de sua incorporação à montagem.

A partir desta versão, o ESP32 e os módulos são montados sobre a **placa do grupo**, uma placa de circuito de uma face projetada no KiCad, que substitui as duas protoboards e os jumpers da montagem anterior. A placa mantém as mesmas ligações do circuito de três botões e acrescenta o conector do lacre e o caminho de alimentação por bateria. A placa foi projetada, mas ainda não foi usinada nem testada: confira cada ligação com multímetro antes de alimentá-la.

A Figura 1 mostra as ligações do circuito no simulador, que a placa reproduz. Na placa, as protoboards e os jumpers da figura são substituídos pelas trilhas de cobre e pelos conectores da Tabela 1.

![Diagrama do protótipo com ESP32, três botões, potenciômetro, buzzer e LCD 16×2 ligado por I2C](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/diagramaWokwi3Botoes.png)

*Figura 1 — Ligações do protótipo de três botões representadas no Wokwi, ainda sobre protoboards. O módulo GNSS não aparece na captura. Fonte: captura do simulador pelo grupo G01, 15/11/2026.*

**Tabela 1 — Componentes por protótipo montado na placa do grupo.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | Placa do grupo, de fenolite com cobre em uma face | 1 unidade | 96,1 × 74,1 mm. Quatro furos de fixação de 3,2 mm nos cantos. Peças por cima e solda pelo lado do cobre. |
| **2** | ESP32 DevKitC V4 (38 pinos) | 1 unidade | 48 × 28 × 13 mm. Encaixado com o conector USB voltado para a borda de cima da placa. |
| **3** | Barra de pinos fêmea de 19 vias, passo de 2,54 mm | 2 unidades | J1 e J2. Recebem o ESP32, que pode ser retirado sem dessoldar. 25,40 mm entre as duas barras. |
| **4** | Botão tátil (ON/OFF, AVANÇAR e VOLTAR) | 3 unidades | SW1, SW2 e SW3. 6 × 6 mm. Um botão por função. |
| **5** | LCD 16×2 com módulo I2C | 1 conjunto | 79,8 ± 0,1 × 36,25 ± 0,1 × 18,2 mm. Ligado ao J3 por quatro fios: GND, VCC, SDA e SCL. Endereço I2C: 0x27. |
| **6** | Módulo GNSS GY-GPS6MV2 (NEO-6M) | 1 unidade | Placa: 35,7 × 26,53 ± 0,05 mm. Altura: 3,6 ± 0,05 mm sem pinos e 11,2 mm com pinos. Ligado ao J4 por três fios: VCC (3,3 V), TX e GND. O pino RX do módulo fica sem ligação. |
| **7** | Antena GNSS cerâmica, provisória | 1 unidade | Comprimento e largura: 25 ± 0,25 × 25 ± 0,25 mm. Altura: 8 mm. Fornecida com o módulo GNSS do item 6. |
| **8** | Buzzer (avisador sonoro) | 1 unidade | Diâmetro: 11,95 ± 0,05 mm. Altura do corpo: 9,50 ± 0,5 mm. Altura com a perna longa: 15,95 mm; com a curta: 14,35 ± 0,05 mm. Ligado ao J6, sem resistor. |
| **9** | Potenciômetro B10K | 1 unidade | Ligado ao J5 (GND, sinal e 3,3 V). Simula o nível da bateria no GPIO34, pois o firmware ainda não lê a tensão real das células. Referência comercial (modelo WH148): corpo de cerca de 16 mm de diâmetro e eixo de 6 mm com 15 mm de comprimento. |
| **10** | Resistor de 1 kΩ | 1 unidade | R1. Filtro da entrada do lacre, em série com o GPIO27. Corpo de 6,3 × 2,5 mm, terminais a 10,16 mm. |
| **11** | Capacitor cerâmico de 100 nF | 1 unidade | C1. Filtro da entrada do lacre, entre o GPIO27 e o GND. Disco de 5,0 mm, terminais a 5,00 mm. |
| **12** | Barra de pinos macho, passo de 2,54 mm | 21 pinos | J3 (4), J4 (4), J5 (3), J6 (2), J7 (2), J8 (2), J9 (2) e J10 (2). Pontos de ligação dos módulos e da alimentação. Cortados de uma barra de 1 × 40. |
| **13** | Fio de ligação (rígido ou jumper fêmea-fêmea) | 20 unidades | LCD (4), GNSS (3), potenciômetro (3), buzzer (2), lacre (2), bateria protegida ao J8 (2), J9 ao regulador (2) e regulador ao J10 (2). O comprimento depende da posição de cada módulo e não precisa de medida fixa. |
| **14** | Célula de íon-lítio 18650 | 2 unidades | Ligadas em série: 6,0 a 8,4 V. Formato 18650: 18 mm de diâmetro e 65 mm de comprimento. |
| **15** | Suporte para duas células 18650, com dois fios de saída | 1 unidade | 75,9 ± 0,25 × 40,75 ± 0,25 × 20,60 ± 0,1 mm. Prende as células e leva a ligação ao módulo de proteção. |
| **16** | Módulo de proteção BMS 2S de 20 A | 1 unidade | Protege as duas células contra sobrecarga, descarga profunda e curto. Ligado por B+, BM e B−; a saída P+ e P− vai ao J8. Referência comercial: 45 × 15 × 3,4 mm na versão padrão e 48 × 20 × 3,4 mm na versão com balanceamento. |
| **17** | Chave liga/desliga de balancim KCD11-101 | 1 unidade | SW4. Interrompe a alimentação da bateria entre J8 e J9. Dois terminais a 5,6 mm. Referência comercial: frente de 15 × 10 mm, altura de 18 mm com os terminais e recorte de 13,5 × 8,5 mm para encaixe em painel. |
| **18** | Módulo regulador LM2596 (HW-411) | 1 unidade | Reduz a tensão das células para 5,0 V. Entrada pelo J9 e saída pelo J10. **Ajuste a saída para 5,0 V com multímetro antes de ligar ao J10.** Referência comercial: cerca de 43,6 × 21 × 14 mm; anúncios do HW-411 indicam até 45 × 23 × 14 mm. |
| **19** | Módulo carregador IP2326 (2S/3S, com elevador de tensão), configurado para 2S | 1 unidade | Carrega as duas células por USB-C. Ligado no mesmo ponto da saída da proteção (P+ e P−). Não substitui o módulo de proteção. Não há medida padrão: os módulos com esse circuito variam de 31 × 18 mm a 50 × 30 mm. Confira o módulo recebido. |
| **20** | Parafuso M3 com espaçador de nylon | 4 conjuntos | Fixam a placa pelos furos de 3,2 mm dos cantos e afastam as soldas da superfície. Rosca M3 (3 mm de diâmetro); a altura do espaçador é escolhida na montagem. |
| **21** | Cabo USB com conector micro-USB | 1 unidade | Usado só para gravar o firmware e consultar o monitor serial, pois a alimentação vem das células. Use um cabo que também transmita dados. |

*Fonte: [projeto da placa no KiCad](../src/firmware/placa_do_grupo/README.md) e [lista de materiais da placa](../src/firmware/placa_do_grupo/lista-de-materiais.md); medidas do ESP32, dos botões, do LCD, do GNSS, da antena, do buzzer e do suporte das células informadas pelo grupo; medidas do resistor, do capacitor e dos conectores conforme o padrão das peças usadas no projeto da placa. As medidas indicadas como referência comercial vêm de fabricantes e lojas, consultados em 29/11/2026, e não foram conferidas na bancada: [LM2596](https://protosupplies.com/product/lm2596s-adjustable-dc-dc-step-down-module/), [BMS 2S de 20 A](https://www.newegg.com/p/2S7-090G-01D93), [KCD11](https://envistiamall.com/products/mini-rocker-switch-2-pin-on-off-spst-125vac-6a-250vac-3a-black-117s), [IP2326](https://laskakit.cz/en/la123029) e [potenciômetro WH148](https://x2robotics.ca/rotary-potentiometer-10k-ohm-linear).*

Os 20 fios correspondem às ligações feitas fora da placa, uma por pino usado dos conectores J3 a J10; o pino 2 do J4 fica sem ligação. As ligações entre o suporte das células, a proteção e o carregador são feitas diretamente nos módulos e dependem dos terminais de cada um; confira-as no manual do módulo recebido.

**Não conecte o cabo USB do ESP32 enquanto a bateria estiver ligada ao J10.** A placa não tem diodo para separar as duas fontes. Para gravar o firmware ou usar o monitor serial, desligue antes a chave SW4.

Os comandos MQTT simulam a abertura e o fechamento do lacre. O conector J7 e o filtro do lacre já fazem parte da placa, mas a leitura do contato físico permanece desativada no firmware de bancada. O LCD e o buzzer sinalizam a violação; os LEDs externos de sinalização não fazem parte do protótipo. O botão ON/OFF desliga o funcionamento lógico; para cortar a alimentação, use a chave SW4.

**Tabela 2 — Equipamentos, programas e serviços de apoio.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | Computador com porta USB e navegador | 1 equipamento compartilhado | Alimenta e grava o ESP32, permite consultar mensagens e executa o painel web. |
| **2** | Acesso a rede Wi-Fi de 2,4 GHz com internet | 1 acesso compartilhado | Conecta o ESP32 ao servidor de mensagens em nuvem. Use um roteador ou ponto de acesso de celular. |
| **3** | Broker MQTT EMQX (servidor de mensagens) | 1 serviço compartilhado | Recebe e distribui mensagens. Use EMQX Cloud Serverless, testado com o protótipo, ou EMQX 5.8.9 local com Docker e Docker Compose, em um computador da mesma rede. |
| **4** | VS Code com extensão PlatformIO IDE | 1 instalação por computador de gravação | Prepara e grava o programa do ESP32. Também é possível usar o PlatformIO pela linha de comando. |
| **5** | Firmware GuaráTracking e bibliotecas | 1 programa gravado por ESP32 | Use o ambiente `bancada-3botoes`. O PlatformIO instala o framework Arduino e as bibliotecas TinyGPSPlus, LiquidCrystal_I2C e PubSubClient. |
| **6** | Driver USB compatível com o ESP32 | 1 instalação, se necessária | Se o computador não reconhecer a porta serial, instale o driver do conversor USB da placa, como CP210x ou CH340. |
| **7** | Git | 1 instalação por computador de preparação | Obtém os arquivos do projeto. Opcional ao receber um pacote completo dos arquivos. |
| **8** | MQTT Explorer | 1 instalação por computador de diagnóstico, opcional | Consulta mensagens no broker e envia comandos de teste ao dispositivo. |
| **9** | Wokwi | 1 ambiente de simulação, opcional | Permite inspecionar e simular o circuito. A simulação local inclui o GNSS customizado. |
| **10** | Node.js 22.16 ou superior e npm | 1 instalação por computador que executa o painel | Prepara e executa o painel web. |
| **11** | Painel web GuaráTracking | 1 instância | Oferece modo de demonstração e modo MQTT para trocar mensagens e comandos com o protótipo. A posição GNSS ainda não é enviada pelo firmware ao painel. |

*Fonte: [configuração de compilação do firmware](../platformio.ini), [guia de comunicação MQTT](outros/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/orientacao-grupo-mqtt.md), [broker local](../docker/emqx/README.md) e [guia do painel de demonstração](../src/frontend/README.md).*

**Tabela 3 — Componentes previstos e alternativas em avaliação.**

Os itens da Tabela 3 ainda dependem de definição ou testes. A bateria, o carregador, a chave liga/desliga e a placa de circuito, antes previstos nesta tabela, passaram para a Tabela 1. As quantidades são indicadas por dispositivo, ciclo de manutenção, pacote para o piloto ou linha de comunicação. **As alternativas de ESP32 e GNSS substituem os componentes correspondentes da Tabela 1.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | ESP32 DevKit V1, referência inicial da BOM | 1 unidade por dispositivo | Alternativa à DevKitC. Confira a disposição dos pinos e a compatibilidade antes da troca. |
| **2** | Receptor GNSS Quectel LC76G-PA / LC76GPATA | 1 unidade por dispositivo | Alternativa ao NEO-6M. Modelo, disponibilidade e compatibilidade a confirmar. |
| **3** | Antena GNSS ativa de 28 dB, conector SMA | 1 unidade por dispositivo com o GNSS alternativo | Prevista para o receptor Quectel. Conector e alimentação a confirmar. |
| **4** | Sensor magnético de lacre MC-38, com contato reed e ímã | 1 conjunto por dispositivo | Detecta a abertura do lacre físico. Instalação e fixação a validar. |
| **5** | Gabinete de proteção | 1 unidade por dispositivo | Referência: caixa ABS de 100 × 68 × 50 mm, anunciada como IP65. Dimensões, vedação e condições de uso a validar; avaliar IP67/IP68. |
| **6** | Abraçadeira de nylon de 300 mm | 4 unidades por equipamento e por ciclo | Consumível de fixação. Embalagem comercial: 100 unidades. |
| **7** | Módulo SIM7080G LTE-M/NB-IoT | 1 unidade por dispositivo | Opção de comunicação celular. Cobertura, alimentação, antena e consumo a avaliar. |
| **8** | Chip M2M/IoT e ativação | 1 linha por dispositivo com comunicação celular | Depende da escolha do modem e da operadora. |
| **9** | Plano de dados M2M/IoT | 6 mensalidades por linha no piloto previsto | Contratação prevista para seis meses. Franquia e cobertura a definir. |
| **10** | Lacre numerado de 30 cm | 1 pacote de 100 unidades para o piloto | Referência de aquisição da BOM. Consumo por ciclo e integração com o sensor a definir. |
| **11** | Fonte de alimentação de 5 V e 2 A | 1 unidade para avaliação na bancada | Alternativa ainda não testada para reduzir os reinícios na partida do Wi-Fi. |
| **12** | Capacitor de 470 a 1000 µF | 1 unidade para avaliação na bancada | Alternativa ainda não testada para estabilizar a alimentação. Valor, tensão nominal e instalação a definir. |
| **13** | Receptor GNSS ATGM336H-5N | 1 unidade por dispositivo | Alternativa ao NEO-6M prevista na placa: liga ao J4 por VCC, TX e GND. Ligação ainda não testada com o módulo. |
| **14** | Módulo 4G A7670SA em placa, com antena | 1 unidade por dispositivo | Opção de comunicação celular reservada na placa: liga ao conector J11 (7 pinos), com entrada de 5 V e comunicação serial de 3,3 V. O firmware ainda não usa o módulo, e os picos de corrente de cerca de 2 A precisam ser testados com o regulador. |
| **15** | Capacitor eletrolítico de 1000 µF e 16 V | 1 unidade por dispositivo com o módulo 4G | C2 da placa. Estabiliza a alimentação do módulo 4G. Tem polaridade. |
| **16** | Chip nano-SIM com plano de dados | 1 por dispositivo com o módulo 4G | Instalado no módulo 4G. Operadora e franquia a definir. |

*Fonte: proposta de campo de 04/11/2026 preservada nas abas de planejamento da [BOM](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx) [registro das limitações de alimentação](outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md#7-problemas-encontrados) e, para os itens 13 a 16, [lista de materiais da placa](../src/firmware/placa_do_grupo/lista-de-materiais.md).*

### 1.2. Requisitos de Conectividade

O protótipo de bancada conecta-se a uma rede Wi-Fi de 2,4 GHz com acesso à internet. Ele usa MQTT para publicar o estado e os eventos e para receber comandos. A demonstração validada usa o EMQX Cloud com TLS na porta 8883; para desenvolvimento, há um EMQX local na porta 1883, sem TLS e somente com dados fictícios. As credenciais de Wi-Fi e do broker são parâmetros privados do arquivo `include/secrets.h`, que não deve ser distribuído nem registrado no repositório.

| Item | Requisito para a versão de bancada |
|---|---|
| Rede | Wi-Fi 2,4 GHz em modo estação; o ESP32 não oferece ponto de acesso para configuração. |
| Protocolo de aplicação | MQTT 3.1.1; tópicos sob `guaratracking/<device_id>/`. |
| Broker validado | EMQX Cloud, TLS/porta 8883, usuário e senha. O painel se conecta ao broker por WebSocket. |
| Presença do dispositivo | Tópico `online` retido: o ESP32 publica `online` ao conectar e registra `offline` como Last Will. Com keepalive de 30 s, o broker publica `offline` em até 45 s após a perda da conexão. |
| Reconexão | Nova tentativa ao broker a cada 10 s e ao Wi-Fi a cada 30 s. Sem conexão, os eventos ficam na fila do dispositivo e são enviados quando a conexão volta. |
| Alternativa de desenvolvimento | EMQX 5.8.9 local com Docker, porta 1883 para o ESP32 e WebSocket na porta 8083 para o painel, sem TLS e sem autenticação; não usar para dados reais. |
| Interface do usuário | Painel GuaráTracking ou MQTT Explorer, ambos configurados com o mesmo `device_id` do ESP32. |

O contrato de tópicos, os comandos aceitos e as respostas estão descritos na [seção 3.4.3 da documentação](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3). A operação do painel em modo MQTT não substitui autenticação de usuário, serviço de aplicação ou histórico persistente; esses elementos ainda estão previstos.

---

## 2. Guia de Montagem

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4 — O protótipo físico estará montado e integrado.
> * **Refinamento Final:** Sprint 5.

**Prevista para a Sprint 4.** A versão inicial não inclui um guia reproduzível passo a passo, pois a versão de campo (bateria, lacre definitivo, gabinete e alimentação) ainda não foi validada. A figura e a lista de componentes da seção 1.1 descrevem apenas a montagem de bancada atualmente evidenciada. Não use exemplos de fixação, ferramentas ou ligação elétrica de outros projetos para montar o GuaráTracking.


---

## 3. Guia de Instalação

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

**Prevista para a Sprint 4.** Não há procedimento de instalação em equipamento real nesta versão. O protótipo não tem bateria, gabinete homologado, grau de proteção, fixação definitiva ou canal de comunicação de campo validados; portanto, não deve ser instalado em ambiente industrial.

---

## 4. Guia de Configuração

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

**Prevista para a Sprint 4.** Na bancada, a configuração é feita por pessoa técnica antes da gravação do firmware, por meio de parâmetros privados que não podem aparecer neste manual. O ESP32 não cria um ponto de acesso nem possui tela de configuração. A versão para usuário final deverá definir um fluxo seguro de credenciais, permissões e recuperação de falhas antes de ser documentada.

---

## 5. Guia de Operação

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

**Prevista para a Sprint 4.** Os fluxos do dashboard e os comandos MQTT existentes são roteiros de demonstração e teste, não instruções de operação em campo. Eles usam lacre e bateria simulados e não validam autorização de usuário, precisão de localização, histórico persistente ou alertas de produção. Os cenários reproduzíveis e seus limites estão registrados na [seção 3.4.3](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3).

---

## 6. Como Descartar Este Dispositivo

> 📌 **Cronograma de Preenchimento:**
> * **Rascunho / Planejamento:** Sprint 3.
> * **Entrega Oficial e Consolidada:** Sprint 4 — Alinhado com os conteúdos de sustentabilidade e impacto ambiental da tecnologia (Semana 7).
> * **Refinamento Final:** Sprint 5.

Estas orientações iniciais consideram o protótipo alimentado por USB, com os componentes da seção 1.1. A destinação deverá ser revista quando forem incorporados a bateria, o lacre definitivo, o gabinete e o módulo de rede.

### Antes do descarte

1. **Desconecte o cabo USB.** O botão ON/OFF desliga o funcionamento lógico, mas mantém a placa alimentada enquanto o USB estiver conectado.
2. **Priorize o reaproveitamento.** Separe os componentes em bom estado para manutenção, reposição ou uso em outra montagem.
3. **Manuseie sem forçar.** Retire fios pelos conectores e componentes pelo corpo. Evite quebrar o LCD, a antena ou as placas para separar materiais.

### Destino dos componentes

Os itens sem condições de uso devem seguir para coleta de resíduos eletroeletrônicos, conforme a Tabela 4. Não os coloque no lixo comum nem nos coletores de plástico ou metal da coleta seletiva convencional. Antes da entrega, confirme se o ponto escolhido aceita componentes avulsos e cabos.

**Tabela 4 — Orientações iniciais de descarte dos componentes atuais.**

| Grupo de Componentes | Tipo de Material | Instrução de Descarte Consciente |
| :--- | :--- | :--- |
| **ESP32, módulo GNSS com antena e LCD com interface I2C** | Placas e conjuntos eletrônicos | Entregue inteiros a um ponto de coleta que aceite placas e módulos eletrônicos. |
| **Botões, potenciômetro e buzzer** | Componentes com metais e materiais isolantes | Encaminhe com os demais componentes eletrônicos, conforme o aceite do coletor. |
| **Protoboards** | Plástico com contatos metálicos | Encaminhe inteiras para coleta de eletrônicos; os contatos metálicos fazem parte do conjunto. |
| **Cabo USB e jumpers** | Condutores metálicos com revestimento isolante | Entregue em coleta que aceite cabos e fios. Não queime o revestimento para retirar o metal. |

*Fonte: agrupamento dos componentes da seção 1.1 e orientações do [SINIR sobre resíduos eletroeletrônicos](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/eletroeletronicos), consultadas em 19/11/2026.*

### Visor, protoboards e jumpers

A Tabela 5 indica, para o visor e os materiais de montagem, quando cada item deve ser descartado, como descartá-lo e o que pode dar errado se o descarte for feito de forma incorreta. Antes de descartar qualquer um deles, teste-o em outra montagem: um defeito de fiação ou de pino do ESP32 pode parecer defeito do componente.

**Tabela 5 — Vida útil e descarte do visor e dos materiais de montagem.**

| Material | Vida útil estimada (quando descartar) | Método de descarte | Risco do descarte incorreto |
| :--- | :--- | :--- | :--- |
| **LCD 16×2 com módulo I2C** — vidro com cristal líquido, placa de circuito com solda, luz de fundo de LED e moldura plástica | Pode ser reaproveitado por várias montagens, porque fica apagado a maior parte do tempo. Descarte quando o vidro trincar, houver mancha ou vazamento no visor, faltarem caracteres ou a luz de fundo não acender, mesmo com a fiação conferida. | Desligue os quatro fios e guarde o visor inteiro, com o módulo I2C, em uma caixa ou saco que proteja o vidro. Entregue em ponto de coleta de eletroeletrônicos. Não separe o vidro da placa. | **Maior risco deste grupo.** O vidro quebrado corta e expõe o cristal líquido; a solda e os componentes da placa podem conter chumbo e outros metais que contaminam solo e água se forem para o lixo comum ou para aterro. Se o vidro quebrar, recolha os cacos com luvas e não toque no líquido. |
| **Protoboard de 830 furos** — base plástica com tiras de contato metálicas e fita adesiva no fundo | Reutilizável em muitas montagens. Descarte quando os contatos ficarem frouxos (componentes soltos ou mau contato intermitente que some ao trocar de furo), quando o plástico rachar ou quando a fita do fundo descolar e expuser as tiras metálicas. | Retire todos os componentes e fios e entregue a protoboard inteira em coleta de eletroeletrônicos. Não arranque as tiras de metal. | Queimada, a base plástica libera fumaça tóxica; no lixo comum, o metal das tiras não é recuperado. Com a fita descolada, as tiras expostas podem causar curto-circuito se a placa for reaproveitada. |
| **Jumpers macho-macho e macho-fêmea** — fio de cobre com isolamento plástico e pontas metálicas | Reutilizáveis enquanto estiverem íntegros. Descarte quando o isolamento estiver cortado ou ressecado, quando a ponta macho entortar ou oxidar, ou quando a ponta fêmea não segurar mais o pino. | Junte os fios em um maço e entregue em coleta que aceite cabos e fios, junto com o cabo USB. | Queimar o isolamento para retirar o cobre libera fumaça tóxica, que faz mal a quem respira e polui o ar. No lixo comum, o cobre deixa de ser reciclado. Fio com isolamento danificado, se reutilizado, pode causar curto-circuito. |

*Fonte: componentes da seção 1.1, regras de funcionamento do visor descritas na [seção 3.3.6 da documentação](documentacao.md#336-arquitetura-do-protótiposprint-4) e orientações do [SINIR sobre resíduos eletroeletrônicos](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/eletroeletronicos), consultadas em 19/11/2026. A vida útil é uma estimativa a partir do uso na bancada, não uma medição.*


### Bateria prevista

O protótipo atual não utiliza bateria real; o potenciômetro apenas simula seu nível. Quando a bateria for incorporada, encaminhe-a ao canal de coleta indicado para seu tipo e confirme o aceite com o fabricante ou coletor. Não a misture aos demais resíduos. A retirada, o armazenamento e o transporte serão detalhados após a definição do modelo.

Consulte as orientações do [SINIR para pilhas e baterias](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/pilhas-e-baterias/). Na próxima revisão, também será identificado o canal de coleta aplicável à instituição ou ao local de uso.

---

## 7. Troubleshooting

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5 — Atualização com base nos problemas encontrados durante os testes de guerrilha com usuários.

**Prevista para a Sprint 4.** O guia de tratamento de falhas será elaborado com base em testes do dispositivo integrado e em validação com usuários. Nesta versão, não é seguro orientar usuários a alterar credenciais, reiniciar o microcontrolador ou modificar a fiação: essas ações são de bancada e exigem pessoa técnica. Os cenários de conexão, fila, queda de energia e comandos recusados, com seus resultados e limites, estão disponíveis na [seção 3.4.3](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3).

<br><br>
