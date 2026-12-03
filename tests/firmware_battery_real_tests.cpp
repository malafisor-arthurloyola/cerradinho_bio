// Perfil real do GPIO34: 0 mV representa pack/divisor ausente e nunca 0% valido.
#include <cassert>
#include <cstdint>
#include <string>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#define BATTERY_INPUT_ENABLED 1
#define BATTERY_SOURCE_REAL_DIVIDER 1
#define BATTERY_EMPTY_MV 7000
#define BATTERY_FULL_MV 8400
#include "../src/firmware/main.cpp"

FakeSerial Serial, Serial2;
FakeWiFi WiFi;
int gpio_get_level(gpio_num_t pin) { return digitalRead(static_cast<int>(pin)); }
int esp_reset_reason() { return 1; }
static uint32_t fakeMs = 1000;
static int fakeMilliVolts = 0;
static int milliVoltReads = 0;
static int fakePins[64] = {};
unsigned long millis() { return fakeMs; }
void delay(unsigned long value) { fakeMs += static_cast<uint32_t>(value); }
void pinMode(int, int) {}
void digitalWrite(int, int) {}
int digitalRead(int pin) { return pin >= 0 && pin < 64 ? fakePins[pin] : 0; }
int analogRead(int) { return 0; }
int analogReadMilliVolts(int) { ++milliVoltReads; return fakeMilliVolts; }
void analogReadResolution(int) {}
void analogSetPinAttenuation(int, int) {}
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
  for (int &pin : fakePins) pin = HIGH;
  setup();
  mqtt.connectedState = true;

  milliVoltReads = 0;
  fakeMs += Config::BatteryCheckMs;
  readBattery(fakeMs);
  assert(milliVoltReads == 16);
  assert(!batteryReadingValid && battery.failureSent && !battery.lowSent);

  mqtt.published.clear();
  publishMqttStatus();
  assert(!mqtt.published.empty());
  const std::string &status = mqtt.published.back();
  assert(contains(status, "\"bateria_pct\":null"));
  assert(contains(status, "\"bateria_sensor_ok\":false"));
  assert(contains(status, "\"bateria_origem\":\"divisor_gpio34\""));
  assert(contains(Serial.output, "SENSOR_BATERIA_FALHA"));

  return 0;
}
