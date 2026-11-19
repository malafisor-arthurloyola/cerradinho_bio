# MANUAL DE INSTRUÇÕES — GuaráTracking
<br><br>
**Parceiro de Negócio:** CerradinhoBio<br>
**Grupo:** G01<br>
**Instituição:** Inteli - Instituto de Tecnologia e Liderança
<br><br>

O GuaráTracking foi projetado para acompanhar equipamentos enviados à manutenção externa, informar a última localização válida, monitorar o prazo de retorno e identificar a abertura do lacre de fixação.

Este manual apresenta os materiais e recursos para reproduzir o protótipo de bancada com três botões. A alimentação é por USB, e a bateria e o lacre são simulados. O painel web oferece demonstração com dados simulados e comunicação MQTT com o protótipo. A seção 6 traz orientações iniciais de descarte. As seções ainda não preenchidas mantêm as orientações e os exemplos do template para as próximas versões.

---

## 📋 Controle do Documento & Histórico de Revisões

| Data | Versão | Autor | Resumo da Atividade / Alterações |
| :---: | :---: | :--- | :--- |
| 18/11/2026 | 0.1 | Grupo G01 | Identificação do projeto e levantamento dos componentes, quantidades e recursos da seção 1.1, com separação entre a montagem atual e os itens previstos. |
| 18/11/2026 | 0.2 | Grupo G01 | Revisão da redação para simplificar as descrições e reduzir repetições na apresentação e na seção 1.1. |
| 18/11/2026 | 0.3 | Grupo G01 | Atualização dos componentes e medidas, separação da antena GNSS e conferência de 29 jumpers no diagrama. Registro das pendências de bancada e atualização dos recursos do painel. |
| 18/11/2026 | 0.4 | Grupo G01 | Confirmação da retirada do resistor do buzzer na Sprint 3 e remoção dessa pendência da lista de componentes. |
| 19/11/2026 | 0.5 | Grupo G01 | Preenchimento inicial da seção 6 com orientações de reaproveitamento, manuseio e descarte dos componentes atuais e nota sobre a bateria prevista. |

---

## 1. Componentes e Recursos

> 📌 **Cronograma de Preenchimento:**
> * **Rascunho / Planejamento:** Sprint 3 — Definição dos componentes, sensores e arquitetura de rede.
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

### 1.1. Componentes Externos

Para reproduzir **um protótipo de bancada**, separe os componentes da Tabela 1 e os recursos de apoio da Tabela 2. A Tabela 3 apresenta os itens previstos para a versão autônoma e as alternativas em avaliação. Esses itens serão definidos antes de sua incorporação à montagem.

A Figura 1 mostra a disposição dos principais componentes no simulador. A Tabela 1 descreve a função e a quantidade de cada componente da montagem física, incluindo o módulo GNSS.

![Diagrama do protótipo com ESP32 sobre duas protoboards, três botões, potenciômetro, buzzer e LCD 16×2 ligado por I2C](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/diagramaWokwi3Botoes.png)

*Figura 1 — Componentes do protótipo de três botões representados no Wokwi. O módulo GNSS não aparece na captura. Fonte: captura do simulador pelo grupo G01, 15/11/2026.*

