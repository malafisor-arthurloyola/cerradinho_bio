# Avaliação do carregador e do regulador da bateria

**Data da avaliação:** 30/11/2026

## Decisão

- O **carregador IP2326 pode ser omitido do dispositivo durante uma demonstração** e o sistema pode operar com um pack previamente carregado. Isso só é aceitável se a recarga ocorrer fora do dispositivo, com um carregador próprio para duas células de íons de lítio em série, compatível com as células e com procedimento documentado.
- O carregador não substitui o BMS. O pack precisa permanecer protegido durante a carga e a descarga.
- O **LM2596 HW-411 ainda não está validado para toda a faixa do pack 2S nem para a carga opcional com 4G**. A faixa nominal de entrada do circuito integrado inclui o pack, mas falta margem de regulação perto de 6,0 V e falta comprovação térmica e de corrente do módulo genérico.

## Arquitetura avaliada

O caminho de descarga é independente do carregador:

`duas células 18650 em série → BMS 2S → chave → LM2596 → 5 V → placa`

O IP2326 fica em um caminho de recarga ligado ao pack protegido. Portanto, retirá-lo não interrompe a alimentação do sistema quando as células já estão carregadas. A retirada, porém, elimina a forma de recarga embarcada e exige uma alternativa definida antes que o pack possa ser reutilizado.

### Resultado inicial de bancada

As duas células Samsung 22P em série foram medidas em **7,8 V**, e a saída do HW-411 previamente ajustado foi medida em **5,0 V**. As duas leituras foram feitas **sem carga conectada**. Esse resultado confirma apenas a polaridade, o ajuste inicial e a conversão em um ponto de operação; não valida a regulação durante a descarga, a resposta aos picos de corrente, a autonomia nem a temperatura do módulo. O BMS 2S 20 A já foi comprado, mas ainda precisa ser ensaiado antes de alimentar a placa pelo J8.

## Carregador IP2326

O datasheet da Injoinic descreve o IP2326 como um carregador elevador síncrono para packs 2S ou 3S. Em 2S, o pino `CON_SEL` deve selecionar duas células (p. 8), a carga segue o perfil CC/CV e se aproxima de 8,4 V na fase de tensão constante (p. 9). A corrente é definida por `ISET`, e a tensão final, por `VSET` (p. 10). O circuito integrado oferece balanceamento para 2S (p. 10), mas essa função depende dos componentes externos e pode não estar implementada em todo módulo comercial.

O anúncio usado na lista de materiais não identifica a revisão da placa, os resistores de configuração, a presença de NTC nem a montagem do circuito de balanceamento. Por isso, a compatibilidade do **circuito integrado** com 2S está documentada, mas a configuração do **módulo físico comprado** ainda precisa ser inspecionada.

### Condições para usar o IP2326

Antes da primeira carga, confirmar:

1. seleção efetiva de 2S e tensão final compatível com a ficha das células;
2. corrente configurada em `ISET` dentro do limite de carga das células;
3. ligação correta ao BMS, respeitando porta comum ou portas separadas de carga e descarga;
4. presença e configuração de NTC, temporização e balanceamento;
5. fonte USB compatível com a potência solicitada pelo módulo;
6. tensão de cada célula e tensão total antes e depois da carga.

### Operação sem carregador embarcado

É aceitável somente para a demonstração ou para uso em que o pack seja removido e recarregado por equipamento externo apropriado. O procedimento mínimo é:

1. desligar e desconectar o pack do protótipo;
2. usar carregador externo especificado para pack 2S da mesma química, com perfil CC/CV, limite de corrente compatível e supervisão ou balanceamento por célula;
3. manter o BMS no conjunto e seguir a porta de carga indicada pelo fabricante;
4. conferir separadamente as duas células e a polaridade antes de reconectar o pack;
5. interromper o uso diante de aquecimento anormal, dano, inchaço ou diferença de tensão não aceita pelo fabricante.

Não é aceitável ligar 5 V USB diretamente ao pack, carregar as células em série com fonte de bancada sem controle CC/CV ou tratar o BMS como carregador. Se não houver carregador externo 2S adequado, será necessário obter o IP2326 configurado e documentado ou outro carregador equivalente antes de recarregar.

## Regulador LM2596 HW-411

### Faixa de tensão

O LM2596 aceita entrada de 4,5 V a 40 V, portanto 6,0 V a 8,4 V está dentro da faixa do circuito integrado. Isso não garante 5,0 V regulados em toda essa faixa. A tabela elétrica do datasheet informa saturação típica de 1,16 V e máxima de 1,4 V a 3 A (p. 7); o gráfico de *dropout* fica aproximadamente entre 1,2 V e 1,3 V a 3 A (p. 8). Com o pack em 6,0 V, há apenas 1,0 V entre entrada e saída, sem margem para a queda do BMS, dos fios e dos conectores.

Consequentemente:

- com o pack cheio ou nominal, 8,4 V ou 7,4 V, há margem de tensão para regular 5 V;
- perto de 6,0 V, o conversor pode sair de regulação, especialmente nos picos;
- como limite provisório, 6,5 V na entrada do HW-411 fornece a margem de 1,5 V do pior caso do circuito integrado, mas esse ponto ainda precisa ser confirmado no módulo físico sob carga.

