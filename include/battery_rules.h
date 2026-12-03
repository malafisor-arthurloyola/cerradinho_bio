#pragma once
#include <stdbool.h>
#include <stdint.h>

// Bateria: RF019, RF027; RN10; CT12-CT13. Alerta abaixo de lowPct, rearma acima
// de recoverPct; leitura zero do ADC e falha do sensor, nao bateria vazia.

enum {
  BATTERY_ADC_MAX = 4095,
  BATTERY_EVENT_LOW = 1u << 0,           // BATERIA_BAIXA
  BATTERY_EVENT_SENSOR_FAILURE = 1u << 1 // SENSOR_BATERIA_FALHA
};

typedef struct {
  uint8_t lowPct;
  uint8_t recoverPct;
  bool lowSent;
  bool failureSent;
} BatteryState;

// Comeca sem alerta enviado, com os limiares de alerta e de rearme.
static inline void batteryInit(BatteryState *battery, uint8_t lowPct, uint8_t recoverPct) {
  battery->lowPct = lowPct;
  battery->recoverPct = recoverPct;
  battery->lowSent = false;
  battery->failureSent = false;
}

// Converte uma leitura nao nula do ADC1 de 12 bits para 0..100%. Zero indica
// entrada em GND/desconectada no contrato atual e e tratado como falha pela RN10.
static inline bool batteryPercentFromAdc(int rawAdc, int *pct) {
  if (!pct || rawAdc <= 0 || rawAdc > BATTERY_ADC_MAX) return false;
  *pct = (int)(((int64_t)rawAdc * 100 + BATTERY_ADC_MAX / 2) / BATTERY_ADC_MAX);
  return true;
}

// Desfaz o divisor resistivo. As entradas e a saida usam milivolts para manter a
// regra independente da API Arduino e permitir testes no computador. Zero mV
// representa ausencia do pack/sinal e deve ser tratado como falha, nao como 0%.
static inline bool batteryPackMilliVoltsFromDivider(int gpioMilliVolts, int resistorTopOhms,
                                                     int resistorBottomOhms,
                                                     int *packMilliVolts) {
  if (!packMilliVolts || gpioMilliVolts <= 0 || resistorTopOhms <= 0 ||
      resistorBottomOhms <= 0) return false;
  const int64_t numerator = (int64_t)gpioMilliVolts *
                            (resistorTopOhms + resistorBottomOhms);
  *packMilliVolts = (int)((numerator + resistorBottomOhms / 2) / resistorBottomOhms);
  return true;
}

// Conversao linear provisoria entre os pontos de calibracao configurados. Ela e
// adequada ao ensaio de limiares, mas nao representa a curva real de estado de
// carga de uma celula Li-ion; os pontos precisam ser substituidos pelos medidos.
static inline bool batteryPercentFromPackMilliVolts(int packMilliVolts, int emptyMilliVolts,
                                                     int fullMilliVolts, int *pct) {
  if (!pct || emptyMilliVolts < 0 || fullMilliVolts <= emptyMilliVolts ||
      packMilliVolts < 0) return false;
  if (packMilliVolts <= emptyMilliVolts) {
    *pct = 0;
    return true;
  }
  if (packMilliVolts >= fullMilliVolts) {
    *pct = 100;
    return true;
  }
  const int range = fullMilliVolts - emptyMilliVolts;
  *pct = (int)(((int64_t)(packMilliVolts - emptyMilliVolts) * 100 + range / 2) / range);
  return true;
}

// Devolve o evento da leitura: falha com ADC zero, ou alerta uma vez ate rearmar.
static inline unsigned batteryUpdate(BatteryState *battery, int rawAdc, int pct) {
  if (rawAdc == 0) {
    if (battery->failureSent) return 0;
    battery->failureSent = true;
    return BATTERY_EVENT_SENSOR_FAILURE;
  }
  battery->failureSent = false;
  if (pct > battery->recoverPct) battery->lowSent = false;
  if (pct < battery->lowPct && !battery->lowSent) {
    battery->lowSent = true;
    return BATTERY_EVENT_LOW;
  }
  return 0;
}
