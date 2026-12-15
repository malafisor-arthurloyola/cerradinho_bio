# MANUAL DE INSTRUÇÕES — GuaráTracking
<br><br>
**Parceiro de Negócio:** CerradinhoBio<br>
**Grupo:** G01<br>
**Instituição:** Inteli - Instituto de Tecnologia e Liderança
<br><br>

O GuaráTracking foi projetado para acompanhar equipamentos enviados à manutenção externa, informar a última localização válida, monitorar o prazo de retorno e identificar a abertura do lacre de fixação.

Este manual orienta a montagem, a instalação, a configuração e a operação do protótipo de três botões na placa do grupo (v17). A placa já foi montada (Figura 15) e conferida pino a pino com multímetro, mas os ensaios do protótipo foram feitos na montagem de bancada, sobre protoboards e alimentada pelo cabo USB do computador. O módulo de proteção e o carregador das células ainda não foram testados: até a aprovação deles, alimente o dispositivo somente pelo cabo USB, e use sempre uma fonte de alimentação por vez. A abertura do lacre é detectada por um anel de fio ligado ao conector J7, e o nível da bateria ainda não é lido pela placa. O painel web oferece um modo de demonstração, com dados fictícios, e um modo de comunicação MQTT com o protótipo. A seção 6 traz as orientações de reaproveitamento, retirada, armazenamento, transporte e descarte.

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
| 26/11/2026 | 0.7 | Grupo G01 | Seção 6: inclusão da Tabela 7, com vida útil estimada, método de descarte e riscos do LCD, das protoboards e dos jumpers. O protótipo não usa LEDs externos de sinalização. |
| 26/11/2026 | 0.8 | Grupo G01 | Inclusão do guia de instalação do dashboard e da verificação de telemetria em bancada na seção 3. |
| 30/11/2026 | 0.9 | Grupo G01 | Retirada do potenciômetro da montagem: remoção do item da Tabela 1, renumeração dos itens, nova contagem de 26 jumpers e ajuste das orientações de descarte. |
| 30/11/2026 | 1.0 | Grupo G01 | Troca dos botões AVANÇAR e VOLTAR por chaves push button R13-507 vermelhas, de 2 terminais, já soldadas; o ON/OFF segue com o botão tátil 6 × 6 mm. |
| 26/11/2026 | 2.0 | Grupo G01 | Início da versão 2: lista de componentes da seção 1.1 refeita a partir do projeto da placa do grupo v17, com a situação de teste de cada item e a montagem de bancada validada identificada à parte. Inclusão do filtro do lacre, da alimentação por duas células 18650, da proteção, do regulador de 5 V, do carregador e da chave liga/desliga; suporte das células com acesso ao ponto médio. Retirada desses itens da tabela de previstos, inclusão do GNSS ATGM336H-5N e do módulo 4G opcional como alternativas, conferência da seção 1.2 com o firmware e o painel e delimitação das orientações de descarte da bancada e da placa v17. |
| 30/11/2026 | 2.1 | Grupo G01 | Abertura das seções 2 a 5, com a estrutura das subseções de montagem, instalação, configuração e operação. |
| 03/12/2026 | 2.2 | Grupo G01 | Seção 1.1: condições de teste do módulo de proteção, do regulador e do carregador. Seção 5: remoção da subseção 5.4 repetida e correção da referência à seção 3.3. |
| 03/12/2026 | 2.3 | Grupo G01 | Seção 4.3: perfil experimental da bateria real, diagnóstico de 0 mV e roteiro pendente do CT91. |
| 03/12/2026 | 2.4 | Grupo G01 | Seção 6: inclusão da vida útil, do método de descarte e dos riscos das células 18650, do suporte, dos módulos de energia, da chave, dos conectores, dos componentes passivos, dos fixadores, da placa e da solda. |
| 03/12/2026 | 2.5 | Grupo G01 | Montagem do anel do lacre (seção 2.4), sinais do lacre e o que fazer numa violação (seção 5.3, Tabela 5) e descarte do anel e do buzzer na Tabela 7 da seção 6. |
| 03/12/2026 | 2.6 | Grupo G01 | Seção 2: guia de montagem na placa v17, com ferramentas, solda, ligação dos módulos, alimentação e conferência, esquemático e figuras. Seção 1.1: referência de medidas da R13-507 e do IP2326 e comprimento do cabo USB. Renumeração da figura da seção 3.1. Inclusão, nas seções 2.5 e 2.6, do limite inferior do regulador e do divisor do GPIO34. |
| 03/12/2026 | 2.7 | Grupo G01 | Seção 2: ferramentas e insumos em tabela, com figura; figura do anel do lacre na seção 2.4; leitura da bateria na placa v17; gravação do firmware no primeiro teste; figuras sem o painel lateral do modelo 3D. Renumeração das figuras e das tabelas. |
| 04/12/2026 | 2.8 | Grupo G01 | Consolidação da seção 6 para todos os componentes: vida útil prática, triagem, riscos, armazenamento, transporte, pontos de entrega e responsabilidades das personas. Registro da proteção 2S obrigatória e das condições para operar sem carregador embarcado. |
| 04/12/2026 | 2.9 | Grupo G01 | Seção 4: preparação do computador de gravação, parâmetros de Wi-Fi e broker com valores fictícios, escolha do ambiente, gravação e conferência pelo monitor serial, identificador do dispositivo no painel e alinhamento da recarga à bateria da placa v17. |
| 04/12/2026 | 2.10 | Grupo G01 | Seção 6: comando para apagar a memória flash do ESP32 antes do descarte, para remover a rede Wi-Fi e a credencial do broker gravadas, e orientação para trocar a senha MQTT quando a placa não aceitar mais gravação. |
| 04/12/2026 | 2.11 | Grupo G01 | Seção 4: Figura 16, com o `secrets.h` preenchido com valores fictícios, Figura 17, com o registro real do monitor serial, e Figura 18, com a tela Dispositivos do painel conectada ao ESP32. Ordem das mensagens de conferência corrigida conforme o registro, passo de seleção do dispositivo no painel (4.4) e orientação para o reinício por queda de tensão na USB (4.3). Legenda e referência no texto das tabelas da seção 4 (Tabelas 5 a 7) e renumeração das tabelas seguintes (Tabelas 8 a 10). |
| 04/12/2026 | 2.12 | Grupo G01 | Registro de que o potenciômetro foi removido do projeto na Sprint 4, por não ter mais uso, e de que a v18 da placa não tem o J5 e traz o divisor da bateria. |
| 04/12/2026 | 2.13 | Grupo G01 | Revisão das seções 1 a 7 para a entrega da versão 2. Seção 1.1: figura dos componentes do kit numerada como a Tabela 1; módulo GNSS ATGM336H-5N na Tabela 1 e na seção 2.3, no lugar do modelo pendente; montagem validada com o NEO-6M nos ensaios da seção 3.4.3 e troca pelo ATGM336H-5N; antena Wi-Fi do ESP32 no item 2; medidas dos jumpers, dos espaçadores, do cabo USB e dos resistores do divisor, com a origem de cada uma; lacre pelo anel de fio. Seção 2: ligação da antena Wi-Fi (2.6) e foto da placa v17 montada, com as diferenças em relação ao guia. Seção 3.1: firmware gravado antes da instalação, sinal da rede Wi-Fi no local e alimentação pelo USB até a aprovação do BMS. Seção 4.3: perfil de ensaio da bateria reescrito como instrução, na ordem segura, somente com o BMS aprovado. Seção 5: ligar e desligar, com o que o dispositivo deixa de fazer desligado pelo botão (5.1); telas do LCD, com fotos e tabela (5.2); mensagens do LCD, foto do LCD na violação e alerta do painel (5.3); registros da Central de comandos (5.4); nova seção 5.5, sobre posição sem sinal do GNSS, bateria sem leitura, tempo acelerado e perda de conexão. Seção 6: citação da Tabela 9 no texto. Seção 7: prevista para a próxima versão do manual. Introdução atualizada, retirada dos blocos de cronograma do modelo e renumeração das figuras e das tabelas. |
| 04/12/2026 | 2.14 | Grupo G01 | Seção 6: destaque dos materiais tóxicos e de risco ambiental imediato; cobertura das placas v17 e v18, incluindo R2, R3, C3 e J12; distinção entre capacitores cerâmicos e o C2 eletrolítico opcional; inclusão da PNRS, da Resolução CONAMA 401/2008 e de fontes sobre os riscos das células de íon-lítio. |
| 08/12/2026 | 3.0 | Pablo Marchina | Seção 7 organizada por tipo de falha e indicação das capturas do gabinete e do painel nas seções 3 e 5. |
| 09/12/2026 | 3.1 | Pablo Marchina | Criação do broker no EMQX Cloud, ordem da gravação do firmware no primeiro teste e navegação do painel atualizada nas seções 3 a 5, com a operação escrita para quem usa o dispositivo. |
| 10/12/2026 | 3.2 | Pablo Marchina | Seção 7 preenchida com as falhas observadas nos testes, separadas em comunicação, posição e alimentação, cada uma com a ação de recuperação e a forma de conferir o resultado. |

---

## 1. Componentes e Recursos

### 1.1. Componentes Externos

Para reproduzir **um protótipo**, separe os componentes da Tabela 1 e os recursos de apoio da Tabela 2. A Tabela 3 apresenta as alternativas em avaliação para a versão de campo. Esses itens serão definidos antes de sua incorporação à montagem.

A Tabela 1 lista os componentes do projeto da **placa do grupo v17**, uma placa de circuito de uma face projetada no KiCad, que substitui as duas protoboards e os jumpers da montagem de bancada. A placa mantém as mesmas ligações do circuito de três botões e acrescenta o conector do lacre e o caminho de alimentação por bateria. A coluna de observações indica a situação de cada item:

- **Conferido:** a placa v17 foi usinada, soldada e conferida pino a pino com multímetro; as células e a saída do regulador foram medidas no laboratório.
- **Ainda não testado:** o protótipo completo ainda não foi ensaiado na placa; o módulo de proteção, o carregador e a ligação do módulo GNSS ainda não foram testados nela. Confira cada ligação com multímetro antes de alimentar a placa.

