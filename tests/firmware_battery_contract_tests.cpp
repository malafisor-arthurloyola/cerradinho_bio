// Contrato da bateria simulada: uma leitura no GPIO34 alimenta LCD e status MQTT.
#include <cassert>
#include <cstdio>
#include <cstdint>
#include <cstring>
#include <string>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#define BATTERY_INPUT_ENABLED 1
#include "../src/firmware/main.cpp"

FakeSerial Serial, Serial2;
FakeWiFi WiFi;
int gpio_get_level(gpio_num_t pin) { return digitalRead(static_cast<int>(pin)); }
int esp_reset_reason() { return 1; }
static uint32_t fakeMs = 1000;
static int fakePins[64] = {};
static int fakeAdc = 2048;
static int analogReads = 0;
unsigned long millis() { return fakeMs; }
void delay(unsigned long value) { fakeMs += static_cast<uint32_t>(value); }
void pinMode(int, int) {}
void digitalWrite(int, int) {}
int digitalRead(int pin) { return pin >= 0 && pin < 64 ? fakePins[pin] : 0; }
int analogRead(int) { ++analogReads; return fakeAdc; }
void analogReadResolution(int) {}
void tone(int, unsigned int, unsigned long) {}
void noTone(int) {}
void noInterrupts() {}
void interrupts() {}
void attachInterrupt(int, void (*)(), int) {}
int digitalPinToInterrupt(int pin) { return pin; }

static bool contains(const std::string &text, const char *part) {
  return text.find(part) != std::string::npos;
}

static void readAndPublish(int raw, int expectedPct) {
  fakeAdc = raw;
  analogReads = 0;
  batteryInit(&battery, Config::BatteryLowPct, Config::BatteryRecoverPct);
  fakeMs += Config::BatteryCheckMs;
  readBattery(fakeMs);
  assert(analogReads == 16);  // nenhuma segunda leitura pode divergir do valor apresentado
  assert(batteryReadingValid && batteryPct == expectedPct);

  screens.show(Screen::Battery);
  poweredOn = true;
  lcdLit = true;
  lastInteractionAt = fakeMs;
  updateDisplay(fakeMs, clockMs());
  char expectedLcd[17];
  std::snprintf(expectedLcd, sizeof(expectedLcd), "Bateria: %d%%", expectedPct);
  assert(std::strcmp(shownTop, expectedLcd) == 0);

  mqtt.published.clear();
  publishMqttStatus();
  assert(!mqtt.published.empty());
  const std::string &status = mqtt.published.back();
  const std::string expectedJson = "\"bateria_pct\":" + std::to_string(expectedPct);
  assert(contains(status, TopicStatus));
  assert(contains(status, expectedJson.c_str()));
  assert(contains(status, "\"bateria_sensor_ok\":true"));
  assert(contains(status, "\"bateria_origem\":\"potenciometro_gpio34\""));
}

static void readTransition(int raw, int expectedPct, bool expectedLowSent) {
  fakeAdc = raw;
  analogReads = 0;
  fakeMs += Config::BatteryCheckMs;
  readBattery(fakeMs);
  assert(analogReads == 16);
  assert(batteryReadingValid && batteryPct == expectedPct);
  assert(battery.lowSent == expectedLowSent);

  screens.show(Screen::Battery);
  poweredOn = true;
  lcdLit = true;
  updateDisplay(fakeMs, clockMs());
  char expectedLcd[17];
  std::snprintf(expectedLcd, sizeof(expectedLcd), "Bateria: %d%%", expectedPct);
  assert(std::strcmp(shownTop, expectedLcd) == 0);

  mqtt.published.clear();
  publishMqttStatus();
  const std::string expectedJson = "\"bateria_pct\":" + std::to_string(expectedPct);
  assert(!mqtt.published.empty() && contains(mqtt.published.back(), expectedJson.c_str()));
}

int main() {
  FakeNVS::reset();
  for (int &pin : fakePins) pin = HIGH;
  setup();
  mqtt.connectedState = true;

  // Percentual arredondado para 0% ainda e valido quando o ADC bruto e maior que zero.
  readAndPublish(1, 0);
  readAndPublish(819, 20);
  readAndPublish(4095, 100);

  // CT91: o filtro visual nao pode divergir da trava. Em 25 -> 19 a trava
  // continua ativa; em 25 -> 26 ela rearma e LCD/status precisam mostrar 26%.
  batteryInit(&battery, Config::BatteryLowPct, Config::BatteryRecoverPct);
  batteryPct = 25;
  batteryReadingValid = true;
  battery.lowSent = true;
  readTransition(778, 19, true);
  batteryPct = 25;
  readTransition(1065, 26, false);

  // Leitura invalida nao reaproveita a porcentagem anterior como se fosse uma medida atual.
  fakeAdc = 0;
  analogReads = 0;
  batteryInit(&battery, Config::BatteryLowPct, Config::BatteryRecoverPct);
  fakeMs += Config::BatteryCheckMs;
  readBattery(fakeMs);
  assert(analogReads == 16 && !batteryReadingValid && battery.failureSent);
  screens.show(Screen::Battery);
  lastInteractionAt = fakeMs;
  updateDisplay(fakeMs, clockMs());
  assert(std::strcmp(shownTop, "Bateria") == 0);
  assert(std::strcmp(shownBottom, "sensor com falha") == 0);

  mqtt.published.clear();
  publishMqttStatus();
  assert(!mqtt.published.empty());
  const std::string &invalidStatus = mqtt.published.back();
  assert(contains(invalidStatus, "\"bateria_pct\":null"));
  assert(contains(invalidStatus, "\"bateria_sensor_ok\":false"));

  std::puts("PASS: GPIO34 alinha LCD/MQTT em 25->19 e 25->26; ADC zero vira falha e null");
  return 0;
}
