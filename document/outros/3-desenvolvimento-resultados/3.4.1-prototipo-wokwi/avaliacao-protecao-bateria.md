# Avaliação da proteção da bateria 2S

**Data da avaliação:** 30/11/2026
**Decisão:** o BMS 2S é obrigatório na arquitetura atual; não montar, carregar ou operar o pack sem uma proteção identificada e compatível.

## Conjunto avaliado

A placa v17 recebe em J8 a saída `P+` e `P−` de um BMS externo. O conjunto previsto usa duas células 18650 em série, carregador IP2326 configurado para 2S e regulador LM2596 ajustado para 5 V. O KiCad e o README já tratam J8 como entrada de uma bateria protegida.

Há duas lacunas de identificação:

- a lista de materiais informa apenas “bateria 18650”, sem fabricante, modelo, capacidade ou ficha técnica;
- o BMS aparece como módulo genérico “2S 20 A”, sem fabricante, código do circuito integrado, limiares, pinout documentado ou informação de balanceamento.

O modelo 3D citava células Samsung ICR18650-22P, mas essa representação não comprova quais células físicas serão usadas. Enquanto a marcação das células não for registrada e comparada com uma ficha técnica, elas devem ser tratadas como células sem proteção eletrônica individual comprovada.

## Funções que não podem ser removidas

| Risco | Função exigida do conjunto de proteção | Consequência de retirar o BMS |
|---|---|---|
| Sobrecarga | Medir cada célula e interromper a carga quando uma delas ultrapassar o limiar permitido. | A tensão total do pack pode parecer aceitável enquanto uma célula excede o limite. O carregador controla a carga normal, mas não substitui a proteção de falha por célula. |
| Descarga excessiva | Interromper a descarga quando qualquer célula cair abaixo do limiar. | O LM2596 regula a saída de 5 V, mas não mede cada célula nem garante corte antes da subtensão. |
| Sobrecorrente | Abrir o caminho de carga ou descarga após corrente acima do limite e do tempo especificados. | Fiação, suporte, células e placa podem aquecer além do previsto. A corrente comercial “20 A” precisa ser confirmada, não presumida. |
| Curto-circuito | Detectar a elevação rápida de corrente e desligar os MOSFETs de proteção. | As células ficam limitadas principalmente pela resistência interna e pela fiação, com risco de aquecimento intenso. |
| Desbalanceamento | Medir as duas células separadamente; declarar se há balanceamento e como ele funciona. | Medir somente os 7,4 V nominais do pack esconde uma célula alta e outra baixa. Um BMS que protege pode não balancear. |

Proteção, carga e regulação são funções diferentes:

- o **BMS** supervisiona as células e interrompe condições anormais;
- o **carregador** aplica o perfil de carga normal do pack;
- o **LM2596** reduz a tensão do pack para a alimentação de 5 V da placa.

Retirar o carregador embarcado pode ser estudado separadamente, desde que exista recarga externa apropriada. Retirar o BMS não é uma alternativa segura com as informações disponíveis.

## Proteção interna das células

Não há foto, marcação ou ficha das células físicas no repositório. Portanto, a presença de proteção interna não foi verificada. Mesmo que cada célula possua uma placa individual, isso não demonstra, por si só, supervisão coordenada, balanceamento ou compatibilidade do pack 2S com o carregador. A dispensa de um BMS separado só pode ser reconsiderada se o fornecedor documentar o conjunto completo como um pack 2S protegido e compatível com a aplicação.

Se as células forem realmente Samsung ICR18650-22P, a especificação de produto da Samsung SDI define carga CC-CV até 4,2 V por célula e descarga até 2,75 V, mas essa ficha não substitui a identificação das unidades físicas nem um circuito de proteção do pack.

## Requisitos mínimos para o BMS

Antes de energizar J8, registrar e conferir:

1. fabricante, modelo e datasheet do módulo ou do circuito integrado;
2. pinout de `B+`, `BM`, `B−`, `P+` e `P−`, incluindo porta comum ou separada para carga;
3. limiar e atraso de sobretensão e subtensão de cada célula;
4. limiar e atraso de sobrecorrente de carga, descarga e curto-circuito;
5. corrente contínua compatível com o consumo medido e com os picos previstos;
6. presença ou ausência de balanceamento e respectivo limiar/corrente;
7. compatibilidade com a química e a ficha técnica das células escolhidas.

A documentação da ABLIC para o S-8252, um exemplo de protetor para duas células em série, mostra que proteção 2S envolve medição individual de sobretensão e subtensão, detecção de sobrecorrente e curto e controle separado dos caminhos de carga e descarga. A Texas Instruments apresenta balanceamento automático como uma função explícita em dispositivos próprios para packs 2S, o que confirma que “possuir BMS” não permite presumir balanceamento.

## Encaminhamento para aquisição

O componente é necessário. Solicitar ao responsável pela aquisição, antes da montagem, **um BMS 2S com modelo ou CI identificável e datasheet**, adequado às células escolhidas e com as proteções listadas acima. Se o módulo disponível não declarar balanceamento, confirmar também a estratégia de balanceamento ou recarga do pack. A solicitação deve incluir a identificação exata das duas células.

Até essa confirmação, manter as células fora do suporte ou eletricamente desconectadas, não pontear o BMS e não ligar o pack diretamente a J8.

## Referências técnicas

- ABLIC. [S-8252 Series — Battery Protection IC for 2-serial-cell Pack](https://www.ablic.com/en/semicon/datasheets/power-management-ic/lithium-ion-battery-protection-ic/s-8252/). Funções de sobretensão, subtensão, sobrecorrente e curto para packs 2S.
- Texas Instruments. [BQ29209 — Voltage Protection with Automatic Cell Balance for 2-Series Cell Li-Ion Batteries](https://www.ti.com/product/BQ29209). Exemplo de balanceamento declarado como função específica.
- Samsung SDI. [Specification of Product for ICR18650-22P](https://www.makspower.hr/wp-content/uploads/2022/06/samsung-18650-22p-specifications.pdf). Documento de fabricante reproduzido por distribuidor; usar somente se a marcação das células físicas confirmar esse modelo.
