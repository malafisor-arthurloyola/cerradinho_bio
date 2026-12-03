#include <cassert>
#include <cstdio>

#include "../include/battery_rules.h"

int main() {
  int packMilliVolts = -1;
  int pct = -1;

  // Divisor 100 kOhm / 33 kOhm: pontos calculados arredondados em milivolts.
  assert(batteryPackMilliVoltsFromDivider(1737, 100000, 33000, &packMilliVolts));
  assert(packMilliVolts >= 7000 && packMilliVolts <= 7002);
  assert(batteryPercentFromPackMilliVolts(packMilliVolts, 7000, 8400, &pct));
  assert(pct == 0);

  assert(batteryPackMilliVoltsFromDivider(1836, 100000, 33000, &packMilliVolts));
  assert(packMilliVolts >= 7399 && packMilliVolts <= 7401);
  assert(batteryPercentFromPackMilliVolts(packMilliVolts, 7000, 8400, &pct));
  assert(pct == 29);

  assert(batteryPackMilliVoltsFromDivider(2084, 100000, 33000, &packMilliVolts));
  assert(packMilliVolts >= 8399 && packMilliVolts <= 8401);
  assert(batteryPercentFromPackMilliVolts(packMilliVolts, 7000, 8400, &pct));
  assert(pct == 100);

  // Perfil real: 0 mV significa pack/divisor ausente. Nao pode virar 0% valido.
  assert(!batteryPackMilliVoltsFromDivider(0, 100000, 33000, &packMilliVolts));
  BatteryState missing{};
  batteryInit(&missing, 20, 25);
  assert(batteryUpdate(&missing, 0, -1) == BATTERY_EVENT_SENSOR_FAILURE);
  assert(batteryUpdate(&missing, 0, -1) == 0);
  assert(missing.failureSent && !missing.lowSent);

  // CT91: a faixa 20..25% nao repete o alerta; somente >25% rearma.
  BatteryState battery{};
  batteryInit(&battery, 20, 25);
  assert(batteryUpdate(&battery, 1000, 26) == 0);
  assert(batteryUpdate(&battery, 1000, 19) == BATTERY_EVENT_LOW);
  assert(batteryUpdate(&battery, 1000, 20) == 0);
  assert(batteryUpdate(&battery, 1000, 25) == 0);
  assert(batteryUpdate(&battery, 1000, 19) == 0);
  assert(batteryUpdate(&battery, 1000, 26) == 0);
  assert(batteryUpdate(&battery, 1000, 19) == BATTERY_EVENT_LOW);

  assert(!batteryPackMilliVoltsFromDivider(1000, 0, 33000, &packMilliVolts));
  assert(!batteryPercentFromPackMilliVolts(7000, 8400, 7000, &pct));

  std::puts("PASS: divisor 100k/33k, 0 mV como falha, escala 7,0..8,4 V e CT91 20/25%");
  return 0;
}
