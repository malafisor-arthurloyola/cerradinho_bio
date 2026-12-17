// CT102: exercita a montagem integrada com entradas e transporte substituidos por dublês.
#include <algorithm>
#include <array>
#include <cassert>
#include <cstdio>
#include <cstring>
#include <string>

#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#define BATTERY_INPUT_ENABLED 1
#define SEAL_INPUT_ENABLED 1
#define SEAL_INPUT_BUTTON 0
#define PREVIOUS_BUTTON_PIN 4
#define BUZZER_PIN 13
#define LCD_SCL_PIN 22
#define STATUS_LED_PIN 18
#define ALERT_LED_PIN 26
#if BATTERY_SOURCE_REAL_DIVIDER
#define BATTERY_EMPTY_MV 7000
#define BATTERY_FULL_MV 8400
#endif
#include "../src/firmware/main.cpp"

FakeSerial Serial, Serial2;
FakeWiFi WiFi;
static uint32_t fakeMs = 1000;
static std::array<int, 40> inputs;
static std::array<int, 40> outputs;
static std::array<int, 40> modes;
// Cada par representa 26% ou 19%, usando escala bruta ou o divisor 100 kΩ / 33 kΩ.
static int rawAdc = 1065;
static int gpioMilliVolts = 1827;

int esp_reset_reason() { return 1; }
int gpio_get_level(gpio_num_t pin) { return digitalRead(static_cast<int>(pin)); }
unsigned long millis() { return fakeMs; }
void delay(unsigned long value) { fakeMs += static_cast<uint32_t>(value); }
void pinMode(int pin, int mode) { modes.at(pin) = mode; }
void digitalWrite(int pin, int value) { outputs.at(pin) = value; }
int digitalRead(int pin) { return inputs.at(pin); }
int analogRead(int pin) { assert(pin == Config::BatteryPin); return rawAdc; }
int analogReadMilliVolts(int pin) { assert(pin == Config::BatteryPin); return gpioMilliVolts; }
void analogReadResolution(int) {}
void analogSetPinAttenuation(int, int) {}
void noInterrupts() {}
void interrupts() {}
void attachInterrupt(int, void (*)(), int) {}
int digitalPinToInterrupt(int pin) { return pin; }

static void run(uint32_t ms) {
  for (uint32_t elapsed = 0; elapsed < ms; elapsed += 5) {
    fakeMs += 5;
    loop();
  }
}

static void press(int pin, uint32_t holdMs) {
  inputs.at(pin) = LOW;
  run(holdMs);
  inputs.at(pin) = HIGH;
  run(100);
}

static size_t sentEvents(const char *type) {
  const std::string match = std::string("\"type\":\"") + type + "\"";
  return std::count_if(mqtt.streamed.begin(), mqtt.streamed.end(), [&](const std::string &msg) {
    return msg.find(TopicEvento) == 0 && msg.find(match) != std::string::npos;
  });
}

static std::string lastStatus() {
  for (auto entry = mqtt.published.rbegin(); entry != mqtt.published.rend(); ++entry) {
    if (entry->find(std::string(TopicStatus) + " ") == 0) return *entry;
  }
  return {};
}

int main() {
  FakeNVS::reset();
  inputs.fill(HIGH);
  inputs.at(Config::SealPin) = LOW;
  WiFi.statusValue = WL_CONNECTED;
  setup();
  run(100);
  assert(modes.at(18) == OUTPUT && modes.at(26) == OUTPUT);
  assert(outputs.at(18) == HIGH && outputs.at(26) == LOW);
  assert(batteryPct == 26);

  const Screen initial = screens.current();
  const auto next = static_cast<Screen>((static_cast<unsigned>(initial) + 1) % ScreenCount);
  press(Config::NextButtonPin, 120);
  assert(screens.current() == next);
  press(Config::PreviousButtonPin, 120);
  assert(screens.current() == initial);

  // Um pulso menor que o debounce e uma abertura autorizada preservam o LED vermelho apagado.
  inputs.at(Config::SealPin) = HIGH;
  run(20);
  inputs.at(Config::SealPin) = LOW;
  run(100);
  assert(!stableSeal && outputs.at(26) == LOW && sentEvents("VIOLACAO_LACRE") == 0);

  const char *authorization = "{\"id\":\"ct102\",\"acao\":\"autorizar\"}";
  assert(mqtt.callback);
  auto buffer = std::string(authorization);
  mqtt.callback(const_cast<char *>(TopicCmd), reinterpret_cast<uint8_t *>(buffer.data()), buffer.size());
  inputs.at(Config::SealPin) = HIGH;
  run(130);
  assert(stableSeal && outputs.at(26) == LOW && !buzzerOn);
  assert(sentEvents("RETIRADA_AUTORIZADA") == 1);
  inputs.at(Config::SealPin) = LOW;
  run(130);

  // Violação e fechamento físicos durante a queda, com reenvio ao reconectar.
  WiFi.statusValue = 0;
  run(100);
  assert(!mqtt.connected() && outputs.at(18) == HIGH);
  inputs.at(Config::SealPin) = HIGH;
  run(130);
  assert(outputs.at(26) == HIGH && alarmActive && buzzerOn);
  assert(std::strcmp(shownTop, "VIOLACAO") == 0);
  assert(hasPending() && sentEvents("VIOLACAO_LACRE") == 0);
  inputs.at(Config::SealPin) = LOW;
  run(130);
  assert(outputs.at(26) == LOW && !buzzerOn);
  WiFi.statusValue = WL_CONNECTED;
  run(MqttRetryMs + 100);
  assert(mqtt.connected() && !hasPending());
  assert(sentEvents("VIOLACAO_LACRE") == 1 && sentEvents("LACRE_FECHADO") == 1);
  assert(lastStatus().find("\"lacre\":\"integro\"") != std::string::npos);
  assert(lastStatus().find("\"fila\":0") != std::string::npos);

  // Ambos os modos de ADC alimentam a mesma indicação do LCD e o mesmo status MQTT.
  rawAdc = 778;
  gpioMilliVolts = 1803;
  run(MqttStatusMinMs + Config::BatteryCheckMs);
  for (unsigned turns = 0; screens.current() != Screen::Battery && turns < ScreenCount; ++turns) {
    press(Config::NextButtonPin, 120);
  }
  run(100);
  assert(screens.current() == Screen::Battery && std::strcmp(shownTop, "Bateria: 19%") == 0);
  assert(sentEvents("BATERIA_BAIXA") == 1);
  assert(lastStatus().find("\"bateria_pct\":19") != std::string::npos);

  press(Config::PowerSwitchPin, Config::LongPressMs + 100);
  assert(!poweredOn && outputs.at(18) == LOW && outputs.at(26) == LOW);
  std::printf("PASS: CT102 host, ADC %s, dois LEDs, dois botões, LCD, lacre e reenvio MQTT\n",
              Config::BatterySourceRealDivider ? "divisor" : "potenciômetro");
}