O BMS pode permitir que o pack desça abaixo do ponto em que o LM2596 mantém 5 V. Nessa situação, o sistema pode reiniciar antes do corte de descarga do BMS. A solução deve ser um limiar de desligamento acima da perda de regulação ou um conversor que mantenha 5 V até o limite seguro das células.

### Corrente, perdas e aquecimento

O valor “3 A” é a capacidade nominal do circuito integrado em condições de projeto, não uma garantia para qualquer placa HW-411. Indutor, diodo, capacitores, trilhas, ventilação e autenticidade do componente determinam a corrente contínua do módulo.

Na curva típica do LM2596 para saída de 5 V e carga de 3 A (p. 8), a eficiência fica aproximadamente entre 76% e 82%. Para entregar 15 W, isso representa cerca de 18,3 W a 19,7 W na entrada e **3,3 W a 4,7 W de perdas**, que precisam ser dissipados. Próximo de 6 V, a corrente de entrada também pode ultrapassar 3 A. Não é seguro aprovar o HW-411 para 3 A contínuos sem ensaio térmico.

A carga atual já apresentou *brownout* no ESP32 alimentado por USB quando Wi-Fi, LCD e GNSS estavam ativos. O 4G é ainda mais crítico: a documentação do A7670 indica pico de 2 A no barramento de 3,8 V e recomenda capacitância local. A placa adaptadora prevista recebe 5 V, mas seu regulador e sua corrente de entrada não estão identificados. Assim, não é possível somar com precisão o pico do 4G à carga da placa, nem afirmar que um único HW-411 é suficiente.

### Situação por configuração

| Configuração | Situação | Condição para aprovação |
|---|---|---|
| ESP32, LCD, GNSS e buzzer, sem 4G | Condicional | Medir a corrente e confirmar 5 V sem reinício em 8,4 V, 7,4 V, 6,5 V e no menor valor de uso. |
| Mesma carga perto de 6,0 V | Não validada | O LM2596 pode perder regulação; definir corte antecipado ou trocar a topologia. |
| Placa com A7670SA no J11 | Não aprovada | Identificar a placa 4G, medir o pico e validar conversor, fiação e capacitor; considerar alimentação separada. |
| HW-411 a 3 A contínuos | Não aprovada | Demonstrar estabilidade e temperatura dentro dos limites documentados do módulo. |

## Ensaio necessário para fechar a validação física

1. Ajustar a saída para 5,0 V sem a placa conectada e conferir a polaridade.
2. Alimentar o HW-411 por uma fonte com limite de corrente nos pontos de 8,4 V, 7,4 V, 6,5 V e 6,0 V.
3. Medir `VIN`, `IIN`, `VOUT` e `IOUT` no repouso, no boot, na transmissão Wi-Fi e, separadamente, na transmissão 4G.
4. Registrar a menor tensão de saída durante os picos com osciloscópio ou instrumento com captura de mínimo.
5. Manter a maior carga contínua prevista até a temperatura estabilizar e registrar a temperatura do CI, do diodo e do indutor.
6. Calcular `PIN = VIN × IIN`, `POUT = VOUT × IOUT`, perda `PIN − POUT` e eficiência `POUT / PIN`.
7. Aprovar somente se a saída permanecer entre 4,75 V e 5,25 V, não houver reinício ou desligamento térmico e todos os componentes permanecerem dentro dos limites de seus fabricantes.

O primeiro passo já produziu 7,8 V no pack e 5,0 V na saída, ambos sem carga. Os passos 2 a 7 continuam pendentes e são necessários para aprovar o regulador em operação real.

Se o HW-411 reprovar, a substituição deve aceitar toda a faixa útil do pack, fornecer a corrente contínua e transitória medida com margem e ter documentação térmica. Para o 4G, pode ser necessário um conversor dedicado.

## Encaminhamento para aquisição

- O carregador embarcado não precisa ser adquirido se já existir um carregador externo 2S adequado e o pack for carregado fora do dispositivo.
- Se não existir recarga externa apropriada, adquirir um módulo IP2326 identificado e configurado para as células ou um carregador 2S equivalente.
- Não comprar outro regulador apenas pelo rótulo de corrente. Primeiro medir as cargas. Se o HW-411 não cumprir o ensaio, adquirir um conversor documentado para a faixa e os picos medidos.

## Referências técnicas

- Injoinic. [IP2326 — carregador elevador para packs 2S/3S](https://datasheet.lcsc.com/datasheet/pdf/6aa3821340da5e73caf821c7fe4760e8.pdf). Configuração 2S e carga CC/CV nas pp. 8–9; tensão, corrente e balanceamento na p. 10.
- Texas Instruments. [LM2596 — 150-kHz 3-A Step-Down Voltage Regulator](https://www.ti.com/lit/ds/symlink/lm2596.pdf). Características elétricas nas pp. 6–7; curvas de eficiência e *dropout* na p. 8.
- SIMCom. [A7670 Series Hardware Design V1.03](https://www.simcom.com/product/A7670X.html). Alimentação, pico de corrente e capacitância local do módulo celular.
