#pragma once
#include <stdint.h>

#ifndef DEMO_MODE
#define DEMO_MODE 1
#endif

// 1 no ambiente bancada: lacre, rede e ON/OFF sao botoes de toque, nao chaves deslizantes.
#ifndef SWITCH_BUTTONS
#define SWITCH_BUTTONS 0
#endif

// Entrada local do lacre. As bancadas legadas usam um botao que alterna o estado;
// o prototipo de 3 botoes nao tem esse botao e simula o lacre pelo dashboard.
// O suporte ao contato no GPIO27/ext0 permanece disponivel, mas deve ficar
// desabilitado nos ambientes do prototipo enquanto o lacre for so simulado.
#ifndef SEAL_INPUT_ENABLED
#define SEAL_INPUT_ENABLED 1
#endif
// Entrada da bateria no GPIO34. Na placa do grupo o J5 (potenciometro) fica vazio e o
// GPIO34 nao tem pull-up/pull-down interno: solto, ele flutua e daria leituras aleatorias.
// Com 0, o firmware nao le o ADC, nao emite alertas de bateria e publica a bateria como null.
#ifndef BATTERY_INPUT_ENABLED
#define BATTERY_INPUT_ENABLED 1
#endif
// 0 = potenciometro 0..3,3 V; 1 = pack real por divisor resistivo. O modo real
// so deve ser ligado depois da conferencia do no do GPIO34 com multimetro.
#ifndef BATTERY_SOURCE_REAL_DIVIDER
#define BATTERY_SOURCE_REAL_DIVIDER 0
#endif
#ifndef BATTERY_DIVIDER_TOP_OHMS
#define BATTERY_DIVIDER_TOP_OHMS 100000
#endif
#ifndef BATTERY_DIVIDER_BOTTOM_OHMS
#define BATTERY_DIVIDER_BOTTOM_OHMS 33000
#endif
#ifndef BATTERY_EMPTY_MV
#define BATTERY_EMPTY_MV 7000
#endif
#ifndef BATTERY_FULL_MV
#define BATTERY_FULL_MV 8400
#endif
#ifndef BATTERY_GPIO_MAX_MV
#define BATTERY_GPIO_MAX_MV 3100
#endif
#ifndef SEAL_INPUT_BUTTON
#define SEAL_INPUT_BUTTON SWITCH_BUTTONS
#endif

// secrets.h (ignorado pelo Git; modelo em secrets.example.h) traz Wi-Fi e broker MQTT.
// MQTT so liga com secrets.h e PubSubClient presentes; os testes em computador e o
// Wokwi sem secrets.h continuam sem rede real.
#if defined(GUARA_HOST_INTEGRATION)
// Nos testes host, permite que o `secrets.h` falso do primeiro -I tenha precedencia sobre o
// arquivo local real que fica ao lado deste header.
#include <secrets.h>
#elif __has_include("secrets.h")
#include "secrets.h"
#endif
#if __has_include("secrets.h") && __has_include(<PubSubClient.h>)
#define MQTT_ENABLED 1
#else
#define MQTT_ENABLED 0
#endif

#if __has_include("config.local.h")
#include "config.local.h"
#endif

