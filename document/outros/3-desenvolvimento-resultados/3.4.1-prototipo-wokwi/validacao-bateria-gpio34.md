# Validação lógica da bateria no GPIO34

## Escopo

Esta validação cobre o contrato de software do protótipo: o potenciômetro ligado ao GPIO34 simula uma entrada analógica entre 0 e 3,3 V. O GPIO34 pertence ao ADC1 do ESP32 e, por isso, pode ser lido enquanto o Wi-Fi está ativo.

O resultado não comprova a leitura elétrica de uma bateria 2S. A bateria física não pode ser ligada diretamente ao GPIO34: ela requer divisor de tensão dimensionado, medição com multímetro e calibração própria. Também não se deve interpretar a escala linear do potenciômetro como curva de descarga de células reais.

## Contrato implementado

O firmware obtém 16 amostras consecutivas, rejeita qualquer valor fora da faixa de 12 bits, calcula uma média e converte o mesmo valor consolidado para percentual. Essa única porcentagem armazenada alimenta o LCD, o status MQTT e os registros de diagnóstico; nenhuma dessas saídas faz uma segunda leitura independente.

A conversão usa arredondamento ao inteiro mais próximo:

```text
percentual = arredondar(adc_médio × 100 / 4095)
```

| Entrada ADC consolidada | Percentual esperado | LCD | `status.bateria_pct` |
|---:|---:|---|---:|
| 0 | inválido | `sensor com falha` | `null` |
| 819 | 20% | `Bateria: 20%` | 20 |
| 4095 | 100% | `Bateria: 100%` | 100 |

Pela RN10 vigente, ADC zero representa falha do sensor, não bateria vazia: o LCD informa `sensor com falha`, `bateria_pct` passa a `null` e `bateria_sensor_ok` passa a `false`. Leituras fora de `0..4095`, usadas apenas em testes defensivos porque o `analogRead` de 12 bits não as produz, recebem o mesmo tratamento. Assim, o último percentual válido não é reapresentado como se fosse uma medição atual.

O status também publica `bateria_origem: "potenciometro_gpio34"`. Esse campo impede que a simulação de bancada seja confundida com a futura leitura da bateria física.

## Verificação reproduzível

O teste `src/firmware/tests/firmware_battery_contract_tests.cpp` inclui o firmware real com periféricos substituídos por simuladores de host. Ele verifica:

- exatamente 16 leituras por atualização, sem nova amostragem ao montar LCD ou MQTT;
- igualdade em 0% arredondado a partir de ADC bruto maior que zero, 20% e 100% entre o valor calculado, o LCD e o status MQTT;
- sinalização de origem e validade no status;
- falha defensiva como `null`, sem reutilizar a porcentagem anterior.

O teste faz parte do comando único:

```bash
bash src/scripts/verify-host.sh
```

O cenário Wokwi `src/firmware/tests/wokwi-ci/ct12-13-23-bateria.yaml` também percorre os limites de 0%, 20% e 100%, além dos pontos de alerta e rearme.

## Limites da evidência

O contrato atual reserva 0 V ao diagnóstico de falha, coerente com o pack 2S, que não deve produzir essa tensão durante a faixa útil. A validação da bateria real ainda deve definir o divisor, a faixa útil, tolerâncias, diagnóstico de circuito aberto e a relação entre tensão e estado de carga antes de substituir a origem simulada.
