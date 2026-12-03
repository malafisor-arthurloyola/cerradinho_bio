# MANUAL DE INSTRUÇÕES — GuaráTracking
<br><br>
**Parceiro de Negócio:** CerradinhoBio<br>
**Grupo:** G01<br>
**Instituição:** Inteli - Instituto de Tecnologia e Liderança
<br><br>

O GuaráTracking foi projetado para acompanhar equipamentos enviados à manutenção externa, informar a última localização válida, monitorar o prazo de retorno e identificar a abertura do lacre de fixação.

Este manual apresenta os materiais e recursos para reproduzir o protótipo de bancada com três botões. A alimentação é por USB, e a bateria e o lacre são simulados. O painel web oferece demonstração com dados simulados e comunicação MQTT com o protótipo. A seção 6 traz orientações iniciais de descarte. Esta é a versão inicial do manual: as instruções completas de montagem, instalação, configuração e operação serão incluídas somente depois da validação da montagem de campo; por isso, elas não devem ser inferidas dos exemplos do template.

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
| 26/11/2026 | 0.8 | Grupo G01 | Inclusão do guia de instalação do dashboard e da verificação de telemetria em bancada na seção 3. |
| 30/11/2026 | 0.9 | Grupo G01 | Retirada do potenciômetro da montagem: remoção do item da Tabela 1, renumeração dos itens, nova contagem de 26 jumpers e ajuste das orientações de descarte. |
| 30/11/2026 | 1.0 | Grupo G01 | Troca dos botões AVANÇAR e VOLTAR por chaves push button R13-507 vermelhas, de 2 terminais, já soldadas; o ON/OFF segue com o botão tátil 6 × 6 mm. |
| 30/11/2026 | 2.1 | Grupo G01 | Abertura das seções 2 a 5, com a estrutura das subseções de montagem, instalação, configuração e operação. |
| 02/12/2026 | 2.2 | Grupo G01 | Montagem do anel do lacre (seção 2.4), sinais do lacre e o que fazer numa violação (seção 5.3, Tabela 7) e descarte do anel e do buzzer na Tabela 5 da seção 6. |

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

*Figura 1 — Componentes do protótipo de três botões representados no Wokwi. O módulo GNSS não aparece na captura. O potenciômetro que aparece no simulador foi retirado da montagem física. Fonte: captura do simulador pelo grupo G01, 15/11/2026.*

**Tabela 1 — Componentes da montagem atual, por protótipo.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | ESP32 DevKitC V4 (38 pinos) | 1 unidade | 48 × 28 × 13 mm. |
| **2** | Botões (ON/OFF, AVANÇAR e VOLTAR) | 3 unidades | Um botão por função. ON/OFF: botão tátil 6 × 6 mm. AVANÇAR e VOLTAR: chave botão push button R13-507, 2 terminais, vermelha (2 unidades). |
| **3** | LCD 16×2 com módulo I2C | 1 conjunto | 79,8 ± 0,1 × 36,25 ± 0,1 × 18,2 mm. Quatro fios: VCC, GND, SDA e SCL. Endereço I2C: 0x27. |
| **4** | Módulo GNSS GY-GPS6MV2 (NEO-6M) | 1 unidade | Placa: 35,7 × 26,53 ± 0,05 mm. Altura: 3,6 ± 0,05 mm sem pinos e 11,2 mm com pinos. Quatro fios: VCC, GND, TX e RX. |
| **5** | Antena GNSS cerâmica, provisória | 1 unidade | Comprimento e largura: 25 ± 0,25 × 25 ± 0,25 mm. Altura: 8 mm. Fornecida com o módulo GNSS do item 4. |
| **6** | Buzzer (avisador sonoro) | 1 unidade | Diâmetro: 11,95 ± 0,05 mm. Altura do corpo: 9,50 ± 0,5 mm. Altura com a perna longa: 15,95 mm; com a curta: 14,35 ± 0,05 mm. |
| **7** | Protoboard de 830 furos | 2 unidades | Bases de montagem sem solda. Dimensões: —. |
| **8** | Cabo USB | 1 unidade | Alimentação do protótipo. Para gravar o firmware, use um cabo que também transmita dados. Dimensões: —. |
| **9** | Jumper macho-macho | 18 unidades | Botões (6), buzzer (2), alimentação do ESP32 (3), união dos GND (2) e pontes dos trilhos divididos (5). Dimensões: —. |
| **10** | Jumper macho-fêmea | 8 unidades | LCD (4) e GNSS (4). Dimensões: —. |