**Tabela 1 — Componentes da montagem atual, por protótipo.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | ESP32 DevKitC V4 (38 pinos) | 1 unidade | 48 × 28 × 13 mm. |
| **2** | Botão tátil (ON/OFF, AVANÇAR e VOLTAR) | 3 unidades | 6 × 6 mm. Um botão por função. |
| **3** | LCD 16×2 com módulo I2C | 1 conjunto | 79,8 ± 0,1 × 36,25 ± 0,1 × 18,2 mm. Quatro fios: VCC, GND, SDA e SCL. Endereço I2C: 0x27. |
| **4** | Módulo GNSS GY-GPS6MV2 (NEO-6M) | 1 unidade | Placa: 35,7 × 26,53 ± 0,05 mm. Altura: 3,6 ± 0,05 mm sem pinos e 11,2 mm com pinos. Quatro fios: VCC, GND, TX e RX. |
| **5** | Antena GNSS cerâmica, provisória | 1 unidade | Comprimento e largura: 25 ± 0,25 × 25 ± 0,25 mm. Altura: 8 mm. Fornecida com o módulo GNSS do item 4. |
| **6** | Buzzer (avisador sonoro) | 1 unidade | Diâmetro: 11,95 ± 0,05 mm. Altura do corpo: 9,50 ± 0,5 mm. Altura com a perna longa: 15,95 mm; com a curta: 14,35 ± 0,05 mm. |
| **7** | Potenciômetro B10K | 1 unidade | Simula a bateria no GPIO34. Dimensões: —. |
| **8** | Protoboard de 830 furos | 2 unidades | Bases de montagem sem solda. Dimensões: —. |
| **9** | Cabo USB | 1 unidade | Alimentação do protótipo. Para gravar o firmware, use um cabo que também transmita dados. Dimensões: —. |
| **10** | Jumper macho-macho | 21 unidades | Botões (6), potenciômetro (3), buzzer (2), alimentação do ESP32 (3), união dos GND (2) e pontes dos trilhos divididos (5). Dimensões: —. |
| **11** | Jumper macho-fêmea | 8 unidades | LCD (4) e GNSS (4). Dimensões: —. |

*Fonte: medidas informadas pelo grupo; quantidades conferidas no [diagrama de três botões](../src/firmware/prototipo_3botoes/diagram.json) e na [descrição da montagem](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3). Lista consolidada na aba “Protótipo atual” da [BOM, revisada em 18/11/2026](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx).*

O símbolo **—** indica uma medida ainda não registrada. Os **29 jumpers** foram contados no diagrama, excluindo os encaixes dos componentes na protoboard e as conexões virtuais do monitor serial. Confira a quantidade na bancada antes de reproduzir a montagem; fios adicionais ou ausentes devem ser refletidos nesta lista.

O resistor de 100 Ω do buzzer foi retirado na Sprint 3. Na montagem atual, o buzzer está ligado diretamente ao GPIO13, conforme o diagrama.

**Próxima sprint:** esta lista será revisada com a entrada prevista da bateria real, do lacre definitivo e do módulo de rede. A Tabela 3 apresenta os componentes e as alternativas já levantados para essa evolução.

Na montagem atual, comandos MQTT simulam a abertura e o fechamento do lacre. O LCD e o buzzer sinalizam a violação. O LED externo e seu resistor de sinalização foram retirados. O botão ON/OFF desliga o funcionamento lógico, mantendo a placa alimentada pelo USB.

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

Os itens da Tabela 3 ainda dependem de definição ou testes. As quantidades são indicadas por dispositivo, ciclo de manutenção, pacote para o piloto ou linha de comunicação. **As alternativas de ESP32 e GNSS substituem os componentes correspondentes da Tabela 1.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | ESP32 DevKit V1, referência inicial da BOM | 1 unidade por dispositivo | Alternativa à DevKitC. Confira a disposição dos pinos e a compatibilidade antes da troca. |
| **2** | Receptor GNSS Quectel LC76G-PA / LC76GPATA | 1 unidade por dispositivo | Alternativa ao NEO-6M. Modelo, disponibilidade e compatibilidade a confirmar. |
| **3** | Antena GNSS ativa de 28 dB, conector SMA | 1 unidade por dispositivo com o GNSS alternativo | Prevista para o receptor Quectel. Conector e alimentação a confirmar. |
| **4** | Bateria LiPo de 3,7 V e 2000 mAh, com proteção | 1 unidade por dispositivo | Capacidade de referência. Autonomia e circuito de alimentação dependem de testes. |
| **5** | Módulo carregador TP4056 com proteção | 1 unidade por dispositivo | Previsto para carregar a bateria. Compatibilidade do conjunto de carga e alimentação a validar. |
| **6** | Sensor magnético de lacre MC-38, com contato reed e ímã | 1 conjunto por dispositivo | Detecta a abertura do lacre físico. Instalação e fixação a validar. |
| **7** | Gabinete de proteção | 1 unidade por dispositivo | Referência: caixa ABS de 100 × 68 × 50 mm, anunciada como IP65. Dimensões, vedação e condições de uso a validar; avaliar IP67/IP68. |
| **8** | Abraçadeira de nylon de 300 mm | 4 unidades por equipamento e por ciclo | Consumível de fixação. Embalagem comercial: 100 unidades. |
| **9** | Placa de fenolite perfurada de 10 × 10 cm | 1 unidade por dispositivo | Prevista para substituir as protoboards após a definição do circuito. |
| **10** | Módulo SIM7080G LTE-M/NB-IoT | 1 unidade por dispositivo | Opção de comunicação celular. Cobertura, alimentação, antena e consumo a avaliar. |
| **11** | Chip M2M/IoT e ativação | 1 linha por dispositivo com comunicação celular | Depende da escolha do modem e da operadora. |
| **12** | Plano de dados M2M/IoT | 6 mensalidades por linha no piloto previsto | Contratação prevista para seis meses. Franquia e cobertura a definir. |
| **13** | Lacre numerado de 30 cm | 1 pacote de 100 unidades para o piloto | Referência de aquisição da BOM. Consumo por ciclo e integração com o sensor a definir. |
| **14** | Chave liga/desliga | 1 unidade por dispositivo | Prevista para interromper a alimentação. Instalação elétrica a definir. |
| **15** | Fonte de alimentação de 5 V e 2 A | 1 unidade para avaliação na bancada | Alternativa ainda não testada para reduzir os reinícios na partida do Wi-Fi. |
| **16** | Capacitor de 470 a 1000 µF | 1 unidade para avaliação na bancada | Alternativa ainda não testada para estabilizar a alimentação. Valor, tensão nominal e instalação a definir. |