**Montagem validada (bancada).** Os ensaios da [seção 3.4.3 da documentação](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3) foram feitos com o ESP32, o LCD e o buzzer da Tabela 1, o módulo GNSS NEO-6M (GY-GPS6MV2) com a antena, alimentado em 5 V, e três botões táteis de 6 × 6 mm, sobre duas protoboards de 830 furos, com 26 jumpers (18 macho-macho e 8 macho-fêmea) e alimentação pelo cabo USB do computador. Depois, o NEO-6M deixou de enviar dados e foi substituído pelo ATGM336H-5N, item 7 da Tabela 1, ensaiado na bancada no CT92 e no CT93 da [seção 3.4.4 da documentação](documentacao.md#344-protótipo-físico-do-projeto-online-sprint-4). Os itens 1, 3, 5, 10 a 20 e 22 da Tabela 1 pertencem somente à placa v17.

A Figura 1 mostra os componentes de um protótipo, com a mesma numeração da Tabela 1.

![Vinte e dois componentes numerados como na Tabela 1: placa v17, ESP32 com antena Wi-Fi, barras fêmea, botões, LCD, módulo GNSS, antena, buzzer, resistor, capacitor, barra de pinos, jumpers, células 18650, suporte, BMS, chave, regulador, carregador, parafusos com espaçadores, cabo USB e resistores do divisor](../assets/manual-de-instrucoes/1-componentes/kit-componentes.svg)

*Figura 1 — Componentes de um protótipo, numerados como na Tabela 1. O desenho das peças é simplificado. Fonte: ilustração do grupo G01.*

**Tabela 1 — Componentes por protótipo no projeto da placa do grupo v17.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | Placa do grupo v17, de fenolite com cobre em uma face | 1 unidade | 96,1 × 74,1 mm. Quatro furos de fixação de 3,2 mm nos cantos. Peças por cima e solda pelo lado do cobre. Usinada, soldada e conferida pino a pino com multímetro. |
| **2** | ESP32 DevKitC V4 (38 pinos), versão com módulo ESP32-WROOM-32U, e antena Wi-Fi de 2,4 GHz | 1 conjunto | 48 × 28 × 13 mm. Encaixado com o conector USB voltado para a borda de cima da placa. O módulo ESP32-WROOM-32U não tem antena impressa: a antena Wi-Fi, com conector SMA, liga-se ao conector u.FL do módulo por um cabo adaptador u.FL–SMA. Sem a antena, o ESP32 pode não alcançar a rede. Referência comercial: antena de 3 dBi com 108 mm de comprimento e cabo adaptador de 14 a 15 cm. Confira a antena recebida. |
| **3** | Barra de pinos fêmea de 19 vias, passo de 2,54 mm | 2 unidades | J1 e J2. Recebem o ESP32, que pode ser retirado sem dessoldar. 25,40 mm entre as duas barras. |
| **4** | Botão tátil (ON/OFF) | 1 unidade | SW1. 6 × 6 mm, 4 terminais. |
| **5** | Chave botão push button R13-507, vermelha (AVANÇAR e VOLTAR) | 2 unidades | SW2 e SW3. 2 terminais. Já soldadas na placa. Referência comercial: botão de 13 mm de diâmetro, borda de 19 mm, corpo rosqueado de 15,65 mm e altura de 19,6 mm, sem os terminais (cerca de 25 mm com eles). Distância de 8,5 mm entre os terminais. |
| **6** | LCD 16×2 com módulo I2C | 1 conjunto | 79,8 ± 0,1 × 36,25 ± 0,1 × 18,2 mm. Ligado ao J3 por quatro fios: GND, VCC, SDA e SCL. Endereço I2C: 0x27. |
| **7** | Módulo GNSS ATGM336H-5N (GPS e BeiDou) | 1 unidade | Liga ao J4 por três fios: VCC (3,3 V), TX e GND; o pino RX do módulo fica sem ligação. Comunicação serial a 9.600 bit/s. Ligação ainda não testada na placa. Referência comercial: o módulo ATGM336H-5N mede 10,1 × 9,7 mm; a plaquinha que o carrega muda conforme o fornecedor, por exemplo 16,2 × 13,8 × 5,3 mm sem os pinos. Confira a plaquinha recebida. |
| **8** | Antena GNSS cerâmica com conector u.FL, provisória | 1 unidade | Comprimento e largura: 25 ± 0,25 × 25 ± 0,25 mm. Altura: 8 mm. |
| **9** | Buzzer (avisador sonoro) | 1 unidade | Diâmetro: 11,95 ± 0,05 mm. Altura do corpo: 9,50 ± 0,5 mm. Altura com a perna longa: 15,95 mm; com a curta: 14,35 ± 0,05 mm. Ligado ao J6, sem resistor. |
| **10** | Resistor de 1 kΩ | 1 unidade | R1. Filtro da entrada do lacre, em série com o GPIO27. Corpo de 6,3 × 2,5 mm, terminais a 10,16 mm. |
| **11** | Capacitor cerâmico de 100 nF | 1 unidade | C1. Filtro da entrada do lacre, entre o GPIO27 e o GND. Disco de 5,0 mm, terminais a 5,00 mm. |
| **12** | Barra de pinos macho, passo de 2,54 mm | 18 pinos | J3 (4), J4 (4), J6 (2), J7 (2), J8 (2), J9 (2) e J10 (2). Pontos de ligação dos módulos e da alimentação. Cortados de uma barra de 1 × 40. O J5, do potenciômetro, fica vazio e sem solda. |
| **13** | Jumper fêmea-fêmea | 17 unidades | LCD (4), GNSS (3), buzzer (2), lacre (2), bateria protegida ao J8 (2), J9 ao regulador (2) e regulador ao J10 (2). Recomendam-se jumpers de 20 cm, que alcançam os módulos com folga; se um módulo ficar mais longe da placa, use um jumper mais longo. |
| **14** | Célula de íon-lítio 18650 Samsung 22P | 2 unidades | Ligadas em série: 7,4 V nominais, 7,8 V medidos no laboratório, sem carga; faixa de trabalho de 8,4 V até o limite inferior que o ensaio deve definir entre 6,5 V e 7,0 V. Use duas células com o mesmo estado de conservação e de carga inicial. Formato 18650: 18 mm de diâmetro e 65 mm de comprimento. |
| **15** | Suporte para duas células 18650 em série, com acesso ao ponto médio | 1 unidade | Precisa de três pontos de ligação para o item 16: B− (negativo da primeira célula), BM (ponto entre as duas células) e B+ (positivo da segunda). O suporte medido pelo grupo, de 75,9 ± 0,25 × 40,75 ± 0,25 × 20,60 ± 0,1 mm, tem só dois fios de saída: para usá-lo, é preciso acrescentar um fio no contato entre as células; outra opção é um suporte com saída do ponto médio. **A ligação ao módulo de proteção ainda precisa ser validada.** |
| **16** | Módulo de proteção BMS 2S de 20 A | 1 unidade | Já comprado, mas ainda precisa ser identificado e testado **antes de alimentar a placa pelo J8**. Deve monitorar cada célula e ter proteção documentada contra sobretensão, subtensão, sobrecorrente e curto-circuito; a marcação "20 A" sozinha não comprova essas funções. Confirme também se ele faz o balanceamento das células. Ligado ao suporte por B+, BM e B−; a saída P+ e P− vai ao J8. Referência comercial: 45 × 15 × 3,4 mm na versão padrão e 48 × 20 × 3,4 mm na versão com balanceamento. |
| **17** | Chave liga/desliga de balancim KCD11-101 | 1 unidade | SW4. Interrompe a alimentação da bateria entre J8 e J9. Dois terminais a 5,6 mm. Referência comercial: frente de 15 × 10 mm, altura de 18 mm com os terminais e recorte de 13,5 × 8,5 mm para encaixe em painel. |
| **18** | Módulo regulador LM2596 (HW-411) | 1 unidade | Reduz a tensão das células para 5,0 V. Entrada pelo J9 e saída pelo J10. **Ajuste a saída para 5,0 V com multímetro antes de ligar ao J10.** A tensão com as células foi medida no laboratório, mas o uso depende do ensaio de carga e temperatura; o limite inferior efetivo deve ser definido entre 6,5 V e 7,0 V, pois 6,0 V não garante margem para manter 5,0 V sob carga. Referência comercial: cerca de 43,6 × 21 × 14 mm; anúncios do HW-411 indicam até 45 × 23 × 14 mm. |
| **19** | Módulo carregador IP2326 (2S/3S, com elevador de tensão), configurado para 2S | 1 unidade | Ainda não testado. Antes de usar, confirme no módulo a seleção de 2S, a tensão final, a corrente de carga, o NTC e o circuito de balanceamento. Sem ele, retire as células do protótipo e use somente um carregador externo documentado para duas células em série. Carrega as duas células por USB-C. Ligado no mesmo ponto da saída da proteção (P+ e P−). Não substitui o módulo de proteção. Referência do anúncio indicado na lista de materiais: cerca de 31 × 18 × 8 mm. Outros modelos com esse circuito chegam a 50 × 30 mm. Confira o módulo recebido. |
| **20** | Parafuso M3 com espaçador de nylon | 4 conjuntos | Fixam a placa pelos furos de 3,2 mm dos cantos e afastam as soldas da superfície. Rosca M3 (3 mm de diâmetro). Recomenda-se espaçador de 10 mm de altura. |
| **21** | Cabo USB com conector micro-USB | 1 unidade | Na montagem de bancada, alimenta o protótipo e grava o firmware. Na placa v17, é usado para gravar o firmware e consultar o monitor serial; enquanto estiver conectado, é a única fonte do ESP32, com a SW4 desligada e o J10 desconectado. No uso normal, sem o cabo, a alimentação vem das células. Use um cabo que também transmita dados, de até 1 m: cabos mais longos aumentam a queda de tensão e podem reiniciar o ESP32 quando o Wi-Fi liga. |
| **22** | Resistores de 100 kΩ e 33 kΩ, tolerância de 1%, para o divisor do GPIO34 | 1 unidade de cada | Corpo de 6,3 × 2,5 mm, como o R1. Reduzem 8,4 V a aproximadamente 2,08 V no GPIO34. O topo do divisor deve ficar depois da SW4 e antes do LM2596, ou ser comutado, para não drenar o pack nem aplicar tensão ao GPIO34 com a placa desligada. O ensaio também compara o circuito sem capacitor e com aproximadamente 100 nF entre GPIO34 e GND. |

*Fonte: [projeto da placa no KiCad](../src/firmware/placa_do_grupo/README.md) e [lista de materiais da placa](../src/firmware/placa_do_grupo/lista-de-materiais.md); medidas do ESP32, dos botões táteis, do LCD, da antena, do buzzer e do suporte das células informadas pelo grupo; medidas do resistor, do capacitor e dos conectores conforme o padrão das peças usadas no projeto da placa. As medidas indicadas como referência comercial vêm de fabricantes e lojas, consultados em 29/11/2026, e não foram conferidas na bancada: [LM2596](https://protosupplies.com/product/lm2596s-adjustable-dc-dc-step-down-module/), [BMS 2S de 20 A](https://www.newegg.com/p/2S7-090G-01D93), [KCD11](https://envistiamall.com/products/mini-rocker-switch-2-pin-on-off-spst-125vac-6a-250vac-3a-black-117s) e [IP2326 de 50 × 30 mm](https://laskakit.cz/en/la123029). Em 04/12/2026, foram consultadas as medidas do [módulo ATGM336H-5N](https://www.lcsc.com/product-detail/C90769.html), de uma [plaquinha com o ATGM336H](https://www.tinytronics.nl/en/communication-and-signals/wireless/gps/modules/atgm336h-gps-module) e de duas ofertas da antena Wi-Fi de 3 dBi com cabo u.FL–SMA ([DIYmall](https://www.newegg.com/diymall-4332953838-wifi/p/2VT-04F7-00048) e [Otronic](https://otronic.nl/en/go/product/140568079)). O comprimento de 20 cm dos jumpers (item 13), a altura de 10 mm do espaçador (item 20) e o comprimento de até 1 m do cabo USB (item 21) são recomendações do grupo para a montagem, e não medidas das peças usadas. Em 03/12/2026, foram consultados o [desenho com as cotas da R13-507](https://kunkune.co.uk/shop/kunkune-accessories/reset-switch-16mm-momentary-push-button-r13-507/), a [altura total da R13-507](https://sharvielectronics.com/product/r13-507-16mm-2-pin-momentary-round-push-button-red) e o [anúncio do IP2326 indicado na lista de materiais](https://www.mercadolivre.com.br/modulo-carga-bateria-de-litio-ip2326-2s-3s-com-boost-tipo-c/up/MLBU4192937589?pdp_filters=item_id%3AMLB4841165009).*

Os 17 jumpers correspondem às ligações feitas fora da placa, uma por pino usado dos conectores J3, J4 e J6 a J10; o pino 2 do J4 fica sem ligação. As ligações entre o suporte das células, a proteção e o carregador são feitas diretamente nos módulos, incluindo o fio do ponto médio (BM), e dependem dos terminais de cada um; confira-as no manual do módulo recebido. Confira a pinagem e a polaridade com o multímetro antes de ligar o J8. Não ligue as células diretamente à placa, não una P+ e P− para testar e não ligue USB ou fonte de bancada diretamente às células. As condições completas estão na [lista de materiais da placa](../src/firmware/placa_do_grupo/lista-de-materiais.md), na [avaliação da proteção da bateria](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-protecao-bateria.md) e na [avaliação do carregador e do regulador](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-carregador-regulador.md).

**Use uma fonte de alimentação por vez.** A placa v17 não tem diodo para separar o USB da saída do regulador. Para gravar o firmware ou usar o monitor serial, desligue a SW4, desconecte do J10 os fios do regulador e só então conecte o cabo USB, que passa a ser a única fonte do ESP32. Ao terminar, retire o cabo USB, religue os fios ao J10, conferindo a polaridade, e só então ligue a SW4.

O lacre é um anel de fio ligado ao conector J7, lido pelo firmware do ambiente `bancada-3botoes-anel` (seção 2.4). No ambiente `bancada-3botoes`, sem o anel, a abertura e o fechamento do lacre são simulados por comandos MQTT. O LCD e o buzzer sinalizam a violação; os LEDs externos de sinalização não fazem parte do protótipo. O botão ON/OFF desliga o funcionamento lógico; para cortar a alimentação, desconecte o USB na montagem de bancada ou use a chave SW4 na placa v17.

**Tabela 2 — Equipamentos, programas e serviços de apoio.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | Computador com porta USB e navegador | 1 equipamento compartilhado | Alimenta e grava o ESP32, permite consultar mensagens e executa o painel web. |
| **2** | Acesso a rede Wi-Fi de 2,4 GHz com internet | 1 acesso compartilhado | Conecta o ESP32 ao servidor de mensagens em nuvem. Use um roteador ou ponto de acesso de celular. |
| **3** | Broker MQTT EMQX (servidor de mensagens) | 1 serviço compartilhado | Recebe e distribui mensagens. Use EMQX Cloud Serverless, testado com o protótipo, ou EMQX 5.8.9 local com Docker e Docker Compose, em um computador da mesma rede. |
| **4** | VS Code com extensão PlatformIO IDE | 1 instalação por computador de gravação | Prepara e grava o programa do ESP32. Também é possível usar o PlatformIO pela linha de comando. |
| **5** | Firmware GuaráTracking e bibliotecas | 1 programa gravado por ESP32 | Use o ambiente `bancada-3botoes-anel`, com o anel do lacre, ou `bancada-3botoes`, sem ele (seção 4.3). O PlatformIO instala o framework Arduino e as bibliotecas TinyGPSPlus, LiquidCrystal_I2C e PubSubClient. |
| **6** | Driver USB compatível com o ESP32 | 1 instalação, se necessária | Se o computador não reconhecer a porta serial, instale o driver do conversor USB da placa, como CP210x ou CH340. |
| **7** | Git | 1 instalação por computador de preparação | Obtém os arquivos do projeto. Opcional ao receber um pacote completo dos arquivos. |
| **8** | MQTT Explorer | 1 instalação por computador de diagnóstico, opcional | Consulta mensagens no broker e envia comandos de teste ao dispositivo. |
| **9** | Wokwi | 1 ambiente de simulação, opcional | Permite inspecionar e simular o circuito. A simulação local inclui o GNSS customizado. |
| **10** | Node.js e npm | 1 instalação por computador que executa o painel | Prepara e executa o painel web. Consulte as versões compatíveis na [seção 3.2](#32-instalar-e-abrir-o-dashboard). |
| **11** | Painel web GuaráTracking | 1 instância | Oferece modo de demonstração e modo MQTT para trocar mensagens e comandos com o protótipo. Mostra o estado, a última posição válida e os alertas enviados pelo dispositivo. |

*Fonte: [configuração de compilação do firmware](../platformio.ini), [guia de comunicação MQTT](outros/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/orientacao-grupo-mqtt.md), [broker local](../docker/emqx/README.md) e [guia do painel de demonstração](../src/frontend/README.md).*

**Tabela 3 — Componentes previstos e alternativas em avaliação.**

Os itens da Tabela 3 ainda dependem de definição ou testes. A bateria, o carregador, a chave liga/desliga e a placa de circuito, antes previstos nesta tabela, passaram para a Tabela 1. As quantidades são indicadas por dispositivo, ciclo de manutenção, pacote para o piloto ou linha de comunicação. **As alternativas de ESP32 e GNSS substituem os componentes correspondentes da Tabela 1.**

| Item | Componente / Descrição | Quantidade | Observações / Especificações |
| :---: | :--- | :---: | :--- |
| **1** | ESP32 DevKit V1, referência inicial da BOM | 1 unidade por dispositivo | Alternativa à DevKitC. Confira a disposição dos pinos e a compatibilidade antes da troca. |
| **2** | Receptor GNSS Quectel LC76G-PA / LC76GPATA | 1 unidade por dispositivo | Alternativa ao ATGM336H-5N. Modelo, disponibilidade e compatibilidade a confirmar. |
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
| **13** | Módulo 4G A7670SA em placa, com antena | 1 unidade por dispositivo | Opção de comunicação celular reservada na placa: liga ao conector J11 (7 pinos), com entrada de 5 V e comunicação serial de 3,3 V. O firmware ainda não usa o módulo, e os picos de corrente de cerca de 2 A precisam ser medidos. Não alimente o módulo pelo regulador do item 18 da Tabela 1 antes da aprovação nesse ensaio. |
| **14** | Capacitor eletrolítico de 1000 µF e 16 V | 1 unidade por dispositivo com o módulo 4G | C2 da placa. Estabiliza a alimentação do módulo 4G. Tem polaridade. |
| **15** | Chip nano-SIM com plano de dados | 1 por dispositivo com o módulo 4G | Instalado no módulo 4G. Operadora e franquia a definir. |

*Fonte: proposta de campo de 04/11/2026 preservada nas abas de planejamento da [BOM](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx) [registro das limitações de alimentação](outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md#7-problemas-encontrados) e, para os itens 13 a 15, [lista de materiais da placa](../src/firmware/placa_do_grupo/lista-de-materiais.md).*

### 1.2. Requisitos de Conectividade

O protótipo de bancada conecta-se a uma rede Wi-Fi de 2,4 GHz com acesso à internet. Ele usa MQTT para publicar o estado e os eventos e para receber comandos. A demonstração validada usa o EMQX Cloud com TLS na porta 8883; para desenvolvimento, há um EMQX local na porta 1883, sem TLS e somente com dados fictícios. As credenciais de Wi-Fi e do broker são parâmetros privados do arquivo `include/secrets.h`, que não deve ser distribuído nem registrado no repositório.

| Item | Requisito para a versão de bancada |
|---|---|
| Rede | Wi-Fi 2,4 GHz em modo estação; o ESP32 não oferece ponto de acesso para configuração. |
| Protocolo de aplicação | MQTT 3.1.1; tópicos sob `guaratracking/<device_id>/`. |
| Broker validado | EMQX Cloud, TLS/porta 8883, usuário e senha. O painel se conecta ao EMQX Cloud por WebSocket seguro (WSS). |
| Presença do dispositivo | Tópico `online` retido: o ESP32 publica `online` ao conectar e registra `offline` como Last Will. Com keepalive de 30 s, a referência é de até 45 s (1,5 vez o keepalive) para o broker publicar `offline` após a perda da conexão; o tempo real será confirmado no ensaio da placa. |
| Reconexão | Nova tentativa ao broker a cada 10 s e ao Wi-Fi a cada 30 s. Sem conexão, os eventos ficam na fila do dispositivo e são enviados quando a conexão volta. |
| Alternativa de desenvolvimento | EMQX 5.8.9 local com Docker, porta 1883 para o ESP32 e WebSocket sem TLS (WS) na porta 8083 para o painel, sem TLS e sem autenticação; não usar para dados reais. |
| Interface do usuário | Painel GuaráTracking ou MQTT Explorer, ambos configurados com o mesmo `device_id` do ESP32. |

O contrato de tópicos, os comandos aceitos e as respostas estão descritos na [seção 3.4.3 da documentação](documentacao.md#343-protótipo-do-projeto-com-mqtt-e-i2c-sprint-3). A operação do painel em modo MQTT não substitui autenticação de usuário, serviço de aplicação ou histórico persistente; esses elementos ainda estão previstos.

---

## 2. Guia de Montagem

Esta seção descreve a montagem do protótipo na placa do grupo v17, com os componentes da Tabela 1 da seção 1.1. A Figura 2 mostra o esquemático da placa, que serve de referência para todas as ligações. Pinos com o mesmo nome de rede estão ligados entre si, e o X marca pino sem ligação.

> ⚠️ **Não alimente a placa pelo J8 antes de identificar e testar o módulo de proteção (BMS).** Até lá, faça os testes somente com o cabo USB, com a chave SW4 desligada e o J10 desconectado, como descrito na seção 2.6.

![Esquemático da placa do grupo v17, com o ESP32, os conectores dos módulos, os botões e a cadeia de alimentação](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/esquematicoPlacaV17.svg)

*Figura 2 — Esquemático da placa do grupo v17. Fonte: elaboração do grupo a partir do projeto da placa no KiCad.*

### 2.1. Preparação e ferramentas

Separe os componentes da Tabela 1 e as ferramentas e os insumos da Tabela 4, que não acompanham o kit. A Figura 3 mostra esses itens. Faça a solda em local ventilado.

**Tabela 4 — Ferramentas e insumos para a montagem, não incluídos no kit.**

| Item | Ferramenta / Insumo | Quantidade Recomendada | Aplicação no Processo de Montagem |
| :---: | :--- | :---: | :--- |
| **1** | Ferro de solda para eletrônica, com suporte e esponja | 1 unidade | Solda das peças e das barras de pinos na placa. |
| **2** | Estanho para eletrônica, em fio fino | Conforme necessidade | Material das soldas. |
| **3** | Alicate de corte | 1 unidade | Separação das barras de pinos e corte das sobras dos terminais. |
| **4** | Multímetro com teste de continuidade e medição de tensão contínua | 1 unidade | Conferência de curtos e ligações, medição das células e ajuste do regulador em 5,0 V. |
| **5** | Chave adequada aos parafusos M3 | 1 unidade | Fixação da placa pelos quatro furos dos cantos. |
| **6** | Chave de fenda pequena | 1 unidade | Ajuste do parafuso do regulador LM2596. |
| **7** | Óculos de proteção | 1 por pessoa | Proteção dos olhos durante a solda e o corte dos terminais. |

![Ferramentas numeradas de 1 a 7: ferro de solda com suporte, estanho, alicate de corte, multímetro, chave para os parafusos M3, chave de fenda pequena e óculos de proteção](../assets/manual-de-instrucoes/montagem-placa-v17/ferramentas-montagem.svg)

*Figura 3 — Ferramentas e insumos da Tabela 4, com a mesma numeração. Fonte: ilustração do grupo G01.*

Antes de soldar:

1. Corte duas barras fêmea de 19 pinos, para J1 e J2.
2. Corte a barra macho em dois trechos de 4 pinos (J3 e J4) e cinco trechos de 2 pinos (J6 a J10).
3. Compare a placa com a Figura 4 e localize cada conector. O pino 1 é o marcado com um quadrado.

![Placa v17 com os conectores J1 a J10, os três botões e a chave SW4 identificados](../assets/manual-de-instrucoes/montagem-placa-v17/passo-01-conheca-a-placa.png)

*Figura 4 — Posição dos conectores, dos botões e da chave SW4 na placa. O desenho dos botões é simplificado. Fonte: modelo 3D da placa do grupo G01.*

### 2.2. Solda das peças na placa

As peças ficam do lado sem cobre e são soldadas pelo lado do cobre. Se a placa já estiver soldada, vá direto à conferência no fim desta seção. Solde das peças mais baixas para as mais altas:

1. Resistor R1 (1 kΩ) e capacitor C1 (100 nF), do filtro do lacre. Nenhum dos dois tem polaridade.
2. Botão tátil de 6 × 6 mm no SW1 (ON/OFF).
3. Barras de pinos macho nos conectores J3, J4 e J6 a J10.
4. Barras fêmea J1 e J2. Encaixe o ESP32 nelas para manter o alinhamento, solde os pinos das pontas, retire o ESP32 e solde os demais.
5. Chaves push button R13-507 vermelhas no SW2 (AVANÇAR) e no SW3 (VOLTAR). Em cada uma, um terminal vai ao pino 1 e o outro ao pino 2 (GND). Cada pino tem dois furos ligados entre si, e qualquer um dos dois serve.
6. Chave de balancim KCD11-101 no SW4.

Deixe vazios e sem solda o J5, do potenciômetro removido do projeto na Sprint 4 (a v18 da placa nem o tem), e o J11 e o C2, reservados ao módulo 4G opcional. A Figura 5 mostra esses espaços na v17; o modelo 3D atual do repositório é o da v18, adiantamento da Sprint 5; a arquitetura da Sprint 4 segue a v17.

![Posição dos espaços J5, J11 e C2, que ficam vazios na placa](../assets/manual-de-instrucoes/montagem-placa-v17/passo-10-espacos-vazios.png)

*Figura 5 — Espaços que ficam vazios na montagem: J5, J11 e C2. Fonte: modelo 3D da placa do grupo G01.*

Com o ESP32 fora da placa e nenhum módulo ou fonte ligado, confira com o multímetro em continuidade:

1. Não há ligação entre pinos vizinhos de J1 e de J2. A folga é de cerca de 0,5 mm e facilita pontes de solda.
2. Não há curto entre o 5 V e o GND (pinos 1 e 2 do J10) nem entre o 3,3 V e o GND (pinos 1 e 4 do J4).
3. Com a SW4 desligada, não há ligação entre o pino 1 do J8 e o pino 1 do J9. Com a SW4 ligada, há. Ao terminar, deixe a SW4 desligada.

Depois, prenda a placa pelos quatro furos dos cantos, com os parafusos M3 e os espaçadores de nylon.

### 2.3. Ligação dos módulos

Faça estas ligações com a SW4 desligada, o cabo USB desconectado e o ESP32 fora da placa. Ele só é encaixado na seção 2.6. Em cada módulo, siga os nomes impressos na peça, porque a ordem dos pinos pode mudar de um fabricante para outro.

**LCD no J3.** Ligue os quatro fios do módulo I2C, como na Figura 6: pino 1 no GND, pino 2 no VCC (5 V), pino 3 no SDA e pino 4 no SCL.

![Display LCD ligado ao conector J3 por quatro fios](../assets/manual-de-instrucoes/montagem-placa-v17/passo-06-j3-lcd.png)

*Figura 6 — LCD ligado ao conector J3. Fonte: modelo 3D da placa do grupo G01.*

**Buzzer no J6.** Ligue o terminal positivo, de perna longa, ao pino 1 e o outro terminal ao pino 2 (GND), como na Figura 7.

![Buzzer ligado ao conector J6](../assets/manual-de-instrucoes/montagem-placa-v17/passo-07-j6-buzzer.png)

*Figura 7 — Buzzer ligado ao conector J6. Fonte: modelo 3D da placa do grupo G01.*

**Módulo GNSS no J4.** Use o ATGM336H-5N, item 7 da Tabela 1. A ligação ainda não foi testada na placa: antes de ligar, confirme na plaquinha do módulo que ela aceita 3,3 V. Ligue o pino 1 ao VCC, o pino 3 ao TX do módulo e o pino 4 ao GND. O pino 2 fica sem ligação, e os pinos RX e PPS do módulo ficam soltos. A Figura 16, na seção 3.1, mostra essa ligação e o encaixe da antena.

O anel do lacre, no J7, é tratado na seção 2.4, e a alimentação, na seção 2.5.

### 2.4. Montagem do anel do lacre

O anel é o lacre do protótipo: um laço de fio que sai do conector J7 da placa, passa pelo ponto do equipamento que deve ficar lacrado e volta ao J7. Enquanto o anel estiver inteiro, o dispositivo considera o lacre fechado. Se o fio for cortado ou se soltar do conector, o dispositivo registra a abertura.

**Material:** um fio isolado com comprimento suficiente para dar a volta no ponto de fixação, com as duas pontas preparadas para o conector J7. Na bancada, o anel é um jumper.

1. Desligue o dispositivo: chave SW4 desligada e cabo USB desconectado.
2. Passe o fio pelo ponto do equipamento a ser lacrado, como a alça ou a trava da tampa. O equipamento não pode abrir sem que o fio seja rompido ou retirado.
3. Ligue uma ponta do fio a cada pino do J7, marcado como LACRE (GPIO27 e GND) no esquemático da Figura 2. O anel não tem polaridade. A Figura 8 mostra essa ligação.
4. Com o multímetro na escala de continuidade, encoste as pontas nos dois pinos do J7. O multímetro deve apitar, indicando que o anel está fechado.
5. Ligue o dispositivo com o firmware do ambiente `bancada-3botoes-anel`, como no primeiro teste da seção 2.6. Na tela **Lacre** do LCD, confira "INTEGRO". No painel, o cartão **Lacre** deve mostrar "Íntegro".

![Fio do lacre formando um laço com as duas pontas ligadas ao conector J7, ao lado do resistor R1 e do capacitor C1](../assets/manual-de-instrucoes/montagem-placa-v17/passo-09-j7-lacre.png)

*Figura 8 — Anel do lacre ligado ao J7: pino 1 ao GPIO27, pelo R1, e pino 2 ao GND. Fonte: modelo 3D da placa do grupo G01.*

> ⚠️ Com o dispositivo ligado, abrir o anel sem autorização registra uma violação e aciona o buzzer. Para retirar o anel de forma planejada, peça antes a autorização de retirada pelo painel (seção 5.4). O anel é uma montagem de ensaio em bancada e não substitui um lacre de segurança em campo.

### 2.5. Alimentação e recarga

As células alimentam a placa nesta ordem: suporte das células, BMS, J8, chave SW4, J9, regulador LM2596 e J10. Com as duas células em série, a tensão chega a 8,4 V, e o regulador a reduz para 5,0 V. O limite inferior de uso ainda será definido em ensaio, entre 6,5 e 7,0 V, porque 6,0 V não garante os 5,0 V sob carga.

> ⚠️ **Só siga os passos desta seção depois de identificar o BMS, conferir os pinos B+, BM, B−, P+ e P− na documentação dele e testar os cortes de proteção.** O BMS é obrigatório: não una P+ e P− nem ligue as células diretamente à placa. As condições estão na [avaliação da proteção da bateria](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-protecao-bateria.md).

Comece com a SW4 desligada, o cabo USB desconectado, o ESP32 fora da placa e as células fora do suporte:

1. Ligue o pino 1 do J9 ao IN+ do regulador e o pino 2 ao IN−, como na Figura 9. Não ligue nada à saída do regulador.
2. Ligue o suporte ao BMS pelos terminais B−, BM (ponto entre as duas células) e B+, na ordem indicada pela documentação do módulo. Se o suporte tiver só dois fios de saída, acrescente um fio no contato entre as células.
3. Coloque as duas células, conferindo a polaridade. Elas devem ter o mesmo estado de conservação e de carga.
4. Meça a tensão entre P+ e P− do BMS. Ela deve estar entre 6,5 e 8,4 V. Só então ligue P+ ao pino 1 do J8 e P− ao pino 2, como na Figura 10.
5. Confira que o J10 está vazio e ligue a SW4. Meça a saída do regulador, entre OUT+ e OUT−, e gire o parafuso de ajuste até marcar 5,0 V. Desligue a SW4. A Figura 11 mostra esse ajuste.
6. Com a SW4 desligada, ligue OUT+ ao pino 1 do J10 e OUT− ao pino 2, como na Figura 12.

![Entrada do regulador LM2596 ligada ao conector J9](../assets/manual-de-instrucoes/montagem-placa-v17/passo-02-j9-entrada-do-regulador.png)

*Figura 9 — Entrada do regulador ligada ao J9. Fonte: modelo 3D da placa do grupo G01.*

![Células ligadas ao BMS e saída do BMS ligada ao conector J8](../assets/manual-de-instrucoes/montagem-placa-v17/passo-03-j8-bateria-pela-protecao.png)

*Figura 10 — Saída do BMS ligada ao J8. O desenho dos módulos é simplificado; siga os nomes impressos nas peças. Fonte: modelo 3D da placa do grupo G01.*

![Chave SW4 e ajuste da saída do regulador em 5,0 V](../assets/manual-de-instrucoes/montagem-placa-v17/passo-04-chave-sw4-e-ajuste-5v.png)

*Figura 11 — Ajuste da saída do regulador em 5,0 V, com o J10 vazio. Fonte: modelo 3D da placa do grupo G01.*

![Saída do regulador ligada ao conector J10](../assets/manual-de-instrucoes/montagem-placa-v17/passo-05-j10-saida-5v.png)

*Figura 12 — Saída de 5,0 V do regulador ligada ao J10. Fonte: modelo 3D da placa do grupo G01.*

O regulador foi medido somente sem carga. O uso com a placa ligada ainda depende do ensaio de carga e temperatura, e abaixo de 7,0 V ele pode não manter os 5,0 V.

**Leitura da bateria.** A placa v17 ainda não tem lugar para o divisor de tensão do item 22 da Tabela 1, que leva a tensão das células ao GPIO34. Por isso, nesta montagem o nível da bateria não é lido, e a tela Bateria do LCD mostra "sem sensor". Não ligue as células diretamente ao GPIO34 nem ao J10. O ensaio com o divisor, feito fora desta montagem, está descrito na seção 4.3.

**Recarga.** O carregador IP2326 fica fora da placa e ainda não foi testado. Antes de ligá-lo à saída do BMS, confirme a seleção de duas células (2S), a tensão final, a corrente de carga, o NTC, o balanceamento e se o BMS usa a mesma porta para carga e descarga. Sem ele, retire as células do protótipo e use somente um carregador externo próprio para duas células em série. Não ligue USB ou fonte de bancada diretamente às células. Selecione 2S no módulo antes de ligar as células e confira a polaridade de cada fio, porque esses módulos podem não ter proteção contra inversão. Os critérios estão na [avaliação do carregador e do regulador](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/avaliacao-carregador-regulador.md).

### 2.6. Conferência antes de ligar

Com a SW4 desligada e o cabo USB desconectado:

1. Confira cada fio, do pino do conector até o pino do módulo, pela seção 2.3 e pelo esquemático da Figura 2.
2. Confira se não há fios soltos nem metal encostando nas soldas.
3. Encaixe o ESP32 em J1 e J2, com o conector USB virado para a borda de cima, como na Figura 13. Pressione por igual, sem entortar os pinos.
4. Ligue a antena Wi-Fi (item 2 da Tabela 1) ao conector u.FL do módulo do ESP32, pressionando o conector reto, sem puxar o cabo.

![ESP32 encaixado nos soquetes J1 e J2, com o conector USB virado para a borda de cima](../assets/manual-de-instrucoes/montagem-placa-v17/passo-11-j1-j2-esp32.png)

*Figura 13 — Encaixe do ESP32 em J1 e J2. Fonte: modelo 3D da placa do grupo G01.*

**Primeiro teste, pelo cabo USB.** Use este teste enquanto o BMS não estiver aprovado.

1. Mantenha a SW4 desligada e desconecte os fios do J10.
2. Conecte o cabo USB ao computador. Ele passa a ser a única fonte do ESP32.
3. Se o firmware ainda não estiver gravado, faça agora a seção 4 inteira: prepare o computador (seção 4.1), crie o broker e preencha a rede Wi-Fi e o broker (seção 4.2) e grave o ambiente com o anel do lacre (seção 4.3). Depois, volte a este passo.

4. O LCD deve acender. Use AVANÇAR e VOLTAR para trocar as telas e confira, na tela Lacre, a mensagem "Lacre INTEGRO".
5. Retire o cabo USB ao terminar.

**Teste pelas células, somente depois de aprovar o BMS e concluir a seção 2.5.**

1. Confira que o cabo USB está desconectado e que a saída do regulador, ajustada em 5,0 V, está ligada ao J10 com a polaridade certa.
2. Ligue a SW4. O dispositivo inicia ligado e o LCD acende. Não segure o botão ON/OFF: segurá-lo por 3 segundos desliga o dispositivo, e segurar de novo o religa.
3. Meça a tensão entre os pinos 1 e 2 do J10. Ela deve ficar entre 4,75 e 5,25 V.
4. Desligue a SW4 imediatamente se algo aquecer, inchar ou cheirar a queimado, se o ESP32 reiniciar ou se a tensão sair dessa faixa.

A Figura 14 mostra o conjunto completo, com a alimentação pelas células.

![Conjunto montado com ESP32, LCD, buzzer, GNSS, regulador, BMS, células e fio do lacre](../assets/manual-de-instrucoes/montagem-placa-v17/passo-12-conferencia-final.png)

*Figura 14 — Conjunto completo. O desenho dos módulos e dos botões é simplificado. Fonte: modelo 3D da placa do grupo G01.*

A Figura 15 mostra uma placa v17 montada pelo grupo, ainda sem as células e os módulos de energia. Os fios saem dos conectores da placa para o LCD, o buzzer, os botões, o módulo GNSS e a antena GNSS; o cabo preto fino liga a antena Wi-Fi ao ESP32. A foto está girada meia-volta em relação às Figuras 4 e 13: o conector USB do ESP32 aponta para baixo.

Essa placa tem diferenças em relação a este guia. O C2 (capacitor eletrolítico) e o J11 (barra de pinos ao lado dele) estão soldados, para o módulo 4G opcional; na sua montagem, deixe os dois vazios, como na seção 2.2 e na Figura 5. O R1 e o C1 não aparecem na foto; solde-os conforme a seção 2.2.

![Placa do grupo v17 montada, vista de cima e girada meia-volta, com o ESP32 encaixado, a antena Wi-Fi, o capacitor C2 e a barra J11 soldados, e o LCD 16x2 com módulo I2C, o buzzer, os botões, o módulo GNSS e a antena GNSS ligados por cabos](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/placaGrupoBancada.png)

*Figura 15 — Placa v17 montada, vista de cima e girada meia-volta, sem as células e os módulos de energia. Diferente do guia, o C2 e o J11 estão soldados, para o módulo 4G opcional. Fonte: foto do grupo G01.*

---

## 3. Guia de Instalação

Esta seção descreve a instalação do dispositivo e do painel web. Os limites da instalação estão na seção 3.4.

### 3.1. Instalação do dispositivo e da antena

Esta instalação vale apenas para o protótipo em bancada ou em teste acompanhado, com a placa do grupo já montada conforme a seção 2 (Guia de Montagem). A bateria e a proteção BMS ainda não foram validadas.

Antes da instalação, o firmware já deve estar gravado e conectado ao broker, conforme a seção 4.3. Instale o dispositivo onde a rede Wi-Fi de 2,4 GHz configurada na seção 4.2 tenha sinal forte; confira com um celular no mesmo ponto. O alcance do Wi-Fi do ESP32 ainda não foi medido.

1. Desligue a chave SW4.
2. Apoie a placa sobre uma superfície seca, firme e que não conduza eletricidade.
3. Prenda a placa pelos quatro furos de 3,2 mm dos cantos, com parafusos M3 e espaçadores de nylon, para que as soldas não encostem na superfície.
4. Encaixe o cabo da antena no conector u.FL do módulo GNSS, sem torcer nem puxar o fio. A Figura 16 mostra a ligação do módulo ao conector J4.
5. Posicione a antena na horizontal, com a face cerâmica voltada para o céu e sem metal por cima. Em local coberto, o sinal pode não ser recebido.
6. Alimente o dispositivo pelo cabo USB, enquanto o BMS não estiver aprovado, ou pela chave SW4, depois dessa aprovação (seção 2.6). O dispositivo inicia ligado. Use o botão AVANÇAR até a tela **Última posição** (seção 5.2) e aguarde a idade da posição aparecer.

![Ligação do módulo GNSS ao conector J4 da placa do grupo](../assets/manual-de-instrucoes/montagem-placa-v17/passo-08-j4-gnss-e-antena.png)

*Figura 16 — Módulo GNSS ligado ao conector J4: VCC, TX e GND. O desenho do módulo é genérico; siga os nomes impressos no módulo usado. Fonte: modelo 3D da placa do grupo G01.*

<!-- Captura prevista: dispositivo montado no gabinete e fixado no equipamento de referência, com a antena GNSS voltada para o céu. -->

### 3.2. Instalar e abrir o dashboard

Tenha uma cópia dos arquivos do projeto e o npm instalado. Use Node.js 22.22.2 ou posterior da série 22, ou Node.js 24.15.0 ou posterior da série 24, para atender às versões exigidas pelas dependências do painel.

Na raiz do projeto, abra um terminal e execute:

```text
cd src/frontend
npm ci
npm run dev
```

Mantenha o terminal aberto e acesse `http://localhost:5173` ou o endereço informado pelo Vite. Para conferir se o painel abriu, selecione **Demonstração** no alto da tela. Esse modo usa dados fictícios e funciona com a ESP32 desligada. O painel abre na visão do analista de PCM, com a lista **Na sua mesa**, como na Figura 17. Os botões **Geraldo**, **Clarice** e **Izidio**, no alto, trocam a visão entre PCM, Fiscal e Logística, e o menu lateral muda conforme a visão escolhida. Em telas estreitas, o menu abre pelo botão ☰ no canto superior esquerdo.

![Painel no modo Demonstração, na visão do PCM, com o menu lateral, os botões de perfil e a escolha entre Demonstração e Dispositivo real no alto e a lista Na sua mesa](../assets/manual-de-instrucoes/3-instalacao/painelInicioDemonstracao.png)

*Figura 17 — Painel aberto no modo **Demonstração**, na visão do PCM. Todos os ativos e oficinas são fictícios. Fonte: captura do painel pelo grupo G01, 15/12/2026.*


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

Substitua a URL fictícia pelo endereço do broker anotado na seção 4.2, no formato `wss://<endereço>:8084/mqtt`, e o usuário e a senha pelos do painel. Use em `VITE_MQTT_DEVICE_ID` o mesmo identificador configurado no firmware. As variáveis `VITE_*` ficam acessíveis no navegador. Use uma credencial temporária, restrita aos tópicos e às operações do ensaio, e mantenha o `.env.local` fora do controle de versão e das capturas de tela.

Se o Vite estiver rodando, pare-o com `Ctrl+C` e execute `npm run dev` novamente. No alto do painel, selecione **Dispositivo real**. A faixa "Modo MQTT com ESP32 físico" confirma o modo. Clique em **Ver dispositivo**, abaixo da barra superior, para abrir a tela **Dispositivos**. Confira se aparece o identificador configurado e se a área **Comunicação** indica conexão com o broker. Aguarde uma nova mensagem `status` da placa e confira se o horário de **Último contato** é atualizado. Se não houver atualização, confira o modo selecionado, o endereço WSS, o identificador e se a ESP32 está online.

### 3.4. Limites da instalação física

O procedimento da seção 3.1 vale só para bancada ou teste acompanhado. A bateria e a proteção BMS ainda não foram validadas para uso em campo, e o protótipo ainda não tem gabinete homologado, grau de proteção, fixação definitiva ou comunicação de campo validados. Não use o dispositivo fora da bancada.


---

## 4. Guia de Configuração

Esta seção descreve como preparar o protótipo para se conectar à rede e ao broker. A configuração é feita por pessoa técnica antes da gravação do firmware, por meio de parâmetros privados que não podem aparecer neste manual. O ESP32 não cria um ponto de acesso nem possui tela de configuração.

### 4.1. Preparação do computador de gravação

A gravação usa os itens 1, 4, 5, 6 e 7 da Tabela 2. Prepare o computador uma vez:

1. Obtenha os arquivos do projeto com o Git ou por um pacote completo e abra a **pasta raiz** do projeto no VS Code. A pasta raiz é a que contém o arquivo `platformio.ini`.
2. Instale a extensão PlatformIO IDE no VS Code e aguarde a conclusão da instalação. Na primeira compilação, o PlatformIO baixa o framework Arduino e as bibliotecas do firmware; mantenha o computador conectado à internet.
3. Ligue o ESP32 ao computador com um cabo USB de dados. Cabos somente de carga alimentam a placa, mas não criam a porta serial.
4. No terminal do PlatformIO, execute `pio device list` e anote a porta do ESP32 (no Windows, um nome como `COM5`). Se nenhuma porta nova aparecer, instale o driver do conversor USB da placa (item 6 da Tabela 2), troque o cabo e repita o comando.

Durante a gravação, mantenha a chave SW4 desligada e use somente o USB como fonte, conforme a seção 2.6.

### 4.2. Broker e parâmetros de rede

O **broker** é o servidor de mensagens na internet: o dispositivo envia a ele o estado e os eventos, e o painel recebe essas mensagens dele e envia por ele os comandos. O dispositivo e o painel precisam usar o mesmo broker. O protótipo foi testado com o plano Serverless do EMQX Cloud.

**Criar o broker no EMQX Cloud.** Faça uma vez, antes de preencher o arquivo de parâmetros:

1. Entre no [console do EMQX Cloud](https://cloud-intl.emqx.com/console/) com uma conta da equipe. No primeiro acesso, crie um projeto.
2. Clique em **New Deployment** e escolha o plano **Serverless**.
3. Mantenha o **Spend Limit** em `0`, para usar só a cota gratuita, e dê um nome ao deployment, como `guaratracking-teste`.
4. Marque a aceitação dos termos de uso e clique em **Deploy**. Aguarde a situação do deployment mudar para **Running**.
5. Abra o deployment. Na página **Overview**, anote o endereço (**Address**) e as portas: `8883`, usada pelo ESP32 (MQTT com TLS), e `8084`, usada pelo painel no navegador (WebSocket seguro, WSS).
6. No menu do deployment, abra **Access Control** → **Authentication**, clique em **Add**, crie um usuário e uma senha para o dispositivo e clique em **Confirm**. Crie da mesma forma um segundo usuário para o painel, que será usado na seção 3.3.

Guarde o endereço, os usuários e as senhas fora dos arquivos do projeto. Se o broker ficar 30 dias seguidos sem nenhuma conexão, o EMQX Cloud o interrompe; nesse caso, reative-o no console. Os passos seguem a [documentação do EMQX Cloud](https://docs.emqx.com/en/cloud/latest/create/serverless.html), consultada em 15/12/2026; os nomes dos botões estão em inglês, como no console.

**Preencher os parâmetros.** Os parâmetros de rede ficam no arquivo privado `include/secrets.h`, que não acompanha os arquivos do projeto. Se ele ainda não existir, crie-o a partir do modelo. No PowerShell, na pasta raiz:

```text
Copy-Item include/secrets.example.h include/secrets.h
```

Edite somente o `include/secrets.h`. O modelo traz dois blocos de broker: o local, ativo por padrão, e o do EMQX Cloud, comentado. Para a demonstração com o painel, comente o bloco local e ative o bloco do EMQX Cloud. A Figura 18 mostra o arquivo pronto no VS Code, e o trecho abaixo reúne as linhas que mudam. Ambos usam valores fictícios:

```cpp
#define TRACKER_WIFI_SSID "rede-de-teste"
#define TRACKER_WIFI_PASSWORD "senha-da-rede"

#define MQTT_TLS 1
#define MQTT_HOST "broker.exemplo.invalid"
#define MQTT_PORT 8883
#define MQTT_USER "usuario-de-teste"
#define MQTT_PASSWORD "senha-de-teste"
#include "mqtt_ca_emqx.h"
#define MQTT_CA_CERT MQTT_CA_EMQX

#define MQTT_DEVICE_ID "prototipo-exemplo"
#define MQTT_CLIENT_ID "guaratracking-prototipo-exemplo"
```

![Arquivo secrets.h aberto no VS Code com o Wi-Fi, o identificador do dispositivo e o bloco do EMQX Cloud ativos e o bloco do broker local comentado, todos com valores fictícios](../assets/manual-de-instrucoes/4-configuracao/secretsExemplo.png)

*Figura 18 — Arquivo `include/secrets.h` preenchido para o EMQX Cloud: bloco do broker local comentado (linhas 14 a 18) e bloco do EMQX Cloud ativo (linhas 20 a 28). Todos os valores são fictícios. Fonte: elaboração do grupo G01 a partir do modelo `include/secrets.example.h`.*

A Tabela 5 explica cada parâmetro.

**Tabela 5 — Parâmetros de rede e do broker no `include/secrets.h`.**

| Parâmetro | O que preencher |
|---|---|
| `TRACKER_WIFI_SSID` e `TRACKER_WIFI_PASSWORD` | Nome e senha de uma rede Wi-Fi de 2,4 GHz com internet e sem página de login no navegador. |
| `MQTT_TLS`, `MQTT_HOST` e `MQTT_PORT` | Para o EMQX Cloud: TLS ativado, o endereço do deployment sem `mqtts://` nem caminho e a porta 8883. Para o EMQX local: TLS desativado, o IPv4 do computador do broker e a porta 1883. |
| `MQTT_USER` e `MQTT_PASSWORD` | Usuário e senha do dispositivo criados em **Access Control** → **Authentication** do deployment. No broker local, deixe em branco. |
| `MQTT_CA_CERT` | Certificado da autoridade que valida o EMQX Cloud. O arquivo `mqtt_ca_emqx.h` já acompanha o firmware; não use a opção `MQTT_TLS_INSECURE` fora de diagnóstico. |
| `MQTT_DEVICE_ID` | Opcional. Nome do dispositivo nos tópicos `guaratracking/<device_id>/...`. O padrão é `prototipo-001`. O painel deve usar o mesmo valor (seção 4.4). |
| `MQTT_CLIENT_ID` | Opcional. Nome da conexão no broker, único para cada ESP32. Dois ESP32 com o mesmo nome derrubam a conexão um do outro. O padrão é `guaratracking-prototipo-001`. |

Use uma credencial MQTT de teste, restrita aos tópicos `guaratracking/`. Não coloque valores reais no arquivo de modelo, em capturas de tela ou em mensagens. Qualquer alteração no `include/secrets.h` só vale depois de uma nova gravação (seção 4.3).

### 4.3. Gravação do firmware

Escolha o ambiente de compilação de acordo com a montagem, conforme a Tabela 6.

**Tabela 6 — Ambientes de compilação do firmware.**

| Ambiente | Quando usar |
|---|---|
| `bancada-3botoes` | Montagem padrão de três botões, na bancada ou na placa v17. O lacre é simulado por comando e a leitura da bateria fica desativada. |
| `bancada-3botoes-anel` | Placa com o anel de fio do lacre ligado ao J7 (GPIO27). A leitura da bateria fica desativada. |
| `bancada-3botoes-bateria-real` | Somente para o ensaio da bateria descrito abaixo. |

No terminal do PlatformIO, na pasta raiz, compile, grave e abra o monitor serial. O exemplo usa o ambiente padrão:

```text
pio run -e bancada-3botoes
pio run -e bancada-3botoes -t upload
pio device monitor -b 115200
```

Se houver mais de uma porta serial, acrescente `--upload-port COM5` à gravação e `--port COM5` ao monitor, trocando `COM5` pela porta anotada na seção 4.1. Feche o monitor antes de gravar de novo, porque ele ocupa a porta.

Depois da gravação, confira no monitor serial as quatro mensagens destacadas na Figura 19, que aparecem nos primeiros segundos:

1. `[mqtt] conectado a ...`: o broker aceitou a conexão.
2. `[mqtt] assinatura de cmd enviada ao broker`: o dispositivo está pronto para receber comandos do painel.
3. `[mqtt] status publicado`: a mensagem de estado chegou ao broker. Ela se repete periodicamente.
4. `[wifi] conectado`: confirma que o ESP32 está na rede. Ela aparece depois das mensagens do MQTT porque o firmware registra o estado do Wi-Fi na primeira verificação periódica, quando a rede já está conectada.

![Monitor serial do PlatformIO com as mensagens de Wi-Fi conectado, MQTT conectado, assinatura de comandos enviada e status publicado](../assets/manual-de-instrucoes/4-configuracao/monitorSerialConectado.png)

*Figura 19 — Trecho do monitor serial depois da gravação, com as quatro mensagens de conferência numeradas na ordem da lista acima. As linhas longas foram cortadas na borda direita. O endereço do broker foi substituído por um valor fictício. O registro é do ambiente `bancada-3botoes`, sem o anel do lacre; no `bancada-3botoes-anel`, as quatro mensagens de conferência são as mesmas. Fonte: registro do monitor serial do protótipo, feito pelo grupo G01 em 04/12/2026.*

Se aparecer `[mqtt] falha na conexao`, confira host, porta, TLS, usuário e senha do broker. Se o Wi-Fi não conectar, confira o nome da rede, a senha e se a rede é de 2,4 GHz. Em ambos os casos, corrija o `include/secrets.h` e grave novamente.

Se o monitor mostrar `Brownout detector was triggered` e o ESP32 reiniciar logo depois de conectar, a porta USB não está fornecendo corrente suficiente para os picos do Wi-Fi. Ligue o cabo direto numa porta do computador, sem hub, ou troque o cabo USB. Não é preciso gravar de novo.

#### Perfil experimental da bateria real

O ambiente `bancada-3botoes-bateria-real` serve somente para ensaiar a leitura da bateria pelo divisor de 100 kΩ e 33 kΩ do item 22 da Tabela 1, montado fora da placa v17. Não o use na operação. Com as células em 8,4 V, o divisor entrega cerca de 2,1 V ao GPIO34, abaixo do limite de 3,3 V do pino.

Faça este ensaio somente com o BMS aprovado (seção 2.5).

1. Com o divisor solto, fora da placa, alimente-o por uma fonte com limite de corrente e confira com o multímetro que a saída fica abaixo de 3,3 V em toda a faixa de 6,5 a 8,4 V.
2. Desligue a fonte e retire-a. Com a SW4 desligada e o J10 desconectado, grave o ambiente pelo USB, como na seção 2.6, e retire o cabo:

   ```text
   pio run -e bancada-3botoes-bateria-real -t upload
   ```

3. Com tudo desenergizado, ligue o topo do divisor depois da SW4 e antes do LM2596, para não descarregar as células com o dispositivo desligado, e a saída do divisor ao GPIO34.
4. Religue o J10, ligue a SW4 e compare a porcentagem da tela **Bateria** do LCD e do painel com a tensão medida no multímetro.

A escala de 7,0 a 8,4 V desse ambiente é provisória e não representa a curva real de descarga das células. Se o divisor estiver desligado ou interrompido, a leitura é 0 mV: o LCD mostra "sensor com falha" e o painel não mostra porcentagem, em vez de indicar 0%. Isso também acontece com o cabo USB ligado e a SW4 desligada; para usar só o USB, grave um dos ambientes usuais. As condições do divisor e os pontos de medição estão na [seção 3.3.6 da documentação](documentacao.md#336-arquitetura-do-protótipo-sprint-4), e o roteiro do ensaio, na [seção 3.4.4](documentacao.md#344-protótipo-físico-do-projeto-online-sprint-4).

### 4.4. Identificador do dispositivo no painel

O painel encontra o dispositivo pelo identificador dos tópicos. Para que a telemetria e os comandos cheguem ao lugar certo:

1. Use em `VITE_MQTT_DEVICE_ID`, no arquivo `src/frontend/.env.local` (seção 3.3), o mesmo valor de `MQTT_DEVICE_ID` do firmware. Se o firmware usa o padrão, o valor é `prototipo-001`.
2. Use no painel o endpoint WSS do **mesmo** deployment do EMQX Cloud configurado no firmware. O endereço muda de `mqtts://...:8883` no ESP32 para `wss://...:8084/mqtt` no navegador.
3. Reinicie o painel (`Ctrl+C` e `npm run dev`) depois de alterar o `.env.local`.
4. No modo **Dispositivo real**, clique em **Ver dispositivo** para abrir a tela **Dispositivos** e escolha o identificador em **Selecionar equipamento / TAG**. A tela abre no primeiro dispositivo da lista, que pode não ser o seu.
5. Confira se a área **Comunicação** mostra "Conectado ao broker" e se o **Último contato** é atualizado a cada nova mensagem `status`. A Figura 20 mostra a tela com o dispositivo conectado.

![Tela Dispositivos do painel no modo Dispositivo real, com o identificador prototipo-exemplo, a área Comunicação conectada ao broker e o horário do último contato](../assets/manual-de-instrucoes/4-configuracao/painelDispositivoConectado.png)

*Figura 20 — Tela **Dispositivos** no modo **Dispositivo real**, com o identificador `prototipo-exemplo` selecionado, a comunicação com o broker e o **Último contato**. A bateria aparece como "Sem leitura" porque a leitura está desativada no ambiente `bancada-3botoes`. Fonte: captura do painel pelo grupo G01, 04/12/2026.*

Para usar mais de um ESP32 no mesmo broker, dê a cada placa um `MQTT_DEVICE_ID` e um `MQTT_CLIENT_ID` próprios. Para conferir as mensagens fora do painel, assine `guaratracking/<device_id>/#` no MQTT Explorer; o EMQX Cloud não permite assinar `#` sozinho.

### 4.5. Recarga da bateria

A placa v17 tem o caminho de bateria com duas células 18650 em série (seção 2.5), mas o BMS e o carregador ainda não foram ensaiados. Na montagem de bancada, alimentada só pelo USB, não há bateria para recarregar. A recarga abaixo é uma **condição de projeto**, não um procedimento liberado ao usuário final. Ela só poderá ser executada depois que células, BMS, portas de carga e limites de corrente estiverem identificados.

**Com IP2326 embarcado:** confirme que o módulo físico está configurado para 2S, com tensão final e corrente de carga compatíveis com as células, polaridade correta, ligação à saída protegida do BMS, NTC e presença ou ausência de balanceamento. A compatibilidade do circuito integrado IP2326 com 2S não comprova a configuração da placa comercial.

**Sem carregador embarcado:** retire o pack do protótipo e use somente um carregador externo documentado para duas células de íons de lítio em série, com perfil CC/CV, limite de corrente compatível e supervisão por célula. Mantenha o BMS no conjunto e use a porta de carga indicada pelo fabricante. Confira as tensões individuais antes e depois da carga.

Nunca ligue 5 V USB diretamente ao pack, use carregador TP4056 de uma célula num pack 2S, trate o BMS como carregador, carregue com fonte de bancada sem controle CC/CV ou recarregue células danificadas, aquecidas, inchadas ou incompatíveis. Não mantenha o protótipo ligado nem conectado ao USB durante a recarga enquanto o caminho elétrico não estiver validado.

Se não houver carregador externo 2S apropriado e o IP2326 físico não puder ser identificado e conferido, **não recarregue nem reutilize o pack**. Obtenha um carregador 2S documentado antes de prosseguir. As condições do IP2326 seguem seu [datasheet](https://datasheet.lcsc.com/datasheet/pdf/6aa3821340da5e73caf821c7fe4760e8.pdf); os limites do regulador devem ser conferidos no [datasheet do LM2596](https://www.ti.com/lit/ds/symlink/lm2596.pdf).

---

## 5. Guia de Operação

Esta seção descreve o uso do protótipo pelo LCD, pelos botões e pelo painel: ligar e desligar (5.1), ler as telas do LCD (5.2), reconhecer os alertas do lacre (5.3), acompanhar o dispositivo e enviar comandos pelo painel (5.4) e agir quando uma leitura não for confiável (5.5). O protótipo foi feito para demonstração e teste em bancada: o painel não confirma a identidade de quem envia os comandos nem guarda histórico depois de recarregado, e no firmware de bancada cada dia do ciclo dura 1 segundo.

### 5.1. Ligar e desligar

O dispositivo é entregue montado, com o programa gravado e alimentado conforme as seções 2 a 4. Ao receber energia, ele inicia ligado, e o LCD acende na primeira tela (seção 5.2).

O botão ON/OFF, mantido pressionado por 3 segundos, liga ou desliga o funcionamento do dispositivo: ao desligar, enquanto ele está pressionado, o LCD mostra "Desligar" e a contagem "segure mais N s". O botão não corta a energia da placa. Desligado pelo botão ON/OFF, o dispositivo não lê o lacre: uma abertura do anel nesse estado não é registrada nem aciona o buzzer. Ele continua recebendo comandos do painel, que pode religá-lo.

Para cortar a energia, por exemplo antes de abrir a montagem, chame a pessoa técnica responsável: o procedimento está na seção 2.6.

### 5.2. Telas do LCD

Use os botões AVANÇAR e VOLTAR para trocar a tela do LCD. A Figura 21 mostra as seis telas na ordem do AVANÇAR, como apareceram no protótipo de bancada: depois da sexta, volta a primeira. A Tabela 7 explica como ler cada uma.

![Seis fotos do LCD numeradas na ordem do botão AVANÇAR: "NF da remessa / NF-000123", "Dia 6641/5 / ATRASO: 6636 dia", "Ultima posicao / sem fix ainda", "Bateria / sem sensor", "Lacre INTEGRO / fechado" e "MQTT: conectado / Fila: 0 eventos"](../assets/manual-de-instrucoes/5-operacao/telas-lcd.jpg)

*Figura 21 — Telas do LCD na ordem do botão AVANÇAR. Os números da tela 2 são altos porque, no firmware de bancada, cada dia do ciclo dura 1 segundo. Fonte: quadros do vídeo do protótipo de bancada, gravado pelo grupo G01.*

**Tabela 7 — Telas do LCD e como ler cada uma.**

| Tela | O que mostra | Como ler |
| :--- | :--- | :--- |
| **1. NF da remessa** | Número da nota fiscal de saída registrada pelo painel. | "nao informada" até o registro da NF (seção 5.4). |
| **2. Prazo** | Dia do ciclo de manutenção e prazo de retorno. | "Prazo: dia 2/5" indica o segundo dia de um prazo de 5. Quando o texto não cabe nas 16 colunas, aparece só "Dia 2/5", como na Figura 21. A segunda linha mostra quantos dias faltam, "vence hoje" ou "ATRASO: N dias"; com números grandes, a última letra pode ficar fora da tela. Antes de abrir o ciclo, aparece "sem ciclo ativo". |
| **3. Última posição** | Há quanto tempo o GNSS obteve a última posição válida. | "ha 12 s", "ha 3 min" ou "ha 2 h". As coordenadas aparecem só no painel. Antes da primeira posição, aparece "sem fix ainda"; para uma posição guardada antes de reiniciar, "salva, sem idade". |
| **4. Bateria** | Nível das células. | "Bateria: 80%" com "normal" ou, abaixo de 20%, "BAIXA". Na placa v17, que não lê a bateria, aparece "sem sensor" (seção 5.5). |
| **5. Lacre** | Estado do anel do lacre. | "Lacre INTEGRO" e "fechado"; "Lacre VIOLADO" e "aberto sem autor"; ou "Lacre AUTORIZADO" com "pode ser aberto" ou "aberto p/ reparo" (seção 5.3). |
| **6. Conexão** | Ligação com o broker e eventos guardados. | "MQTT: conectado" ou "MQTT: sem sinal". "Fila: N eventos" indica quantos eventos aguardam envio (seção 5.5). |

Para economizar energia, o LCD apaga depois de 15 segundos sem uso. O primeiro toque em AVANÇAR ou VOLTAR só acende o visor, sem trocar a tela. O LCD também acende quando chega um comando do painel ou aparece uma mensagem. Depois de cada ação, uma mensagem curta, como "NF registrada" ou "Ciclo iniciado", aparece por 2 segundos por cima da tela atual.

### 5.3. Alertas

O dispositivo avisa a abertura do lacre no próprio equipamento, pelo LCD e pelo buzzer, e no painel. A Tabela 8 mostra o que aparece em cada situação.

**Tabela 8 — Sinais do lacre no equipamento e no painel.**

| Situação | No equipamento | No painel |
| :--- | :--- | :--- |
| **Violação:** lacre aberto sem autorização ou com a autorização vencida | O LCD mostra "VIOLACAO registrada", e a tela **Lacre** passa a "VIOLADO". O buzzer toca em bipes intermitentes até o lacre ser fechado, por no máximo 30 s. | O cartão **Lacre** mostra "Violado". O alerta de lacre aparece primeiro em **AVISOS** → **Alertas das TAGs**. |
| **Retirada autorizada:** lacre aberto dentro da janela de autorização | O LCD mostra "Retirada autorizada". O buzzer não toca. | O evento "Retirada autorizada realizada" aparece, sem alerta. |
| **Lacre fechado de novo** | O LCD mostra "Lacre fechado apos violacao" ou "Lacre fechado reaplicado". O buzzer para. | O cartão **Lacre** volta a "Íntegro". O alerta da violação continua em **Alertas** até ser tratado. |

A Figura 22 mostra o LCD de um protótipo logo depois de uma violação. A Figura 23 mostra as mensagens do LCD em cada situação, e a Figura 24 mostra o alerta de violação na página **Alertas** do painel.

![LCD do protótipo mostrando "VIOLACAO registrada"](../assets/manual-de-instrucoes/5-operacao/lcd-violacao.jpg)

*Figura 22 — LCD do protótipo logo depois da abertura do lacre sem autorização. Fonte: foto do protótipo de bancada pelo grupo G01.*

![Três mensagens do LCD: VIOLACAO registrada, Retirada autorizada e Lacre fechado apos violacao](../assets/manual-de-instrucoes/5-operacao/mensagens-lacre-lcd.svg)

*Figura 23 — Mensagens do LCD na violação, na retirada autorizada e no fechamento do anel. Fonte: ilustração do grupo G01 com os textos do firmware.*

![Página Alertas do painel com o alerta Violação de lacre do Protótipo ESP32, em aberto, e o botão Ciente](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89Dashboard.jpg)

*Figura 24 — Alerta de violação do lacre na página **Alertas** do painel, com o botão **Ciente**, que inicia o tratamento. Fonte: captura do painel pelo grupo G01, 03/12/2026.*

Sem conexão com o broker, o LCD e o buzzer funcionam da mesma forma. O evento fica guardado na fila do dispositivo e chega ao painel quando a conexão voltar.

**O que fazer numa violação**

1. Confira o equipamento: veja se a abertura foi uma entrega ou retirada esquecida de autorizar ou se houve intervenção indevida no lacre.
2. Anote o horário da violação mostrado no painel e, se a abertura não foi planejada, fale com a oficina responsável pelo equipamento.
3. Feche o anel de novo, conforme a seção 2.4. O buzzer para, mas a violação continua registrada.
4. No painel, em **Alertas**, registre o tratamento (**Ciente**, **Em tratamento** e **Resolvido**), com a justificativa.
5. Na próxima abertura planejada, use **Autorizar retirada** antes de abrir o lacre (seção 5.4) e abra-o dentro da janela. No protótipo de bancada, a janela de 3 dias dura 3 s, porque cada dia do ciclo dura 1 s.

### 5.4. Acompanhamento pelo painel

<!-- Capturas previstas: navegação por perfil, Ativos, Onde estão (mapa e cerca virtual) e Auditoria, conforme as telas finais do painel. -->

Pelo painel, você consulta o estado do dispositivo e envia os comandos do ciclo de manutenção: abrir o ciclo, registrar as NFs, autorizar a retirada e encerrar o ciclo. Antes de começar, instale o painel e conecte-o à ESP32 conforme a [seção 3.3](#33-conectar-o-dashboard-à-esp32-em-bancada). A ESP32 precisa estar ligada e com a área **Comunicação** indicando "Conectado ao broker".

**Consultar o estado do dispositivo**

1. Com o modo **Dispositivo real** selecionado no alto da tela, clique em **Ver dispositivo**, abaixo da barra superior, para abrir a tela **Dispositivos**.
2. Em **Selecionar equipamento / TAG**, escolha o identificador configurado na ESP32. A Figura 20, na seção 4.4, mostra essa tela com o dispositivo conectado.
3. Leia os cartões de estado:
   - **Lacre:** "Íntegro", "Retirada autorizada" ou "Violado".
   - **Bateria:** percentual informado pelo dispositivo e o aviso "Bateria baixa" abaixo de 20%. Na placa v17, que não lê a bateria, o cartão mostra "Sem leitura".
   - **Comunicação:** "Conectado ao broker" quando o dispositivo está ligado ao servidor de mensagens (o broker, seção 4.2). "Conexão perdida (LWT)" indica que o dispositivo parou de responder sem avisar, por exemplo por falta de energia ou de rede; LWT é o aviso que o próprio broker publica nesse caso. O **Último contato** mostra quando chegou a última mensagem.
   - **Fila local:** quantos eventos o dispositivo guardou na memória porque ainda não conseguiu enviá-los, de um máximo de 8. Eles são enviados quando a conexão volta.
   - **Última posição válida:** a última coordenada recebida e a idade dela. Ela não representa a localização em tempo real. Sem sinal do GNSS, o cartão mostra "GNSS sem fix" e avisa que a posição é antiga (seção 5.5).
4. Para ver as ocorrências, clique em **AVISOS**, na barra superior, e depois em **Alertas das TAGs**. A violação do lacre aparece primeiro.

**Enviar um comando**

1. Em **Dispositivos**, vá até **Central de comandos**. O mesmo formulário aparece no detalhe do equipamento e em **Ciclos e retornos**, pelo botão **Operar ciclo**.
2. Em **Ação**, escolha o comando.
3. Para **Registrar NF de remessa**, preencha **Número anonimizado da NF** com até 15 caracteres, usando letras, dígitos, `-`, `.` ou `/`. O painel converte as letras para maiúsculas.
4. Para **Autorizar retirada** e **Encerrar ciclo**, marque a caixa "Confirmo …" depois de conferir o identificador do dispositivo.
5. Clique em **Enviar comando ao ESP32**. Enquanto o dispositivo não responde, o botão mostra "Aguardando resposta…" e não aceita outro comando.
6. Acompanhe o registro que aparece abaixo do formulário. A sequência normal é "Criado", "Publicado no broker" e "Executado pelo ESP32". O LCD da placa também mostra uma mensagem curta, como "Ciclo iniciado" ou "Autorizacao ok". A Figura 25 mostra dois registros de **Encerrar ciclo**: o de baixo, recusado porque o lacre estava aberto, e o de cima, executado depois que o lacre foi fechado.

![Central de comandos do painel com dois pedidos de Encerrar ciclo: um recusado pelo ESP32 com o motivo lacre_aberto e outro executado pelo ESP32, cada um com as etapas Criado, Publicado no broker e a resposta](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87Dashboard.png)

*Figura 25 — Registros da **Central de comandos**: o pedido mais recente aparece no alto. Fonte: captura do painel pelo grupo G01, 30/11/2026.*

**Ordem dos comandos em um ciclo**

1. **Abrir ciclo** quando o equipamento sair para a manutenção. O dispositivo aceita um ciclo aberto por vez.
2. **Registrar NF de remessa** com o número da nota de saída. A NF aparece no painel com o próximo envio de estado da ESP32, em até 1 min.
3. **Autorizar retirada** antes de abrir o lacre de forma planejada, como na entrega ou no retorno do equipamento. A autorização vale por 3 dias; abrir o lacre sem ela registra violação.
4. **Registrar NF de retorno** quando a nota de retorno for emitida. Ela só pode ser registrada uma vez por ciclo.
5. **Encerrar ciclo** com o lacre fechado e a NF de retorno registrada. O histórico do ciclo é mantido.

**Quando o comando não é executado**

Se o registro mostrar "Recusado pelo ESP32", como no registro de baixo da Figura 25, leia o motivo exibido e corrija a situação antes de repetir:

- `ciclo_ativo`: já existe um ciclo aberto. Encerre-o antes de abrir outro.
- `sem_ciclo_ativo`: não há ciclo aberto. Use **Abrir ciclo** primeiro.
- `nf_invalida`: a NF está vazia, passa de 15 caracteres ou tem símbolos não aceitos. Corrija o número e envie de novo.
- `nf_ja_lancada`: a NF de retorno deste ciclo já foi registrada. Não é preciso repetir.
- `encerramento_recusado`: falta uma condição para encerrar. O LCD mostra o motivo: com "lacre aberto", feche o lacre; com "falta NF retorno", registre a NF de retorno.
- `dispositivo_desligado`: o dispositivo foi desligado pelo botão ON/OFF. Ligue-o segurando o botão por 3 s.

Se o registro mostrar "Sem resposta", nenhuma resposta chegou em 10 s. Não repita o comando de imediato: confira **Comunicação** e **Último contato** e veja se o estado ou os eventos já mostram a mudança, pois a ESP32 pode ter executado o comando sem que a resposta chegasse ao painel. Se a ESP32 estiver desconectada, aguarde a reconexão antes de enviar de novo.

**O que fica salvo**

O tratamento dos alertas (**Ciente**, **Em tratamento** e **Resolvido**, com justificativa) e o histórico de comandos ficam apenas nesta aba do navegador e se perdem ao recarregar a página ou ao clicar em **Limpar sessão local**, na página **Alertas**. O estado do ciclo, as NFs e a autorização ficam salvos na memória da ESP32. A [seção 3.3.6](documentacao.md#336-arquitetura-do-protótipo-sprint-4) descreve as mensagens trocadas em cada comando.

### 5.5. Leituras imprecisas e erros

Algumas leituras do protótipo podem estar desatualizadas ou indisponíveis. Antes de tomar uma decisão pelo LCD ou pelo painel, confira os casos abaixo.

**Posição sem sinal do GNSS.** O módulo GNSS precisa de visada do céu. Depois de ligar o dispositivo ao ar livre, a primeira posição pode levar de alguns segundos a vários minutos, conforme o módulo e o tempo que ele ficou desligado. Até lá, a tela **Última posição** mostra "sem fix ainda", e o painel não mostra coordenadas. Em local coberto, o sinal se perde: o dispositivo mantém a última posição válida e a idade cresce, como na Figura 26. No painel, o cartão **Última posição válida** mostra "GNSS sem fix" e avisa que a posição é antiga. Para recuperar o sinal, leve a antena para perto de uma janela ou ao ar livre, com a face cerâmica para cima e sem metal por cima, e aguarde a idade voltar a "ha 0 s". Mesmo com sinal, a posição é a última obtida, não a localização em tempo real, e a precisão do módulo ainda não foi medida.

![LCD do protótipo sem sinal do GNSS, mostrando "Ultima posicao ha 21 s"](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93Print1LcdPerdaSinal.png)

*Figura 26 — LCD sem sinal do GNSS: a última posição é mantida, e a idade cresce. Fonte: foto do protótipo de bancada pelo grupo G01, 03/12/2026.*

**Bateria sem leitura.** Na placa v17, o nível das células não é lido: a tela **Bateria** mostra "sem sensor", e o painel mostra "Sem leitura". Isso não indica bateria vazia. Para saber a carga, peça à pessoa técnica responsável que meça a tensão entre P+ e P− do BMS com o multímetro: as células devem estar entre 6,5 e 8,4 V (seção 2.5). "sensor com falha" só aparece no ambiente de ensaio da bateria (seção 4.3) e indica divisor desligado ou interrompido.

**Tempo acelerado.** No firmware de bancada, cada dia do ciclo dura 1 segundo. O prazo, o atraso e a janela de 3 dias da autorização de retirada passam em segundos. Use esses valores só para demonstração, não como prazos reais.

**Sem conexão com o broker.** A tela **Conexão** mostra "MQTT: sem sinal", e o painel mostra "Conexão perdida (LWT)" na área **Comunicação**. O dispositivo continua registrando os eventos e guarda até 8 na fila, que aparece em "Fila: N eventos" e no cartão **Fila local**. Ele tenta reconectar ao broker a cada 10 segundos e ao Wi-Fi a cada 30 segundos, e envia os eventos guardados quando a conexão volta. Se a conexão não voltar em alguns minutos, confira a rede Wi-Fi e os parâmetros do broker (seções 4.2 e 4.3).

**Comando sem resposta ou recusado.** Siga as orientações de "Quando o comando não é executado", na seção 5.4.

---

## 6. Como Descartar Este Dispositivo

Esta seção vale para a montagem de bancada, para as placas v17 e v18 e para os itens planejados da versão de campo. A vida útil abaixo é uma **estimativa prática por condição**, não uma duração medida em anos ou ciclos: o componente permanece em uso enquanto estiver íntegro, funcional e seguro. Um defeito de fiação, configuração ou alimentação deve ser descartado antes de condenar a peça.

### Materiais tóxicos e de risco ambiental imediato

Três grupos do dispositivo exigem atenção prioritária, porque o descarte incorreto pode causar incêndio, exposição a substâncias tóxicas ou contaminação duradoura. Eles aparecem marcados com ⚠️ na Tabela 10.

- **Células 18650 de íon-lítio.** São o item de maior risco. Uma célula esmagada no caminhão de coleta, na triagem ou no aterro pode entrar em curto e pegar fogo, mesmo parecendo descarregada. O eletrólito orgânico é inflamável; quando contém hexafluorofosfato de lítio, o contato com água pode formar fluoreto de hidrogênio, tóxico e corrosivo. Baterias de íon-lítio também podem conter lítio, cobalto, níquel, manganês, titânio e grafite, mas a composição exata das Samsung 22P disponíveis no projeto ainda depende da ficha do fabricante. Por isso, nunca coloque a célula no lixo comum nem na coleta de recicláveis.
- **Solda e juntas de solda.** Enquanto a composição da liga não for confirmada, considere que ela pode conter chumbo. O chumbo se acumula no organismo e pode contaminar solo e água quando a placa vai para aterro comum. Cortar, lixar ou queimar a placa espalha poeira e fumaça potencialmente tóxicas.
- **Placas e módulos eletrônicos.** As placas v17 e v18, o ESP32, o GNSS, o LCD, o buzzer, o BMS, o carregador e o regulador concentram metais, solda e resinas. No lixo comum, esses materiais não são recuperados e podem se dispersar no ambiente; queimar a placa para recuperar cobre libera fumaça tóxica.

No Brasil, pilhas, baterias e produtos eletroeletrônicos com seus componentes estão sujeitos à logística reversa obrigatória pela Lei 12.305/2010, art. 33. O destino correto é um ponto de coleta que confirme o recebimento do item, nunca o lixo doméstico.

### Responsáveis e sequência de decisão

A destinação começa quando o dispositivo deixa de ser necessário, sofre dano que impede o uso seguro ou tem um componente substituído. O descarte não encerra automaticamente o ciclo do equipamento no sistema. A Tabela 9 mostra o que cabe a cada pessoa.

**Tabela 9 — Responsabilidades para retirada e destinação do dispositivo.**

| Pessoa | O que fazer |
| :--- | :--- |
| **Geraldo (PCM)** | Retirar o dispositivo de operação, identificar a TAG e o equipamento, confirmar que não existe uso ativo e entregar o conjunto desligado à pessoa técnica. Não abrir células nem dessoldar placas. |
| **Clarice (Fiscal)** | Conferir que retorno físico, NF de retorno e baixa fiscal não foram confundidos com o descarte do dispositivo. A destinação do hardware não substitui os registros fiscais do ciclo. |
| **Izidio (Logística)** | Coordenar a triagem e a entrega: registrar quantidade, condição, destino, data e comprovante; confirmar antes do transporte que o ponto recebe cada tipo de material; manter baterias separadas dos eletroeletrônicos. |
| **Pessoa técnica responsável** | Desenergizar, retirar as células, avaliar reaproveitamento e separar os fluxos da Tabela 10. Somente ela pode abrir a área de controle, desconectar o pack ou remover uma placa soldada. |

Para executar sem conhecimento prévio do protótipo:

1. Anote o identificador da TAG e fotografe o conjunto antes de desmontar.
2. Desligue a chave SW4, desconecte o cabo USB e nunca mantenha as duas fontes ligadas. Aguarde a pessoa técnica confirmar ausência de tensão.
3. Retire as duas células 18650 do suporte sem usar ferramenta metálica entre os terminais. Isole os terminais de cada célula separadamente com fita não condutiva.
4. Separe quatro grupos: **células**, **placas e módulos eletrônicos**, **cabos e fios** e **peças mecânicas**. Resíduo de solda gerado em reparo fica em recipiente próprio e identificado.
5. Teste para reaproveitamento somente peças sem inchaço, corrosão, trinca, carbonização, fio exposto ou aquecimento anormal. Etiquete a peça aprovada e guarde-a em embalagem antiestática ou caixa seca, conforme o tipo.
6. Consulte os pontos indicados pelo [SINIR para eletroeletrônicos](https://www.sinir.gov.br/logistica-reversa/sistemas-implementados/eletroeletronicos/) e pelo [SINIR para pilhas e baterias](https://sinir.gov.br/logistica-reversa/logistica-reversa/pilhas-e-baterias/). Antes de sair, confirme por telefone ou pelo canal do operador o endereço, horário, quantidade aceita e se o ponto recebe **célula de íon-lítio 18650**, **placa avulsa**, **cabo** ou **acrílico**, conforme o caso.
7. Transporte células em embalagem individual não condutiva, sem contato com metal, calor, umidade ou outras peças. Placas e visor viajam inteiros, protegidos contra quebra; não desmonte no ponto de entrega.
8. Registre o nome do receptor, os itens e as quantidades entregues, a data e o comprovante disponível. Esse registro permite a Izidio consolidar a destinação sem refazer a coleta de informações.

Se uma célula estiver quente, inchada, vazando, amassada ou com odor anormal, não a carregue, não a perfure e não a transporte junto com as demais. Isole a área de materiais combustíveis, evite contato com o conteúdo e peça instrução ao fabricante, ao responsável de segurança da instituição ou ao receptor especializado antes de movimentá-la.

### Proteção, carregamento e aquisição

O **BMS 2S é obrigatório** na arquitetura atual. Ele monitora cada célula e deve oferecer proteção documentada contra sobretensão, subtensão, sobrecorrente e curto-circuito. O módulo já disponível ainda precisa ser identificado e ensaiado; se essas funções e o pinout não puderem ser confirmados, ele deve ser substituído antes de energizar J8. O BMS não é carregador e não deve ser ponteado.

O **carregador IP2326 embarcado é opcional** somente quando o pack for removido e houver carregador externo documentado para duas células em série, com perfil CC/CV, corrente compatível e supervisão por célula. Sem essa alternativa, é necessário obter e validar um IP2326 configurado para 2S ou carregador equivalente antes da primeira recarga. Nunca ligue USB ou fonte de bancada diretamente às células. O regulador LM2596 continua necessário no caminho de alimentação e ainda depende de ensaio sob carga e temperatura.

### Vida útil, riscos e destino de cada componente

A Tabela 10 cobre todos os itens das placas v17 e v18 e da montagem de bancada; componentes com a mesma composição e o mesmo fluxo aparecem juntos. Os itens planejados — case e 4G — só se aplicam se forem incorporados. “Coleta de eletroeletrônicos” significa um ponto que tenha confirmado o recebimento de componentes avulsos, localizado pelos canais do SINIR ou por programa equivalente do fabricante, comércio ou município.

**Tabela 10 — Triagem, vida útil prática e destinação dos componentes.**

| Componente e material predominante | Vida útil prática estimada / quando retirar | Método e local de destinação | Risco e cuidado específico |
| :--- | :--- | :--- | :--- |
| ⚠️ **Células 18650 de íon-lítio Samsung 22P** — invólucro de aço, eletrólito orgânico inflamável e materiais ativos; a composição específica ainda depende da ficha do fabricante | Reutilize apenas o par equivalente e sem dano. Retire diante de inchaço, vazamento, amassado, corrosão, aquecimento anormal, diferença de tensão fora do limite do fabricante ou perda de capacidade confirmada. | Isole cada terminal com fita não condutiva, embale cada célula separadamente e entregue em ponto de logística reversa de pilhas e baterias que confirme receber células recarregáveis de íon-lítio. Nunca descarte no lixo comum ou reciclável, não misture com placas e não armazene junto de metal. | **Risco imediato:** curto, perfuração, esmagamento, calor ou recarga incorreta podem causar incêndio, inclusive no caminhão de coleta e no aterro. **Risco ambiental:** uma célula rompida libera eletrólito e materiais ativos que podem contaminar solo e água. Não abra, não esmague e não solde diretamente na célula. |
| **Suporte 2S** — plástico, contatos e fios metálicos | Reaproveite enquanto os contatos prenderem as células, os fios estiverem isolados e não houver derretimento, corrosão ou deformação. | Retire as células e entregue o suporte inteiro em coleta de eletroeletrônicos. Não arranque nem queime os contatos para separar o metal. | Um contato frouxo ou fio exposto pode aquecer e fechar curto. Nunca descarte com células instaladas. |
| ⚠️ **BMS 2S** — placa, MOSFETs, cobre e solda | Reutilize somente se identificado, ensaiado e sem carbonização, corrosão ou corte indevido. Retire se falhar em qualquer proteção exigida. | Separe das células e entregue inteiro em coleta de eletroeletrônicos. | Reutilização sem pinout e limiares confirmados pode deixar o pack sem proteção. Não confunda “20 A” comercial com função comprovada. |
| ⚠️ **Carregador IP2326** — placa, semicondutores, cobre e USB-C | Reutilize se a configuração 2S, a corrente, a tensão final, o NTC e o balanceamento estiverem confirmados e não houver aquecimento ou dano. | Entregue inteiro em coleta de eletroeletrônicos. | Configuração errada pode sobrecarregar as células. Ausência do módulo exige carregador externo 2S adequado; BMS não faz carga CC/CV. |
| ⚠️ **Regulador LM2596 HW-411** — placa, indutor, diodo, capacitores e solda | Reutilize enquanto sustentar 5 V na carga prevista, sem reinício, instabilidade ou temperatura anormal. | Entregue inteiro em coleta de eletroeletrônicos. | Saída desajustada pode danificar a placa; perto do limite inferior do pack pode perder regulação. Descarregue os capacitores antes de manusear. |
| ⚠️ **Placas v17 e v18 de fenolite cobreada, juntas de solda, pinos e conectores** | Repare soldas e conectores quando seguro. Reaproveite os conectores enquanto os encaixes estiverem firmes, sem pinos tortos, corrosão ou escurecimento por calor. Retire a placa diante de carbonização, delaminação, corrosão extensa ou trilha sem reparo confiável. | Preserve a placa e os conectores soldados inteiros e entregue-os em coleta de eletroeletrônicos. Guarde conectores soltos em recipiente fechado. Restos de solda e escória de manutenção ficam em recipiente identificado para o fluxo institucional de resíduo químico. | **Risco específico da placa e da solda:** cortar, lixar, queimar ou aquecer para separar materiais gera poeira e fumaça; a liga de solda deve ser tratada como potencialmente contendo chumbo enquanto sua composição não for confirmada. No lixo comum, metais e resinas deixam de ser recuperados e podem contaminar solo e água. Pinos expostos também podem ferir, perfurar embalagens ou fechar curto com outros metais. |
| ⚠️ **ESP32, módulo GNSS, antena GNSS, módulo 4G opcional e sua antena** — placas, semicondutores, metais, cerâmica e polímeros | Reaproveite enquanto passarem no teste funcional e não apresentarem conector solto, corrosão, trinca ou aquecimento. | Antes da entrega, apague toda a memória flash do ESP32 com `pio run -e bancada-3botoes -t erase` (seção 4.3); se a placa não aceitar mais gravação, peça ao responsável pelo broker a troca da senha MQTT. Mantenha os módulos inteiros e entregue em coleta de eletroeletrônicos. | Quebra e desmontagem expõem pequenas peças e metais; antenas e conectores danificados cortam. No lixo comum, metais e resinas não são recuperados e podem se dispersar no ambiente; a queima libera fumaça tóxica. O descarte do ESP32 sem apagar a flash também pode expor a senha do Wi-Fi e a credencial do broker gravadas. |
| ⚠️ **LCD 16×2 com I2C** — vidro, cristal líquido, placa, solda, LED e moldura plástica | Reutilize enquanto caracteres e iluminação funcionarem e o vidro estiver íntegro. Retire se houver trinca, mancha, vazamento ou falha confirmada fora da fiação. | Proteja o vidro e entregue o conjunto inteiro em coleta de eletroeletrônicos. | **Risco específico do visor:** vidro quebrado corta; não toque no líquido nem separe o vidro da placa. Recolha fragmentos com luvas e recipiente rígido. |
| **Botões SW1–SW3 e chave SW4** — metais e polímeros | Reutilize enquanto houver acionamento firme, continuidade correta e carcaça íntegra; a SW4 deve interromper a alimentação de forma confiável. Retire se travar, apresentar contato intermitente, derretimento, corrosão ou falha no desligamento. | Com as células retiradas, entregue o conjunto com os componentes eletroeletrônicos. | Uma SW4 defeituosa pode manter o circuito energizado sem indicação ou impedir o desligamento durante uma falha. Outros contatos intermitentes podem ligar o dispositivo; peças pequenas não devem ficar soltas. |
| ⚠️ **Buzzer** — carcaça plástica com bobina de cobre, ímã, membrana metálica e terminais soldados | Reaproveite enquanto emitir som com a ligação ao GPIO13 conferida e mantiver terminais e carcaça íntegros. Retire se um terminal quebrar ou a carcaça rachar e expuser a membrana. | Entregue inteiro, sem desmontar, em coleta de eletroeletrônicos. | No lixo comum, cobre e ímã não são recuperados; a solda pode conter chumbo. Queimar a carcaça libera fumaça tóxica. |
| **Resistores R1–R3, capacitores C1–C3, barras de pinos e J12 da v18** — cerâmica, metal, polímero, eletrólito e solda | Reaproveite somente peças identificadas, sem terminal quebrado, vazamento, estufamento ou valor fora da tolerância. R1 e C1 formam o filtro do lacre; R2, R3, C3 e J12 formam o divisor da bateria na v18. C1 e C3 são cerâmicos de 100 nF; o C2 eletrolítico de 1000 µF/16 V só é montado se o módulo 4G opcional for incorporado. | Se soldados, mantenha-os na placa. Peças avulsas vão para coleta de eletroeletrônicos em recipiente fechado. | Somente o C2 eletrolítico tem polaridade e pode reter carga; descarregue-o antes do manuseio. Terminais cortados perfuram, e peças pequenas podem se perder no lixo comum ou fechar curto. |
| **Jumpers e cabo USB** — cobre, terminais e isolamento plástico | Reutilize enquanto o isolamento estiver íntegro e o terminal prender sem oxidação. Retire se houver fio exposto, ressecamento ou mau contato. | Agrupe sem cortar e entregue em ponto que confirme receber cabos e fios ou eletroeletrônicos. | Queimar o isolamento libera fumaça tóxica; fio danificado pode causar curto se voltar ao estoque. |
| **Protoboards** — base plástica, contatos metálicos e adesivo | Reutilize enquanto os contatos segurarem os terminais e a base estiver fechada. Retire se houver mau contato persistente, trinca ou tiras expostas. | Retire componentes e entregue a protoboard inteira em coleta de eletroeletrônicos. | Não arranque nem queime as tiras. Metal exposto pode fechar curto e o plástico queimado libera fumaça. |
| **Parafusos M3 e peças metálicas de fixação** — aço; **espaçadores** — nylon | Reutilize enquanto rosca, cabeça e espaçador estiverem íntegros. Retire se houver rosca espanada, corrosão, trinca ou deformação. | Separe peças limpas: metal em fluxo de sucata/reciclagem metálica que confirme o aceite; nylon em fluxo de plástico que aceite esse polímero. Se não houver separação segura, entregue com o conjunto eletrônico. | Parafuso solto pode fechar curto; pontas e rebarbas cortam. Não deixe ferragens junto das células. |
| **Case planejada; cenário em acrílico (PMMA)** | A case e o material final ainda não foram definidos nem fabricados. Se o acrílico for adotado, reutilize enquanto não houver trinca, lasca, deformação térmica ou perda da fixação e da proteção dos componentes. | Remova toda eletrônica e ferragem. Se a peça for de PMMA, encaminhe a um reciclador de plásticos que confirme receber esse polímero; se não houver aceite local, use gestor de resíduos sólidos autorizado. | **Risco específico da case:** acrílico quebrado produz bordas cortantes; queimar libera fumaça. Não anuncie resistência, vedação ou vida útil antes do ensaio da peça real. |
| **Anel do lacre** — fio de cobre com isolamento plástico; o resistor R1 e o capacitor C1 do J7 ficam soldados na placa e seguem com ela | Troque depois de cada violação em que o anel for cortado e sempre que o isolamento estiver danificado ou as pontas não firmarem no J7. Não emende um anel rompido. | Junte o fio aos jumpers e entregue em coleta que aceite cabos e fios. | Um anel emendado ou com mau contato gera violações falsas. Queimar o isolamento para retirar o cobre libera fumaça tóxica. |
| **Nano-SIM opcional** — polímero, contatos metálicos e dados da operadora | Retire ao cancelar ou transferir a linha ou quando houver falha confirmada. | Cancele ou desvincule a linha, inutilize o chip conforme orientação da operadora e entregue em coleta de eletroeletrônicos que aceite cartões. | Descarte sem cancelamento pode manter vínculo de serviço e informação de identificação. Não publique nem copie dados do chip. |

Os sistemas de logística reversa recebem os eletroeletrônicos em pontos de entrega e encaminham o material para armazenamento, transporte, tratamento e destinação ambientalmente adequada. O [SINIR](https://www.sinir.gov.br/logistica-reversa/sistemas-implementados/eletroeletronicos/) direciona para os localizadores das entidades gestoras; o ponto deve confirmar o aceite antes da entrega. Para células, o canal específico é a [logística reversa de pilhas e baterias](https://sinir.gov.br/logistica-reversa/logistica-reversa/pilhas-e-baterias/). A obrigatoriedade da logística reversa de pilhas, baterias e eletroeletrônicos está na [Política Nacional de Resíduos Sólidos, Lei 12.305/2010, art. 33](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12305.htm). Os critérios de gerenciamento ambientalmente adequado de pilhas e baterias estão na [Resolução CONAMA 401/2008](https://conama.mma.gov.br/?id=570&option=com_sisconama&task=arquivo.download), alterada pela Resolução CONAMA 424/2010. A cautela com solda de composição desconhecida considera os riscos do chumbo descritos pela [Organização Mundial da Saúde](https://www.who.int/news-room/fact-sheets/detail/lead-poisoning-and-health). As orientações sobre risco de incêndio, isolamento dos terminais e materiais comuns em células de íon-lítio vêm da [Agência de Proteção Ambiental dos Estados Unidos](https://www.epa.gov/recycle/frequent-questions-lithium-ion-batteries); a possibilidade de formação de fluoreto de hidrogênio quando eletrólito com hexafluorofosfato de lítio entra em contato com água é descrita pela [Agência Ambiental do Reino Unido](https://www.gov.uk/guidance/waste-batteries-appropriate-measures-for-permitted-facilities/5-waste-treatment-appropriate-measures). Fontes consultadas em 04/12/2026.

---

## 7. Troubleshooting

Esta seção ajuda você a reconhecer as falhas mais comuns do dispositivo e a fazê-lo voltar a funcionar. As falhas estão separadas em comunicação (7.1), posição (7.2) e alimentação (7.3). Para cada uma, as tabelas mostram o que você vê no dispositivo ou no painel, o que causa a falha, o que fazer e como conferir que o problema foi resolvido. Todas foram observadas nos testes do protótipo.

Quando a solução exigir abrir a montagem, mexer nos fios, gravar o programa de novo ou trocar senhas, a ação está marcada como **pessoa técnica**: chame a pessoa responsável pela montagem e pela configuração (seções 2 e 4) e não abra o dispositivo por conta própria.

### 7.1. Comunicação

A Tabela 11 reúne as falhas de comunicação entre o dispositivo, o servidor de mensagens (broker) e o painel. Enquanto está sem comunicação, o dispositivo continua lendo o lacre e guarda até 8 eventos na memória para enviar depois (seção 5.5).

**Tabela 11 — Falhas de comunicação.**

| # | O que você vê | Causa | O que fazer | Como conferir que resolveu |
| :---: | :--- | :--- | :--- | :--- |
| **1** | No LCD, a tela **Conexão** mostra "MQTT: sem sinal" e "Fila: N eventos" aumentando. No painel, **Comunicação** mostra "Conexão perdida (LWT)". | A rede Wi-Fi do local ou o broker ficou fora do ar. | Não desligue o dispositivo: ele tenta reconectar sozinho a cada 10 s ao broker e a cada 30 s ao Wi-Fi. Confira com um celular, no mesmo ponto, se a rede Wi-Fi está funcionando e tem internet. Se a rede não voltar, avise a pessoa técnica. | Quando a rede volta, o LCD mostra "MQTT: conectado" e a fila volta a "Fila: 0 eventos", porque os eventos guardados são enviados na ordem em que aconteceram. No painel, **Comunicação** volta a "Conectado ao broker" e o **Último contato** é atualizado. |
| **2** | O LCD mostra "MQTT: sem sinal" o tempo todo, mesmo com a rede Wi-Fi funcionando no celular. O painel nunca recebe mensagens do dispositivo. | O usuário ou a senha do broker gravados no dispositivo não são aceitos pelo broker. | **Pessoa técnica:** confira o usuário e a senha do dispositivo no broker (seção 4.2), corrija-os no arquivo de parâmetros e grave o programa de novo (seção 4.3). | Depois de gravar, o LCD mostra "MQTT: conectado", e o painel mostra "Conectado ao broker" para o dispositivo. |
| **3** | No painel, **Comunicação** mostra "Conexão perdida (LWT)", e o LCD está apagado ou não responde aos botões. | O dispositivo ficou sem energia. O broker avisa o painel em até 45 s depois da queda. | Confira se o cabo ou a fonte de energia está bem encaixado. Se o LCD continuar apagado, avise a pessoa técnica. | Ao receber energia, o LCD acende, e em poucos segundos o painel volta a mostrar "Conectado ao broker". |
| **4** | O painel mostra a faixa "Dashboard sem conexão com o broker MQTT" e marca os valores como desatualizados. | O computador ou o navegador perdeu a conexão com a internet. O problema está no painel, não no dispositivo. | Confira a internet do computador. Não é preciso recarregar a página: o painel reconecta sozinho e mantém os últimos valores na tela. | A faixa muda para "Aguardando telemetria após reconexão" e some quando chega uma nova mensagem do dispositivo. |
| **5** | Na **Central de comandos**, o registro do comando mostra "Recusado pelo ESP32". | O dispositivo recusou o comando por uma regra do ciclo, como lacre aberto ou ciclo já aberto. | Leia o motivo exibido e siga a lista "Quando o comando não é executado", na seção 5.4. | O registro do novo pedido mostra "Executado pelo ESP32". |

### 7.2. Posição

A Tabela 12 reúne as falhas de posição. O dispositivo guarda sempre a última posição válida: uma falha de sinal não apaga a posição anterior nem a troca por uma posição errada.

**Tabela 12 — Falhas de posição.**

| # | O que você vê | Causa | O que fazer | Como conferir que resolveu |
| :---: | :--- | :--- | :--- | :--- |
| **6** | No LCD, a tela **Última posição** mostra a idade crescendo ("ha 25 s", "ha 35 s"...). No painel, a última posição aparece com o aviso "GNSS sem fix". | A antena de posição está sem visada do céu, por exemplo dentro de um galpão ou embaixo de metal. | Posicione o equipamento ou a antena com a face voltada para o céu, sem metal por cima (seção 3.1). A última posição válida continua no painel enquanto isso. | Com visada do céu, a tela **Última posição** volta a "ha 0 s" e a idade passa a ser renovada a cada nova leitura. |
| **7** | Mesmo ao ar livre, a tela **Última posição** continua em "sem fix ainda", ou só mostra posição quando alguém mexe nos fios. | Mau contato no conector de 4 vias do módulo de posição (GNSS). | **Pessoa técnica:** com o dispositivo sem energia, reencaixe os fios do módulo no conector J4, confira a continuidade de cada fio com o multímetro e troque o fio que falhar (seção 2.3). | Ao ar livre, sem tocar nos fios, a tela **Última posição** passa a mostrar a idade da posição em alguns minutos. |

### 7.3. Alimentação

A Tabela 13 reúne as falhas de alimentação observadas com o dispositivo ligado pelo cabo USB.

**Tabela 13 — Falhas de alimentação.**

| # | O que você vê | Causa | O que fazer | Como conferir que resolveu |
| :---: | :--- | :--- | :--- | :--- |
| **8** | O dispositivo reinicia sozinho, várias vezes seguidas, logo depois de ligar: o LCD apaga e acende de novo. No monitor serial, aparece `Brownout detector was triggered`. | Queda de tensão: a porta USB não fornece corrente suficiente quando o Wi-Fi liga junto com o LCD e o módulo de posição. | **Pessoa técnica:** ligue o cabo direto numa porta do computador, sem hub, ou troque o cabo USB (seção 4.3). Se continuar, desligue o cabo e confira o encaixe do fio de 5 V do módulo de posição. | O dispositivo passa da inicialização e o LCD mostra "MQTT: conectado" sem reiniciar por pelo menos 5 minutos. |

Para leituras desatualizadas ou indisponíveis no uso do dia a dia, como a bateria sem leitura e o tempo acelerado do protótipo, veja a seção 5.5.

<br><br>