// Modo de energia (card #153). Use os ambientes do PlatformIO para que modo, escala do ciclo e
// pinagem mudem juntos: `economia-3botoes` ou `economia-3botoes-diario`.
// 0 = normal/bancada: tudo sempre ligado, como antes (padrao, usado em testes e na demonstracao).
// 1 = economia: deep sleep entre janelas; Wi-Fi/MQTT so ligam dentro da janela. O GNSS so
// acompanha esse ciclo quando GNSS_POWER_PIN controla uma chave externa; com -1 ele continua
// alimentado durante o sono, mesmo que o ESP32 esteja em deep sleep.
// Nao definir isoladamente em secrets.h: um ambiente DEMO_MODE=1 usaria a escala errada do ciclo.
#ifndef POWER_MODE_ECONOMY
#define POWER_MODE_ECONOMY 0
#endif
// Janelas periodicas por dia (producao: 1; 2 = a cada 12 h). Ignorado se ECONOMY_WAKE_INTERVAL_S > 0.
#ifndef ECONOMY_WINDOWS_PER_DAY
#define ECONOMY_WINDOWS_PER_DAY 1
#endif
// Intervalo entre janelas em segundos; 0 = 86400 / ECONOMY_WINDOWS_PER_DAY. Teste: 60 a 120.
#ifndef ECONOMY_WAKE_INTERVAL_S
#define ECONOMY_WAKE_INTERVAL_S 0
#endif
// Checagem rapida de comando (so Wi-Fi/MQTT, sem GNSS) a cada N segundos; 0 = desligada (padrao).
#ifndef ECONOMY_CHECK_INTERVAL_S
#define ECONOMY_CHECK_INTERVAL_S 0
#endif
// Intervalo por proximidade das cercas (card #269), so com viagem em andamento (comando `cercas`).
// Os intervalos nunca passam do intervalo padrao acima. PENDENTE DE VALIDACAO (consumo nao medido).
#ifndef ECONOMY_NEAR_INTERVAL_S
#define ECONOMY_NEAR_INTERVAL_S 300
#endif
#ifndef ECONOMY_NEAR_MARGIN_M
#define ECONOMY_NEAR_MARGIN_M 1000
#endif
#ifndef ECONOMY_TRANSIT_INTERVAL_S
#define ECONOMY_TRANSIT_INTERVAL_S 3600
#endif
#ifndef ECONOMY_TRANSIT_HOLD_S
#define ECONOMY_TRANSIT_HOLD_S 21600
#endif
// Limites da janela (PENDENTE DE VALIDACAO com o parceiro e no CT26/CT28).
#ifndef ECONOMY_GNSS_TIMEOUT_S
#define ECONOMY_GNSS_TIMEOUT_S 90
#endif
#ifndef ECONOMY_NETWORK_TIMEOUT_S
#define ECONOMY_NETWORK_TIMEOUT_S 60
#endif
// Pino que liga a alimentacao do GNSS (chave externa). -1 = sem chave: o modulo fica alimentado
// durante o sono e so o ESP32 dorme (o prototipo atual nao tem essa chave).
#ifndef GNSS_POWER_PIN
#define GNSS_POWER_PIN -1
#endif

// Modo normal: intervalo do `status` periodico e da leitura do GNSS no ciclo acelerado (DEMO_MODE=1).
// O MODO DE TESTE (ambiente `teste-rapido`) usa 10000 nos dois.
#ifndef MQTT_STATUS_INTERVAL_MS
#define MQTT_STATUS_INTERVAL_MS 60000
#endif
#ifndef DEMO_SAMPLE_INTERVAL_MS
#define DEMO_SAMPLE_INTERVAL_MS 30000
#endif

// Padrao: broker local (EMQX no Docker), porta 1883, sem TLS. MQTT_TLS 1 = EMQX Cloud (8883).
#ifndef MQTT_TLS
#define MQTT_TLS 0
#endif

// Pinagem padrao = montagem alternada da bancada (secao 3.4.2). Todos os pinos podem ser trocados
// por -D. O diagrama do Wokwi (demo e weekly) usa esta mesma pinagem.
#ifndef LCD_SDA_PIN
#define LCD_SDA_PIN 21
#endif
#ifndef LCD_SCL_PIN
#define LCD_SCL_PIN 23
#endif
// Nome do dispositivo nos topicos (guaratracking/<nome>/status, evento, online, cmd, cmd/resposta).
// Deve ser um texto literal; cada ESP32 que compartilha o broker pode usar um nome proprio.
#ifndef MQTT_DEVICE_ID
#define MQTT_DEVICE_ID "prototipo-001"
#endif

