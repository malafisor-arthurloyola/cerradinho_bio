// Compila o caminho real protegido por POWER_MODE_ECONOMY com stubs do ESP32.
// O teste existe para impedir que os testes host cubram apenas o modo normal.
#include <cstdint>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 0
#define SWITCH_BUTTONS 1
#define SEAL_INPUT_ENABLED 0
#define SEAL_INPUT_BUTTON 0
#define POWER_MODE_ECONOMY 1
#include "../src/firmware/main.cpp"

// Este alvo representa exatamente os ambientes atuais do prototipo de 3 botoes. As assercoes
// evitam que a compilacao pare de expor as duas limitacoes fisicas auditadas: sem chave para
// cortar o GNSS e sem entrada local do lacre habilitada.
static_assert(Config::EconomyMode, "o teste precisa compilar o caminho de economia");
static_assert(!Config::GnssPowerControlAvailable,
              "o prototipo atual nao possui chave externa de alimentacao do GNSS");
static_assert(!Config::SealWakeEnabled,
              "o lacre permanece desabilitado ate a montagem fisica ser ensaiada");

FakeSerial Serial, Serial2;
FakeWiFi WiFi;
int gpio_get_level(gpio_num_t p) { return digitalRead(static_cast<int>(p)); }
int esp_reset_reason() { return 1; }
unsigned long millis() { return 1000; }
void delay(unsigned long) {}
void pinMode(int, int) {}
void digitalWrite(int, int) {}
int digitalRead(int) { return HIGH; }
int analogRead(int) { return 2048; }
void analogReadResolution(int) {}
void tone(int, unsigned int, unsigned long) {}
void noTone(int) {}
void noInterrupts() {}
void interrupts() {}
void attachInterrupt(int, void (*)(), int) {}
int digitalPinToInterrupt(int pin) { return pin; }

int main() { return 0; }
