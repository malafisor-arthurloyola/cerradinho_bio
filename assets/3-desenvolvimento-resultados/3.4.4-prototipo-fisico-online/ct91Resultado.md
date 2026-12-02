# CT91 — histerese com bateria real

Data da preparação: 02/12/2026.

## Resultado

**Não executado no protótipo físico.** O repositório não contém medição do pack, tensão de saída
do divisor, valor observado no GPIO34, captura de LCD/broker/dashboard nem vídeo desta execução.
Sem esses registros não é possível afirmar que a bateria real, o divisor e a calibração foram
validados.

A parte determinística foi implementada em teste host: a sequência
`26% → 19% → 20% → 25% → 19% → 26% → 19%` exige `BATERIA_BAIXA` somente na primeira queda
e na queda posterior ao rearme acima de 25%. Esse teste C++ não foi executado nesta estação,
que não possui compilador C/C++ nem PlatformIO. O mesmo roteiro pode ser reproduzido no trecho
broker–dashboard com `MQTT_BATTERY_CT91=1`. Esses testes não substituem a execução física.

## Pré-condições para concluir

1. Montar 100 kΩ entre a saída protegida do pack e o GPIO34 e 33 kΩ entre GPIO34 e GND.
2. Com o GPIO34 ainda desconectado, medir pack e saída do divisor, inclusive no máximo do pack;
   a saída deve permanecer abaixo de 3,3 V.
3. Gravar o ambiente `bancada-3botoes-bateria-real` e registrar, no mesmo ponto, tensão do pack,
   tensão do GPIO34, porcentagem no LCD e `status.bateria_pct`.
4. Executar toda a sequência do CT91 e contar os eventos `BATERIA_BAIXA` no broker/dashboard.
5. Gravar um vídeo contínuo e anexar o log MQTT/Serial. Substituir os pontos provisórios de
   6,0 V e 8,4 V pelos valores de calibração medidos, se necessário.

## Critério de aprovação

O CT91 será aprovado somente se houver um alerta na primeira queda abaixo de 20%, nenhum alerta
adicional entre 20% e 25% nem na queda subsequente, recuperação apenas acima de 25% e um segundo
alerta após nova queda. LCD, `status` e dashboard devem mostrar a mesma porcentagem.