// Identificador do cliente no broker: deve ser unico por ESP32. Vazio = guaratracking-<DeviceId>.
#ifndef MQTT_CLIENT_ID
#define MQTT_CLIENT_ID ""
#endif
#ifndef NETWORK_SWITCH_PIN
#define NETWORK_SWITCH_PIN 16
#endif
// Demais pinos da montagem alternada. Pinos de boot: GPIO5 (CICLO), GPIO12 (buzzer) e GPIO15
// (AUTORIZAR); nao segure CICLO nem AUTORIZAR ao ligar e nada pode puxar o GPIO12 para 3,3 V.
#ifndef GPS_RX_PIN
#define GPS_RX_PIN 36
#endif
#ifndef PREVIOUS_BUTTON_PIN
#define PREVIOUS_BUTTON_PIN 32
#endif
#ifndef BUZZER_PIN
#define BUZZER_PIN 12
#endif
// Saidas opcionais para ensaio de bancada; -1 mantem as montagens existentes.
#ifndef STATUS_LED_PIN
#define STATUS_LED_PIN -1
#endif
#ifndef ALERT_LED_PIN
#define ALERT_LED_PIN -1
#endif
#ifndef AUTHORIZE_BUTTON_PIN
#define AUTHORIZE_BUTTON_PIN 15
#endif
#ifndef CYCLE_BUTTON_PIN
#define CYCLE_BUTTON_PIN 5
#endif

// Prefixo de todos os topicos do contrato MQTT (secao 3.4.3 do Artefato 8).
#define MQTT_TOPIC_PREFIX "guaratracking/" MQTT_DEVICE_ID "/"

#ifndef TRACKER_WIFI_SSID
#define TRACKER_WIFI_SSID "Wokwi-GUEST"
#endif
#ifndef TRACKER_WIFI_PASSWORD
#define TRACKER_WIFI_PASSWORD ""
#endif

