// BATTERY_INPUT_ENABLED=0 (placa do grupo com o J5 vazio): o GPIO34 solto nao pode ser lido.
#include <cassert>
#include <cstdint>
#include <string>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#define BATTERY_INPUT_ENABLED 0
#include "../src/firmware/main.cpp"

FakeSerial Serial, Serial2;
FakeWiFi WiFi;
int gpio_get_level(gpio_num_t p) { return digitalRead(static_cast<int>(p)); }
int esp_reset_reason() { return 1; }
static uint32_t fakeMs = 1000;
static int adcReads = 0;
unsigned long millis() { return fakeMs; }
void delay(unsigned long value) { fakeMs += static_cast<uint32_t>(value); }
void pinMode(int, int) {}
void digitalWrite(int, int) {}
int digitalRead(int) { return HIGH; }
int analogRead(int) { ++adcReads; return 0; }  // 0 geraria SENSOR_BATERIA_FALHA se fosse lido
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

int main() {
  FakeNVS::reset();
  setup();
  mqtt.connectedState = true;
  for (int i = 0; i < 20; ++i) { fakeMs += Config::BatteryCheckMs; loop(); }

  assert(adcReads == 0);
  assert(batteryPct == -1);
  assert(!battery.failureSent && !battery.lowSent);
  assert(contains(baseRecord("TESTE").c_str(), "\"battery_sim_pct\":null"));
  publishMqttStatus();
  assert(!mqtt.published.empty() && contains(mqtt.published.back(), "\"bateria_pct\":null"));
  assert(contains(mqtt.published.back(), "\"bateria_sensor_ok\":null"));
  assert(contains(mqtt.published.back(), "\"bateria_origem\":null"));
  assert(contains(Serial.output, "[bateria] entrada desabilitada"));
  return 0;
}