*Fonte: proposta de campo de 04/11/2026 preservada nas abas de planejamento da [BOM](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx) e [registro das limitações de alimentação](outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md#7-problemas-encontrados).*

### 1.2. Requisitos de Conectividade
*Liste as redes, protocolos de comunicação (ex.: Wi-Fi 2.4GHz, MQTT, ESP-NOW, Bluetooth, HTTP/REST), portas e especificações de back-end/broker necessários para o funcionamento contínuo da solução.*

* **Protocolos de Rede:** [ex.: Wi-Fi 802.11 b/g/n (2.4 GHz)]
* **Protocolos de Aplicação:** [ex.: MQTT, HTTP/REST]
* **Especificações do Back-end / Broker:** [ex.: Endereço/Porta do Broker MQTT HiveMQ/Mosquitto para envio e recebimento de dados]

---

## 2. Guia de Montagem

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4 — O protótipo físico estará montado e integrado.
> * **Refinamento Final:** Sprint 5.

Descreva passo a passo como montar fisicamente os dispositivos IoT de sua solução, mencionando os componentes listados na Seção 1. Utilize diagramas, esquemáticos elétricos (Fritzing/Wokwi) e fotografias para ilustrar o processo de montagem. Liste também todas as ferramentas necessárias.

*Figura 2: Exemplo de representação das ferramentas e insumos necessários para a montagem (Excl.).*
![Figura 2 - Ferramentas e Insumos Não Incluídos](templates/M04/images/imagem2.JPG)  
*Fonte: Exemplo, 2026.*

**Tabela de Ferramentas e Insumos Exclusos (Exemplo de Preenchimento):**

| Item | Ferramenta / Insumo | Quantidade Recomendada | Aplicação no Processo de Montagem |
| :---: | :--- | :---: | :--- |
| **1** | Furadeira Elétrica | 1x | Perfuração da superfície para fixação das bases. |
| **2** | Buchas de Fixação | Conforme necessidade | Suporte de fixação em paredes ou pisos rígidos. |
| **3** | Parafusos Phillips | Conforme necessidade | Fixação física do suporte. |
| **4** | Lápis de Marcação | 1x | Demarcação dos pontos de furação na superfície. |
| **5** | Chave de Fenda Plana ($\ominus$) | 1x | Ajuste e aperto de parafusos de fenda simples. |
| **6** | Chave de Fenda Cruzada ($\oplus$ / Phillips) | 1x | Ajuste de parafusos de cabeça cruzada. |
| **7** | Punção / Perfurador Guia | 1x | Marcação inicial de centro antes de furar. |

### Passo a Passo para Montagem Física:
1. **Etapa 1:** Marque o local de fixação utilizando o lápis de marcação.
2. **Etapa 2:** Realize a perfuração na superfície com a furadeira e insira as buchas de fixação.
3. **Etapa 3:** Fixe a base circular alinhando os parafusos e utilizando a chave de fenda adequada ($\oplus$ ou $\ominus$).
4. **Etapa 4:** Faça as conexões elétricas e encaixe os módulos nos divisores de sinal/alimentação.

---

## 3. Guia de Instalação

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

Descreva passo a passo como instalar os dispositivos IoT no espaço físico adequado, conectando-os à rede, de acordo com o que foi levantado com seu parceiro de projeto.

* **Posicionamento e Alcance:** Especifique propriedades, limites e alcance do dispositivo em relação ao espaço destinado (ex.: distância máxima do roteador, altura de fixação).
* **Grau de Proteção e Ambiente:** Especificações de proteção elétrica/invólucro (ex.: grau IP contra água e poeira em ambiente externo).
* **Instalação do Firmware/Software:** Especifique como gravar ou atualizar os softwares no microcontrolador/dispositivo.

---

## 4. Guia de Configuração

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

Descreva passo a passo como configurar os dispositivos IoT utilizando os equipamentos devidos (ex.: smartphone/computador acessando o servidor embarcado ou a página na nuvem). Utilize fotografias, prints de tela e/ou desenhos técnicos para ilustrar o processo de configuração.

1. **Passo 1:** Energizar o dispositivo no local de instalação.
2. **Passo 2:** Conectar-se ao Access Point gerado pelo dispositivo (ex.: via Wi-Fi Manager).
3. **Passo 3:** Inserir credenciais da rede local Wi-Fi e configurações do Broker MQTT (Endereço, Porta, Tópicos).
4. **Passo 4:** Validar o recebimento dos primeiros pacotes no Dashboard/Servidor NUVEM.

---

## 5. Guia de Operação

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

Descreva os fluxos de operação entre interface e dispositivos IoT. Utilize fotografias, prints de tela e/ou desenhos técnicos para ilustrar os processos.

* **Leitura de Sensores:** Indique o funcionamento das telas e como fazer a leitura dos dados coletados pelos sensores em tempo real.
* **Acionamento de Atuadores:** Descreva como disparar ações no ambiente através dos atuadores (ex.: botões no dashboard, regras automáticas).
* **Reconhecimento de Estados do Sistema:** Explique os sinalizadores do sistema (ex.: LEDs de status indicando conexão Wi-Fi, erros ou transmissão de dados).
* **Tratamento de Imprecisões e Erros:** Indique informações relacionadas à imprecisão de leituras/localizações e como o usuário deve contornar tais situações.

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

### Bateria prevista

O protótipo atual não utiliza bateria real; o potenciômetro apenas simula seu nível. Quando a bateria for incorporada, encaminhe-a ao canal de coleta indicado para seu tipo e confirme o aceite com o fabricante ou coletor. Não a misture aos demais resíduos. A retirada, o armazenamento e o transporte serão detalhados após a definição do modelo.

Consulte as orientações do [SINIR para pilhas e baterias](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/pilhas-e-baterias/). Na próxima revisão, também será identificado o canal de coleta aplicável à instituição ou ao local de uso.

---

## 7. Troubleshooting

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5 — Atualização com base nos problemas encontrados durante os testes de guerrilha com usuários.

Liste as situações de falha mais comuns da sua solução (tais como falta de conectividade, falta de bateria, componente inoperante etc.) e indique ações para solução desses problemas.

| # | Problema | Possível Solução |
| :---: | :--- | :--- |
| **1** | Falta de conectividade com a rede Wi-Fi | Verificar se as credenciais cadastradas estão corretas e aproximar o dispositivo do roteador. |
| **2** | Perda de comunicação com o Broker MQTT | Checar o endereço e porta do servidor broker na Seção 4 e reiniciar o microcontrolador. |
| **3** | Sensor apresentando dados zerados ou inconsistentes | Verificar se há jumpers soltos no circuito conforme o Guia de Montagem (Seção 2). |
| **4** | Atuador não responde aos comandos da interface | Confirmar se a alimentação do módulo atuador está ligada e se os tópicos MQTT estão alinhados. |
| **5** | Dispositivo não liga / Ausência de energia | Verificar a integridade dos cabos de alimentação, tomada ou nível de carga da bateria. |

<br><br>