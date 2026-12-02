// Lacre como anel (ambiente bancada-3botoes-anel): laco de fio entre GPIO27 e GND.
// Anel inteiro = LOW = fechado; romper = HIGH = abertura. O comando MQTT `lacre` e recusado.
#include <cassert>
#include <cstdint>
#include <cstdio>
#include <string>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#define SEAL_INPUT_ENABLED 1
#define SEAL_INPUT_BUTTON 0
#include "../src/firmware/main.cpp"
FakeSerial Serial, Serial2;
FakeWiFi WiFi;
int esp_reset_reason() { return 1; }
static uint32_t fakeMs = 1000;
static int fakePins[64] = {};
int gpio_get_level(gpio_num_t p) { return digitalRead(static_cast<int>(p)); }
unsigned long millis() { return fakeMs; }
void delay(unsigned long v) { fakeMs += static_cast<uint32_t>(v); }
void pinMode(int, int) {}
void digitalWrite(int, int) {}
int digitalRead(int p) { return p >= 0 && p < 64 ? fakePins[p] : 0; }
int analogRead(int) { return 2048; }
void analogReadResolution(int) {}
void tone(int, unsigned int, unsigned long) {}
void noTone(int) {}
void noInterrupts() {}
void interrupts() {}
void attachInterrupt(int, void (*)(), int) {}
int digitalPinToInterrupt(int p) { return p; }
static void run(uint32_t ms) { for (uint32_t i = 0; i < ms; i += 5) { fakeMs += 5; loop(); } }
static bool contains(const std::string &text, const char *part) { return text.find(part) != std::string::npos; }
int main() {
  static_assert(!Config::SealIsButton, "anel e entrada de nivel, nao botao");
  FakeNVS::reset();
  for (int &pin : fakePins) pin = HIGH;
  fakePins[Config::SealPin] = LOW;  // anel inteiro
  setup();
  run(200);
  assert(!stableSeal && !seal.violated);

  // Pulso de 20 ms (fio mexendo) nao passa no debounce de 60 ms.
  fakePins[Config::SealPin] = HIGH; run(20); fakePins[Config::SealPin] = LOW; run(200);
  assert(!stableSeal && !seal.violated);

  // Romper o anel: violacao registrada e publicada; o nivel alto continua, sem alternar.
  Serial.output.clear();
  fakePins[Config::SealPin] = HIGH;
  run(150);
  assert(stableSeal && seal.violated);
  assert(contains(Serial.output, "\"type\":\"VIOLACAO_LACRE\""));
  assert(alarmActive && buzzerOn && std::strcmp(shownTop, "VIOLACAO") == 0);
  run(1000);
  assert(stableSeal);

  // O dashboard nao simula o lacre quando ele e fisico.
  Serial.output.clear();
  const char *command = "{\"id\":\"l1\",\"acao\":\"lacre\",\"valor\":\"fechado\"}";
  handleDashboardCommand(command, std::strlen(command));
  assert(contains(Serial.output, "\"ok\":false,\"erro\":\"lacre_fisico\""));
  assert(stableSeal);

  // Recolocar o anel fecha o lacre.
  Serial.output.clear();
  fakePins[Config::SealPin] = LOW;
  run(150);
  assert(!stableSeal);
  assert(contains(Serial.output, "\"type\":\"LACRE_FECHADO\""));
  assert(!alarmActive && !buzzerOn);  // recolocar o anel cala o buzzer
  std::puts("PASS: lacre como anel (debounce, violacao, fechamento e recusa do comando lacre)");
}