*Fonte: medidas informadas pelo grupo; quantidades conferidas no [diagrama de três botões](../src/firmware/prototipo_3botoes/diagram.json) e na [descrição da montagem](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3). Lista consolidada na aba “Protótipo atual” da [BOM, revisada em 18/11/2026](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx).*

O símbolo **—** indica uma medida ainda não registrada. Os **26 jumpers** foram contados no diagrama, excluindo os encaixes dos componentes na protoboard, as conexões virtuais do monitor serial e os três fios do potenciômetro retirado da montagem. Confira a quantidade na bancada antes de reproduzir a montagem; fios adicionais ou ausentes devem ser refletidos nesta lista.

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
| **10** | Node.js e npm | 1 instalação por computador que executa o painel | Prepara e executa o painel web. Consulte as versões compatíveis na [seção 3.2](#32-instalar-e-abrir-o-dashboard). |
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

O protótipo de bancada conecta-se a uma rede Wi-Fi de 2,4 GHz com acesso à internet. Ele usa MQTT para publicar o estado e os eventos e para receber comandos. A demonstração validada usa o EMQX Cloud com TLS na porta 8883; para desenvolvimento, há um EMQX local na porta 1883, sem TLS e somente com dados fictícios. As credenciais de Wi-Fi e do broker são parâmetros privados do arquivo `include/secrets.h`, que não deve ser distribuído nem registrado no repositório.

| Item | Requisito para a versão de bancada |
|---|---|
| Rede | Wi-Fi 2,4 GHz em modo estação; o ESP32 não oferece ponto de acesso para configuração. |
| Protocolo de aplicação | MQTT 3.1.1; tópicos sob `guaratracking/<device_id>/`. |
| Broker validado | EMQX Cloud, TLS/porta 8883, usuário e senha; WebSocket seguro para o painel. |
| Alternativa de desenvolvimento | EMQX 5.8.9 local com Docker, porta 1883, sem TLS e sem autenticação; não usar para dados reais. |
| Interface do usuário | Painel GuaráTracking ou MQTT Explorer, ambos configurados com o mesmo `device_id` do ESP32. |

O contrato de tópicos, os comandos aceitos e as respostas estão descritos na [seção 3.4.3 da documentação](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3). A operação do painel em modo MQTT não substitui autenticação de usuário, serviço de aplicação ou histórico persistente; esses elementos ainda estão previstos.

---

## 2. Guia de Montagem

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4 — O protótipo físico estará montado e integrado.
> * **Refinamento Final:** Sprint 5.

Esta seção descreve a montagem do protótipo na placa do grupo, com os componentes da Tabela 1 da seção 1.1. Cada etapa terá os passos numerados e as figuras correspondentes, com base no esquemático da placa.

### 2.1. Preparação e ferramentas

Ferramentas necessárias e preparo das peças antes da solda.

### 2.2. Solda das peças na placa

Ordem de solda dos componentes e dos conectores na placa. O ON/OFF (SW1) usa o botão tátil de 6 × 6 mm, e AVANÇAR (SW2) e VOLTAR (SW3) usam chaves push button R13-507 vermelhas, de 2 terminais. O conector do potenciômetro (J5) fica vazio e sem solda, reservado para testes, se necessário.

### 2.3. Ligação dos módulos

Ligação do ESP32, do LCD, do módulo GNSS e do buzzer aos conectores da placa. O modelo do módulo GNSS ainda está pendente.

### 2.4. Montagem do anel do lacre

O anel é o lacre do protótipo: um laço de fio que sai do conector J7 da placa, passa pelo ponto do equipamento que deve ficar lacrado e volta ao J7. Enquanto o anel estiver inteiro, o dispositivo considera o lacre fechado. Se o fio for cortado ou se soltar do conector, o dispositivo registra a abertura.

**Material:** um fio isolado com comprimento suficiente para dar a volta no ponto de fixação, com as duas pontas preparadas para o conector J7. Na bancada, o anel é um jumper.

1. Desligue o dispositivo: chave SW4 desligada e cabo USB desconectado.
2. Passe o fio pelo ponto do equipamento a ser lacrado, como a alça ou a trava da tampa. O equipamento não pode abrir sem que o fio seja rompido ou retirado.
3. Ligue uma ponta do fio a cada pino do J7, marcado como LACRE (GPIO27 e GND) no [esquemático da placa](documentacao.md#posição-gnss-e-placa-do-grupo). O anel não tem polaridade.
4. Com o multímetro na escala de continuidade, encoste as pontas nos dois pinos do J7. O multímetro deve apitar, indicando que o anel está fechado.
5. Ligue o dispositivo com o firmware do ambiente `bancada-3botoes-anel` (seção 4.3). Na tela **Lacre** do LCD, confira "INTEGRO". No painel, o cartão **Lacre** deve mostrar "Íntegro".

> ⚠️ Com o dispositivo ligado, abrir o anel sem autorização registra uma violação e aciona o buzzer. Para retirar o anel de forma planejada, peça antes a autorização de retirada pelo painel (seção 5.4). O anel é uma montagem de ensaio em bancada e não substitui um lacre de segurança em campo.

### 2.5. Alimentação e recarga

Ligação das células, da proteção, da chave liga/desliga, do regulador de 5 V e do carregador.

### 2.6. Conferência antes de ligar

Verificações com multímetro antes de alimentar a placa pela primeira vez.

---

## 3. Guia de Instalação

Esta seção descreve a instalação do dispositivo e do painel web. Os limites da instalação estão na seção 3.4.

### 3.1. Instalação do dispositivo e da antena

Posicionamento do dispositivo e da antena GNSS para a recepção do sinal.

### 3.2. Instalar e abrir o dashboard

Tenha uma cópia dos arquivos do projeto e o npm instalado. Use Node.js 22.22.2 ou posterior da série 22, ou Node.js 24.15.0 ou posterior da série 24, para atender às versões exigidas pelas dependências do painel.

Na raiz do projeto, abra um terminal e execute:

```text
cd src/frontend
npm ci
npm run dev
```

Mantenha o terminal aberto e acesse `http://localhost:5173` ou o endereço informado pelo Vite. Para conferir se o painel abriu, selecione **Demonstração**. Esse modo usa dados fictícios e funciona com a ESP32 desligada.

### 3.3. Conectar o dashboard à ESP32 em bancada

Para usar o modo **Dispositivo real**, a ESP32 deve estar ligada e publicando no EMQX Cloud. Em `src/frontend`, copie o arquivo `.env.mqtt.example` para `.env.local` se este ainda não existir. No PowerShell, use `Copy-Item .env.mqtt.example .env.local`. Abra o `.env.local` e ajuste as variáveis conforme o exemplo:

```dotenv
VITE_DATA_SOURCE=mqtt
VITE_MQTT_SOURCE=esp32
VITE_MQTT_URL=wss://broker.exemplo.invalid:8084/mqtt
VITE_MQTT_DEVICE_ID=prototipo-exemplo
VITE_MQTT_USERNAME=usuario-de-teste
VITE_MQTT_PASSWORD=senha-de-teste
```

Substitua a URL fictícia pelo endpoint **WebSocket seguro (WSS)** informado pelo EMQX Cloud para o mesmo broker da placa. Use em `VITE_MQTT_DEVICE_ID` o mesmo identificador configurado no firmware. As variáveis `VITE_*` ficam acessíveis no navegador. Use uma credencial temporária, restrita aos tópicos e às operações do ensaio, e mantenha o `.env.local` fora do controle de versão e das capturas de tela.

Se o Vite estiver rodando, pare-o com `Ctrl+C` e execute `npm run dev` novamente. No painel, selecione **Dispositivo real** e abra **Dispositivos**. Confira se aparece o identificador configurado e se a área **Comunicação** indica conexão com o broker. Aguarde uma nova mensagem `status` da placa e confira se o horário de **Último contato** é atualizado. Se não houver atualização, confira o modo selecionado, o endereço WSS, o identificador e se a ESP32 está online.

### 3.4. Limites da instalação física

O procedimento acima instala o painel para uso em bancada. O protótipo ainda não tem bateria, gabinete homologado, grau de proteção, fixação definitiva ou comunicação de campo validados. Use a montagem apenas em bancada.

---

## 4. Guia de Configuração

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

Esta seção descreve como preparar o protótipo para se conectar à rede e ao broker. A configuração é feita por pessoa técnica antes da gravação do firmware, por meio de parâmetros privados que não podem aparecer neste manual. O ESP32 não cria um ponto de acesso nem possui tela de configuração.

### 4.1. Preparação do computador de gravação

Instalação das ferramentas da Tabela 2 usadas na gravação e conexão do ESP32 pelo cabo USB.

### 4.2. Parâmetros de rede e do broker

Preenchimento dos parâmetros privados do firmware: rede Wi-Fi de 2,4 GHz, endereço e credenciais do broker e identificador do dispositivo.

### 4.3. Gravação do firmware

Compilação e gravação do firmware no ESP32 e conferência da conexão pelo monitor serial.

### 4.4. Identificador do dispositivo no painel

Configuração do painel com o mesmo identificador do dispositivo usado no firmware.

### 4.5. Recarga da bateria

Como recarregar as células pelo carregador e quando fazer a recarga.

---

## 5. Guia de Operação

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5.

Esta seção descreve o uso do protótipo pelo LCD, pelos botões e pelo painel. Os fluxos do painel e os comandos MQTT existentes são roteiros de demonstração e teste, não instruções de operação em campo. Eles usam lacre e bateria simulados e não validam autorização de usuário, precisão de localização, histórico persistente ou alertas de produção. Os cenários reproduzíveis e seus limites estão registrados na [seção 3.4.3](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3).

### 5.1. Ligar e desligar

Uso da chave SW4, que liga e corta a alimentação, e do botão ON/OFF, que liga e desliga o funcionamento lógico ao ser mantido pressionado por 3 segundos.

### 5.2. Telas do LCD

Navegação pelas seis telas com AVANÇAR e VOLTAR e o significado de cada uma: NF da remessa, prazo, última posição, bateria, lacre e conexão.

### 5.3. Alertas

O dispositivo avisa a abertura do lacre no próprio equipamento, pelo LCD e pelo buzzer, e no painel. A Tabela 7 mostra o que aparece em cada situação.

**Tabela 7 — Sinais do lacre no equipamento e no painel.**

| Situação | No equipamento | No painel |
| :--- | :--- | :--- |
| **Violação:** lacre aberto sem autorização ou com a autorização vencida | O LCD mostra "VIOLACAO registrada", e a tela **Lacre** passa a "VIOLADO". O buzzer toca em bipes intermitentes até o lacre ser fechado, por no máximo 30 s. | O cartão **Lacre** mostra "Violado". O alerta de lacre aparece primeiro em **Alertas**, e uma faixa de alerta aparece em **Visão da TAG**. |
| **Retirada autorizada:** lacre aberto dentro da janela de autorização | O LCD mostra "Retirada autorizada". O buzzer não toca. | O evento "Retirada autorizada realizada" aparece, sem alerta. |
| **Lacre fechado de novo** | O LCD mostra "Lacre fechado apos violacao" ou "Lacre fechado reaplicado". O buzzer para. | O cartão **Lacre** volta a "Íntegro". O alerta da violação continua em **Alertas** até ser tratado. |

Sem conexão com o broker, o LCD e o buzzer funcionam da mesma forma. O evento fica guardado na fila do dispositivo e chega ao painel quando a conexão voltar.

**O que fazer numa violação**

1. Confira o equipamento: veja se a abertura foi uma entrega ou retirada esquecida de autorizar ou se houve intervenção indevida no lacre.
2. Avise o analista de PCM responsável pelo ciclo, informando o horário mostrado no painel.
3. Feche o anel de novo, conforme a seção 2.4. O buzzer para, mas a violação continua registrada.
4. No painel, em **Alertas**, o PCM registra o tratamento (**Ciente**, **Em tratamento** e **Resolvido**), com a justificativa.
5. Na próxima abertura planejada, use **Autorizar retirada** antes de abrir o lacre (seção 5.4) e abra-o dentro da janela. No protótipo de bancada, a janela de 3 dias dura 3 s, porque cada dia do ciclo dura 1 s.

### 5.4. Acompanhamento pelo painel

Pelo painel, você consulta o estado do dispositivo e envia os comandos do ciclo de manutenção: abrir o ciclo, registrar as NFs, autorizar a retirada e encerrar o ciclo. Antes de começar, instale o painel e conecte-o à ESP32 conforme a seção 3.2. A ESP32 precisa estar ligada e com a área **Comunicação** indicando "Conectado ao broker".

**Consultar o estado do dispositivo**

1. No menu lateral, no grupo **TAG E DISPOSITIVOS**, abra **Dispositivos**. Em telas estreitas, o menu abre pelo botão ☰ no canto superior esquerdo.
2. Em **Selecionar equipamento / TAG**, confira se aparece o identificador configurado na ESP32.
3. Leia os cartões de estado:
   - **Lacre:** "Íntegro", "Retirada autorizada" ou "Violado".
   - **Bateria:** percentual informado pelo dispositivo e o aviso "Bateria baixa" abaixo de 20%.
   - **Comunicação:** "Conectado ao broker" quando a ESP32 está online. "Conexão perdida (LWT)" indica que a ESP32 caiu sem se despedir do broker. O **Último contato** mostra quando chegou a última mensagem.
   - **Fila local:** quantos eventos aguardam envio na memória da ESP32, de um máximo de 8.
   - **Última posição válida:** a última coordenada recebida e a idade dela. Ela não representa a localização em tempo real.
4. Para ver as ocorrências, abra **Alertas** no mesmo grupo do menu. A violação do lacre aparece primeiro. Também aparece uma faixa de alerta em **Visão da TAG** enquanto houver lacre violado.

**Enviar um comando**

1. Em **Dispositivos**, vá até **Central de comandos**. O mesmo formulário aparece no detalhe do equipamento e em **Ciclos e retornos**, pelo botão **Operar ciclo**.
2. Em **Ação**, escolha o comando.
3. Para **Registrar NF de remessa**, preencha **Número anonimizado da NF** com até 15 caracteres, usando letras, dígitos, `-`, `.` ou `/`. O painel converte as letras para maiúsculas.
4. Para **Autorizar retirada** e **Encerrar ciclo**, marque a caixa "Confirmo …" depois de conferir o identificador do dispositivo.
5. Clique em **Enviar comando ao ESP32**. Enquanto o dispositivo não responde, o botão mostra "Aguardando resposta…" e não aceita outro comando.
6. Acompanhe o registro que aparece abaixo do formulário. A sequência normal é "Criado", "Publicado no broker" e "Executado pelo ESP32". O LCD da placa também mostra uma mensagem curta, como "Ciclo iniciado" ou "Autorizacao ok".

**Ordem dos comandos em um ciclo**

1. **Abrir ciclo** quando o equipamento sair para a manutenção. O dispositivo aceita um ciclo aberto por vez.
2. **Registrar NF de remessa** com o número da nota de saída. A NF aparece no painel com o próximo envio de estado da ESP32, em até 1 min.
3. **Autorizar retirada** antes de abrir o lacre de forma planejada, como na entrega ou no retorno do equipamento. A autorização vale por 3 dias; abrir o lacre sem ela registra violação.
4. **Registrar NF de retorno** quando a nota de retorno for emitida. Ela só pode ser registrada uma vez por ciclo.
5. **Encerrar ciclo** com o lacre fechado e a NF de retorno registrada. O histórico do ciclo é mantido.

**Quando o comando não é executado**

Se o registro mostrar "Recusado pelo ESP32", leia o motivo exibido e corrija a situação antes de repetir:

- `ciclo_ativo`: já existe um ciclo aberto. Encerre-o antes de abrir outro.
- `sem_ciclo_ativo`: não há ciclo aberto. Use **Abrir ciclo** primeiro.
- `nf_invalida`: a NF está vazia, passa de 15 caracteres ou tem símbolos não aceitos. Corrija o número e envie de novo.
- `nf_ja_lancada`: a NF de retorno deste ciclo já foi registrada. Não é preciso repetir.
- `encerramento_recusado`: falta uma condição para encerrar. O LCD mostra o motivo: com "lacre aberto", feche o lacre; com "falta NF retorno", registre a NF de retorno.
- `dispositivo_desligado`: o dispositivo foi desligado pelo botão ON/OFF. Ligue-o segurando o botão por 3 s.

Se o registro mostrar "Sem resposta", nenhuma resposta chegou em 10 s. Não repita o comando de imediato: confira **Comunicação** e **Último contato** e veja se o estado ou os eventos já mostram a mudança, pois a ESP32 pode ter executado o comando sem que a resposta chegasse ao painel. Se a ESP32 estiver desconectada, aguarde a reconexão antes de enviar de novo.

**O que fica salvo**

O tratamento dos alertas (**Ciente**, **Em tratamento** e **Resolvido**, com justificativa) e o histórico de comandos ficam apenas nesta aba do navegador e se perdem ao recarregar a página ou ao clicar em **Limpar sessão local**, na página **Alertas**. O estado do ciclo, as NFs e a autorização ficam salvos na memória da ESP32. A [seção 3.3.6](documentacao.md#336-arquitetura-do-protótipo-sprint-4) descreve as mensagens trocadas em cada comando.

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
| **Botões e buzzer** | Componentes com metais e materiais isolantes | Encaminhe com os demais componentes eletrônicos, conforme o aceite do coletor. |
| **Protoboards** | Plástico com contatos metálicos | Encaminhe inteiras para coleta de eletrônicos; os contatos metálicos fazem parte do conjunto. |
| **Cabo USB e jumpers** | Condutores metálicos com revestimento isolante | Entregue em coleta que aceite cabos e fios. Não queime o revestimento para retirar o metal. |

*Fonte: agrupamento dos componentes da seção 1.1 e orientações do [SINIR sobre resíduos eletroeletrônicos](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/eletroeletronicos), consultadas em 19/11/2026.*

### Visor, lacre, buzzer, protoboards e jumpers

A Tabela 5 indica, para o visor, o anel do lacre, o buzzer e os materiais de montagem, quando cada item deve ser descartado, como descartá-lo e o que pode dar errado se o descarte for feito de forma incorreta. Antes de descartar qualquer um deles, teste-o em outra montagem: um defeito de fiação ou de pino do ESP32 pode parecer defeito do componente.

**Tabela 5 — Vida útil e descarte do visor, do lacre, do buzzer e dos materiais de montagem.**

| Material | Vida útil estimada (quando descartar) | Método de descarte | Risco do descarte incorreto |
| :--- | :--- | :--- | :--- |
| **LCD 16×2 com módulo I2C** — vidro com cristal líquido, placa de circuito com solda, luz de fundo de LED e moldura plástica | Pode ser reaproveitado por várias montagens, porque fica apagado a maior parte do tempo. Descarte quando o vidro trincar, houver mancha ou vazamento no visor, faltarem caracteres ou a luz de fundo não acender, mesmo com a fiação conferida. | Desligue os quatro fios e guarde o visor inteiro, com o módulo I2C, em uma caixa ou saco que proteja o vidro. Entregue em ponto de coleta de eletroeletrônicos. Não separe o vidro da placa. | **Maior risco deste grupo.** O vidro quebrado corta e expõe o cristal líquido; a solda e os componentes da placa podem conter chumbo e outros metais que contaminam solo e água se forem para o lixo comum ou para aterro. Se o vidro quebrar, recolha os cacos com luvas e não toque no líquido. |
| **Anel do lacre** — fio de cobre com isolamento plástico; o resistor R1 e o capacitor C1 do J7 ficam soldados na placa e seguem com ela | Troque o anel depois de cada violação em que ele foi cortado, e sempre que o isolamento estiver danificado ou as pontas não firmarem no J7. Não emende um anel rompido. | Junte o fio aos jumpers e entregue em coleta que aceite cabos e fios. | Um anel emendado ou com mau contato abre e fecha sozinho e gera violações falsas, que tiram a confiança no alerta. Queimar o isolamento para retirar o cobre libera fumaça tóxica. |
| **Buzzer** — carcaça plástica com bobina de cobre, ímã, membrana metálica e terminais soldados | Pode ser reaproveitado por várias montagens. Descarte quando não emitir som com a ligação ao GPIO13 conferida, quando um terminal quebrar ou quando a carcaça rachar e expuser a membrana. | Entregue inteiro, sem desmontar, em ponto de coleta de eletroeletrônicos, junto com os demais componentes. | No lixo comum, o cobre e o ímã não são recuperados, e a solda dos terminais pode conter chumbo, que contamina solo e água. Queimada, a carcaça libera fumaça tóxica. |
| **Protoboard de 830 furos** — base plástica com tiras de contato metálicas e fita adesiva no fundo | Reutilizável em muitas montagens. Descarte quando os contatos ficarem frouxos (componentes soltos ou mau contato intermitente que some ao trocar de furo), quando o plástico rachar ou quando a fita do fundo descolar e expuser as tiras metálicas. | Retire todos os componentes e fios e entregue a protoboard inteira em coleta de eletroeletrônicos. Não arranque as tiras de metal. | Queimada, a base plástica libera fumaça tóxica; no lixo comum, o metal das tiras não é recuperado. Com a fita descolada, as tiras expostas podem causar curto-circuito se a placa for reaproveitada. |
| **Jumpers macho-macho e macho-fêmea** — fio de cobre com isolamento plástico e pontas metálicas | Reutilizáveis enquanto estiverem íntegros. Descarte quando o isolamento estiver cortado ou ressecado, quando a ponta macho entortar ou oxidar, ou quando a ponta fêmea não segurar mais o pino. | Junte os fios em um maço e entregue em coleta que aceite cabos e fios, junto com o cabo USB. | Queimar o isolamento para retirar o cobre libera fumaça tóxica, que faz mal a quem respira e polui o ar. No lixo comum, o cobre deixa de ser reciclado. Fio com isolamento danificado, se reutilizado, pode causar curto-circuito. |

*Fonte: componentes da seção 1.1, regras de funcionamento do visor descritas na [seção 3.3.6 da documentação](documentacao.md#336-arquitetura-do-protótipo-sprint-4) e orientações do [SINIR sobre resíduos eletroeletrônicos](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/eletroeletronicos), consultadas em 19/11/2026. A vida útil é uma estimativa a partir do uso na bancada, não uma medição.*


### Bateria prevista

O protótipo atual não utiliza bateria real. Quando a bateria for incorporada, encaminhe-a ao canal de coleta indicado para seu tipo e confirme o aceite com o fabricante ou coletor. Não a misture aos demais resíduos. A retirada, o armazenamento e o transporte serão detalhados após a definição do modelo.

Consulte as orientações do [SINIR para pilhas e baterias](https://sinir.gov.br/perfis/logistica-reversa/logistica-reversa/pilhas-e-baterias/). Na próxima revisão, também será identificado o canal de coleta aplicável à instituição ou ao local de uso.

---

## 7. Troubleshooting

> 📌 **Cronograma de Preenchimento:**
> * **Entrega Oficial e Consolidada:** Sprint 4.
> * **Refinamento Final:** Sprint 5 — Atualização com base nos problemas encontrados durante os testes de guerrilha com usuários.

**Prevista para a Sprint 4.** O guia de tratamento de falhas será elaborado com base em testes do dispositivo integrado e em validação com usuários. Nesta versão, não é seguro orientar usuários a alterar credenciais, reiniciar o microcontrolador ou modificar a fiação: essas ações são de bancada e exigem pessoa técnica. Os cenários de conexão, fila, queda de energia e comandos recusados, com seus resultados e limites, estão disponíveis na [seção 3.4.3](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3).

<br><br>