namespace Config {
// Funcao de cada pino. Os valores que vem de *_PIN mudam com a montagem (ver platformio.ini).
constexpr int GpsRx = GPS_RX_PIN;  // Recebe os dados de posicao: ligado ao TX do modulo GNSS.
constexpr int GpsTx = 17;          // Envia ao RX do modulo GNSS; na placa do grupo esse fio nao e ligado.
constexpr int SealPin = 27;        // Lacre: LOW = anel fechado, HIGH = anel aberto ou rompido.
constexpr int BatteryPin = 34;  // Tensao da bateria. ADC1, usado com Wi-Fi; bateria real requer o divisor do card #135.
// Prototipo V2: LCD 16x2 I2C (SDA 21, SCL 23; 22 no bancada-antiga).
constexpr int LcdSdaPin = LCD_SDA_PIN;  // Dados do LCD (I2C).
constexpr int LcdSclPin = LCD_SCL_PIN;  // Relogio do LCD (I2C).
constexpr uint8_t LcdAddress = 0x27;    // Endereco I2C do LCD.
constexpr uint32_t LcdI2cHz = 50000;
constexpr int NextButtonPin = 25;                       // Botao AVANCAR: proxima tela do LCD.
constexpr int PreviousButtonPin = PREVIOUS_BUTTON_PIN;  // Botao VOLTAR: tela anterior do LCD.
constexpr int BuzzerPin = BUZZER_PIN;  // Buzzer: alerta sonoro. GPIO27 permanece reservado ao lacre.
constexpr int StatusLedPin = STATUS_LED_PIN;  // LED de status: aceso com o dispositivo ligado.
constexpr int AlertLedPin = ALERT_LED_PIN;    // LED de alerta: aceso com o lacre violado.
static_assert((StatusLedPin < 0 && AlertLedPin < 0) ||
              (StatusLedPin == 18 && AlertLedPin == 26 && PREVIOUS_BUTTON_PIN == 4 &&
               BUZZER_PIN == 13 && LCD_SDA_PIN == 21 && LCD_SCL_PIN == 22 && NETWORK_SWITCH_PIN == 16 &&
               GPS_RX_PIN == 36 && AUTHORIZE_BUTTON_PIN != 18 && AUTHORIZE_BUTTON_PIN != 26 &&
               CYCLE_BUTTON_PIN != 18 && CYCLE_BUTTON_PIN != 26 &&
               GNSS_POWER_PIN != 18 && GNSS_POWER_PIN != 26),
              "LEDs: confira a pinagem proposta para o ensaio de tres botoes");
constexpr int AuthorizeButtonPin = AUTHORIZE_BUTTON_PIN;  // Botao AUTORIZAR: libera a abertura do lacre.
constexpr int CycleButtonPin = CYCLE_BUTTON_PIN;          // Botao CICLO: inicia ou encerra o ciclo.
constexpr int NetworkSwitchPin = NETWORK_SWITCH_PIN;      // Chave ou botao de rede: liga e desliga a conexao.
constexpr int PowerSwitchPin = 19;  // ON/OFF: esquerda = ligado, direita = desligado.
// Botoes e lacre usam INPUT_PULLUP; os GPIO34 a 39 so leem e nao tem pull-up, entao um
// botao ali nunca muda de nivel. Erro de pino falha na compilacao, nao na bancada.
constexpr bool hasPullUp(int pin) { return pin < 34 || pin > 39; }
static_assert(hasPullUp(SealPin) && hasPullUp(NextButtonPin) && hasPullUp(PreviousButtonPin) &&
              hasPullUp(AuthorizeButtonPin) && hasPullUp(CycleButtonPin) &&
              hasPullUp(NetworkSwitchPin) && hasPullUp(PowerSwitchPin),
              "Botao em GPIO34-39, que nao tem pull-up interno");
// Botoes no lugar das chaves: toque alterna entradas habilitadas; ON/OFF exige LongPressMs.
constexpr bool SwitchButtons = SWITCH_BUTTONS;
constexpr bool SealInputEnabled = SEAL_INPUT_ENABLED;
constexpr bool BatteryInputEnabled = BATTERY_INPUT_ENABLED;
constexpr bool BatterySourceRealDivider = BATTERY_SOURCE_REAL_DIVIDER;
constexpr int BatteryDividerTopOhms = BATTERY_DIVIDER_TOP_OHMS;
constexpr int BatteryDividerBottomOhms = BATTERY_DIVIDER_BOTTOM_OHMS;
constexpr int BatteryEmptyMilliVolts = BATTERY_EMPTY_MV;
constexpr int BatteryFullMilliVolts = BATTERY_FULL_MV;
constexpr int BatteryGpioMaxMilliVolts = BATTERY_GPIO_MAX_MV;
constexpr const char *BatterySource =
    BatterySourceRealDivider ? "divisor_gpio34" : "potenciometro_gpio34";
static_assert(!BatterySourceRealDivider || BatteryInputEnabled,
              "Divisor real exige BATTERY_INPUT_ENABLED=1");
static_assert(BatteryDividerTopOhms > 0 && BatteryDividerBottomOhms > 0,
              "Resistores do divisor precisam ser positivos");
static_assert(BatteryFullMilliVolts > BatteryEmptyMilliVolts,
              "BATTERY_FULL_MV precisa ser maior que BATTERY_EMPTY_MV");
constexpr bool SealIsButton = SEAL_INPUT_ENABLED && SEAL_INPUT_BUTTON && !POWER_MODE_ECONOMY;
constexpr uint32_t GpsBaud = 9600;
constexpr uint32_t ConsoleBaud = 115200;
constexpr uint32_t WeekMs = 7UL * 24UL * 60UL * 60UL * 1000UL;
constexpr uint32_t SampleIntervalMs = DEMO_MODE ? DEMO_SAMPLE_INTERVAL_MS : WeekMs;
constexpr uint32_t FixMaxAgeMs = 3000;
constexpr uint32_t GpsWaitMs = 10000;
constexpr uint32_t HeartbeatMs = 2000;
constexpr uint32_t SealDebounceMs = 60;
constexpr uint32_t WifiRetryMs = 30000;
constexpr double MovementThresholdM = 100.0;  // Hipotese inicial, validar em campo.
// Registro local de diagnostico na NVS (q0..q15): amostras de GPS e seal_changed
// (CT18-CT22). Separado da fila de eventos de negocio (event_queue.h, RN09).
constexpr uint8_t QueueCapacity = 16;
// Modo economia: janelas, limites e orcamento de tentativas (power_rules.h).
static_assert(ECONOMY_WINDOWS_PER_DAY >= 1 && ECONOMY_WINDOWS_PER_DAY <= 86400,
              "ECONOMY_WINDOWS_PER_DAY precisa ficar entre 1 e 86400");
constexpr bool EconomyMode = POWER_MODE_ECONOMY;
constexpr uint32_t EconomyIntervalS =
    ECONOMY_WAKE_INTERVAL_S > 0 ? ECONOMY_WAKE_INTERVAL_S : 86400UL / ECONOMY_WINDOWS_PER_DAY;
constexpr uint32_t EconomyCheckIntervalS = ECONOMY_CHECK_INTERVAL_S;
constexpr uint32_t EconomyNearIntervalS = ECONOMY_NEAR_INTERVAL_S;
constexpr uint32_t EconomyNearMarginM = ECONOMY_NEAR_MARGIN_M;
constexpr uint32_t EconomyTransitIntervalS = ECONOMY_TRANSIT_INTERVAL_S;
constexpr uint32_t EconomyTransitHoldS = ECONOMY_TRANSIT_HOLD_S;
constexpr uint32_t EconomyGnssTimeoutMs = ECONOMY_GNSS_TIMEOUT_S * 1000UL;
constexpr uint32_t EconomyNetworkTimeoutMs = ECONOMY_NETWORK_TIMEOUT_S * 1000UL;
constexpr uint32_t EconomyWifiAttemptMs = 15000;   // espera por tentativa de Wi-Fi
constexpr uint8_t EconomyWifiAttempts = 2;
constexpr uint8_t EconomyMqttAttempts = 3;
constexpr uint32_t EconomyCommandListenMs = 2500;  // escuta do cmd retido depois de conectar
constexpr uint32_t EconomyToleranceMs = 2000;      // despertar um pouco antes do prazo ainda o cumpre
constexpr int GnssPowerPin = GNSS_POWER_PIN;
constexpr bool GnssPowerControlAvailable = GnssPowerPin >= 0;
constexpr bool SealWakeEnabled = EconomyMode && SealInputEnabled;
// Ciclo de manutencao (CT02-CT04). No demo, 1 s real = 1 dia; valores de teste.
constexpr uint32_t DayMs = DEMO_MODE ? 1000UL : 24UL * 60UL * 60UL * 1000UL;
constexpr uint32_t StatusIntervalDays = 7;
constexpr uint32_t ExpectedReturnDays = 5;     // PENDENTE DE VALIDACAO
constexpr uint32_t StayThresholdDays = 150;    // CT04 roda com 10 e com 150
// Lacre, autorizacao, fila, botoes e bateria (CT05-CT16). Valores de teste.
constexpr uint32_t AuthorizationWindowDays = 3;  // RN06: retirada autorizada por tres dias.
constexpr uint32_t ButtonDebounceMs = 50;        // leitura parada antes de aceitar (updateButton)
constexpr uint32_t LongPressMs = 3000;           // ciclo e autorizacao (V2)
constexpr uint32_t MessageMs = 2000;             // mensagem do LCD apos um botao
constexpr uint32_t LcdTimeoutMs = 15000;         // LCD apaga sem uso (energia)
constexpr uint32_t BuzzerFrequencyHz = 2700;  // ressonancia do buzzer 12085 medida na bancada
constexpr uint8_t BuzzerChannel = 0;             // canal PWM (LEDC) do buzzer
constexpr uint32_t BuzzerBeepMs = 500;           // bipe intermitente a 1 Hz
constexpr uint32_t BuzzerAlarmMs = 30000;        // PENDENTE DE VALIDACAO
// Sem LED desde a Sprint 3: o LCD e o buzzer ja sinalizam a violacao e o LED gastaria energia (secao 3.4.3).
// Falhas do GNSS: sem NMEA por GpsNoDataMs = modulo sem dados; fix invalido com ate
// GpsWeakSatellites satelites = sinal fraco (valor de teste, PENDENTE DE VALIDACAO).
constexpr uint32_t GpsNoDataMs = 5000;
constexpr uint8_t GpsWeakSatellites = 3;
constexpr uint8_t InvoiceMaxLength = 15;         // NF da remessa no LCD
constexpr uint8_t BatteryLowPct = 20;            // PENDENTE DE VALIDACAO
constexpr uint8_t BatteryRecoverPct = 25;        // PENDENTE DE VALIDACAO
constexpr uint32_t BatteryCheckMs = 200;
constexpr const char *DeviceId = MQTT_DEVICE_ID;
}
