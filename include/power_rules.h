#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <stdlib.h>
#include "tracking_math.h"

// Regras portaveis do modo economia (card #153): quando acordar, que tipo de janela abrir,
// quanto dormir e quando encerrar a janela. Sem ESP32 aqui: o main.cpp so traduz o hardware
// (causa do despertar, relogio RTC, deep sleep) para estas funcoes, e o model_tests.c as exercita.
//
// Prazos sao absolutos (relogio RTC em microssegundos, que sobrevive ao deep sleep): um despertar
// pelo lacre nao adia o proximo status periodico (RN-TEC06, RNF-REST01).

#define POWER_RTC_MAGIC 0x47535053UL  // "GSPS": muda quando o formato de PowerRtc muda

typedef struct {
  uint32_t magic;
  uint64_t sleptAtUs;        // relogio RTC ao entrar em deep sleep
  uint64_t nextPeriodicUs;   // proxima janela periodica (GNSS + Wi-Fi/MQTT)
  uint64_t nextCheckUs;      // proxima checagem rapida de comando; so vale com a checagem ligada
  uint32_t wakeCount;
  bool sleepPending;         // o intervalo desde sleptAtUs ainda nao entrou no relogio do ciclo
} PowerRtc;

typedef enum {
  POWER_WAKE_RESET = 0,  // energia ligada, botao EN ou gravacao: sem RTC valido
  POWER_WAKE_TIMER,
  POWER_WAKE_SEAL        // GPIO27 (ext0)
} PowerWake;

typedef enum {
  POWER_KIND_PERIODIC = 0,  // GNSS, depois Wi-Fi/MQTT: status, fila e comandos
  POWER_KIND_CHECK,         // so Wi-Fi/MQTT, para ler um comando retido; sem GNSS
  POWER_KIND_SEAL           // lacre mudou antes do prazo: avisa sem esperar o ciclo (RN05)
} PowerKind;

static inline bool powerRtcValid(const PowerRtc *rtc) {
  return rtc->magic == POWER_RTC_MAGIC;
}

// Tempo dormido (ms) desde o ultimo deep sleep; 0 sem RTC valido ou com relogio que voltou.
static inline uint64_t powerSleptMs(const PowerRtc *rtc, uint64_t nowUs) {
  if (!powerRtcValid(rtc) || !rtc->sleepPending || nowUs < rtc->sleptAtUs) return 0;
  return (nowUs - rtc->sleptAtUs) / 1000ULL;
}

// Consome o tempo dormido uma unica vez. Um reset durante a janela nao pode somar novamente o
// mesmo sono ao relogio do ciclo.
static inline uint64_t powerConsumeSleptMs(PowerRtc *rtc, uint64_t nowUs) {
  const uint64_t sleptMs = powerSleptMs(rtc, nowUs);
  rtc->sleepPending = false;
  return sleptMs;
}

// Reset, botao EN ou nova gravacao abre uma janela imediata e reancora os prazos. Isso evita
// reutilizar o prazo diario antigo depois de gravar o ambiente de teste (ou vice-versa).
static inline void powerPrepareWake(PowerRtc *rtc, PowerWake cause) {
  if (cause == POWER_WAKE_RESET) {
    rtc->magic = 0;
    rtc->sleepPending = false;
  }
}

static inline bool powerPeriodicDue(const PowerRtc *rtc, uint64_t nowUs, uint64_t toleranceUs) {
  return !powerRtcValid(rtc) || nowUs + toleranceUs >= rtc->nextPeriodicUs;
}

// Escolhe o tipo de janela. O vencimento do periodico sempre vence: se o prazo ja chegou, a
// janela e periodica, qualquer que seja a causa do despertar.
static inline PowerKind powerKind(const PowerRtc *rtc, PowerWake cause, uint64_t nowUs,
                                  uint64_t toleranceUs, bool checkEnabled) {
  if (cause == POWER_WAKE_RESET || powerPeriodicDue(rtc, nowUs, toleranceUs)) {
    return POWER_KIND_PERIODIC;
  }
  if (cause == POWER_WAKE_SEAL) return POWER_KIND_SEAL;
  return checkEnabled ? POWER_KIND_CHECK : POWER_KIND_PERIODIC;
}

static inline uint64_t powerAdvance(uint64_t next, uint64_t nowUs, uint64_t intervalUs) {
  if (intervalUs == 0) return next;
  while (next <= nowUs) next += intervalUs;  // atravessa janelas perdidas sem acumular atraso
  return next;
}

// Reagenda depois da janela. Periodica: proximo prazo = prazo anterior + intervalo (primeira vez:
// agora + intervalo), e a checagem recomeca. Checagem: so a checagem anda. Lacre: nada anda.
// Devolve quanto dormir, ate o prazo mais proximo, com piso de 1 s.
static inline uint64_t powerSchedule(PowerRtc *rtc, PowerKind kind, uint64_t nowUs,
                                     uint64_t periodicUs, uint64_t checkUs) {
  if (!powerRtcValid(rtc)) {
    rtc->magic = POWER_RTC_MAGIC;
    rtc->nextPeriodicUs = nowUs;  // primeira janela: o prazo nasce agora
    rtc->nextCheckUs = 0;
    rtc->wakeCount = 0;
    rtc->sleepPending = false;
    kind = POWER_KIND_PERIODIC;
  }
  if (kind == POWER_KIND_PERIODIC) {
    // Ao menos um intervalo: o timer pode acordar um pouco antes do prazo (tolerancia) e a janela
    // ja conta como a daquele prazo.
    rtc->nextPeriodicUs = powerAdvance(rtc->nextPeriodicUs + periodicUs, nowUs, periodicUs);
    rtc->nextCheckUs = checkUs ? nowUs + checkUs : 0;
  } else if (kind == POWER_KIND_CHECK && checkUs) {
    rtc->nextCheckUs = powerAdvance(rtc->nextCheckUs, nowUs, checkUs);
  }
  uint64_t target = rtc->nextPeriodicUs;
  if (checkUs && rtc->nextCheckUs && rtc->nextCheckUs < target) target = rtc->nextCheckUs;
  uint64_t sleepUs = target > nowUs ? target - nowUs : 0;
  if (sleepUs < 1000000ULL) sleepUs = 1000000ULL;
  rtc->sleptAtUs = nowUs;
  rtc->sleepPending = true;
  rtc->wakeCount++;
  return sleepUs;
}

// ---- Intervalo por proximidade das cercas (card #269) ------------------------------------------
// So vale com cercas gravadas e viagem em andamento (o painel manda as duas coisas no comando
// `cercas`). Perto de uma cerca: intervalo curto. Depois de sair de perto: intervalo de transito
// por um tempo limitado. Nos demais casos: o intervalo padrao do modo economia.

#define NEAR_CONFIG_MAGIC 0x43455231UL  // "CER1": muda quando o formato gravado na NVS muda
#define NEAR_MAX_CIRCLES 2              // usina e oficina
#define NEAR_MIN_RADIUS_M 10.0
#define NEAR_MAX_RADIUS_M 50000.0

typedef struct {
  double lat, lon, radiusM;
} NearCircle;

typedef struct {
  uint32_t magic;
  uint8_t count;
  bool trip;  // ativo enviado pela logistica e ainda nao recebido
  NearCircle circle[NEAR_MAX_CIRCLES];
} NearConfig;

typedef enum { ZONE_FAR = 0, ZONE_NEAR, ZONE_TRANSIT } NearZone;

typedef struct {
  NearZone zone;
  uint64_t holdUntilUs;  // fim do intervalo de transito (relogio RTC)
} NearState;

typedef struct {
  double marginM;
  uint32_t nearS, transitS;
  uint64_t transitHoldUs;
} NearParams;

// Le "lat,lon,raio_m". false = formato, coordenada ou raio invalido.
static inline bool nearParseCircle(const char *text, NearCircle *out) {
  double value[3];
  const char *p = text;
  for (int i = 0; i < 3; ++i) {
    char *end = NULL;
    value[i] = strtod(p, &end);
    if (end == p || *end != (i < 2 ? ',' : '\0')) return false;
    p = end + 1;
  }
  if (!validCoordinates(value[0], value[1])) return false;
  if (!(value[2] >= NEAR_MIN_RADIUS_M && value[2] <= NEAR_MAX_RADIUS_M)) return false;
  out->lat = value[0];
  out->lon = value[1];
  out->radiusM = value[2];
  return true;
}

static inline bool nearActive(const NearConfig *config) {
  return config->magic == NEAR_CONFIG_MAGIC && config->trip && config->count > 0 &&
         config->count <= NEAR_MAX_CIRCLES;
}

// Proximo estado. Sem cercas ou sem viagem: longe. Com fix: perto se a distancia ao centro for ate
// raio + margem. Ao deixar de estar perto (ou perder o fix estando perto) comeca o transito, que
// dura transitHoldUs; a falta de fix durante o transito nao o cancela.
static inline NearState nearNext(const NearConfig *config, NearState state, const NearParams *params,
                                 bool hasFix, double lat, double lon, uint64_t nowUs) {
  NearState next = {ZONE_FAR, 0};
  if (!nearActive(config)) return next;
  if (hasFix) {
    for (int i = 0; i < config->count; ++i) {
      if (distanceM(lat, lon, config->circle[i].lat, config->circle[i].lon) <=
          config->circle[i].radiusM + params->marginM) {
        next.zone = ZONE_NEAR;
        return next;
      }
    }
  }
  if (state.zone == ZONE_NEAR) {
    next.zone = ZONE_TRANSIT;
    next.holdUntilUs = nowUs + params->transitHoldUs;
    return next;
  }
  if (state.zone == ZONE_TRANSIT && nowUs < state.holdUntilUs) return state;
  return next;
}

// Estado ao religar (energia cortada, botao EN ou gravacao): o RTC se perde, mas a viagem fica na
// NVS. Com viagem em andamento a placa parte como "perto", para nao dormir o intervalo padrao so
// porque ficou sem fix logo depois de religar.
static inline NearState nearAfterReset(const NearConfig *config) {
  NearState state = {nearActive(config) ? ZONE_NEAR : ZONE_FAR, 0};
  return state;
}

// Intervalo ate a proxima janela; nunca maior que o padrao.
static inline uint32_t nearIntervalS(NearZone zone, const NearParams *params, uint32_t baseS) {
  const uint32_t wanted = zone == ZONE_NEAR      ? params->nearS
                          : zone == ZONE_TRANSIT ? params->transitS
                                                 : baseS;
  return wanted > 0 && wanted < baseS ? wanted : baseS;
}

static inline const char *nearZoneName(NearZone zone) {
  return zone == ZONE_NEAR ? "perto" : zone == ZONE_TRANSIT ? "transito" : "longe";
}

// Adianta o proximo periodico (nunca o atrasa): viagem recebida numa janela que nao mediu posicao.
static inline void powerPullPeriodic(PowerRtc *rtc, uint64_t nowUs, uint64_t withinUs) {
  if (powerRtcValid(rtc) && rtc->nextPeriodicUs > nowUs + withinUs) {
    rtc->nextPeriodicUs = nowUs + withinUs;
  }
}

// ---- Limpeza do comando retido ---------------------------------------------------------------

static inline void powerRetainedCommandSeen(bool *clearPending) {
  *clearPending = true;
}

// QoS 0 nao confirma persistencia no broker. `accepted` significa apenas que o cliente MQTT
// aceitou a publicacao vazia; em falha local, a limpeza continua pendente para nova tentativa.
static inline void powerRetainedClearResult(bool *clearPending, bool accepted) {
  if (accepted) *clearPending = false;
}

static inline bool powerNetworkWorkDone(bool queueEmpty, bool clearPending) {
  return queueEmpty && !clearPending;
}

// Nivel que acorda pelo lacre (ext0): o oposto do nivel estavel atual. Com o lacre fechado (LOW)
// acorda em HIGH; com ele aberto (HIGH) acorda em LOW. Armar o mesmo nivel que ja esta presente
// acordaria em loop (RNF-REST01: sem despertares repetidos pelo mesmo nivel mantido).
static inline int powerSealWakeLevel(bool sealOpen) {
  return sealOpen ? 0 : 1;
}

// ---- Janela ----------------------------------------------------------------------------------

typedef enum { WINDOW_GNSS = 0, WINDOW_NETWORK, WINDOW_SETTLE, WINDOW_DONE } WindowPhase;

typedef enum {
  WINDOW_ACTION_NONE = 0,
  WINDOW_ACTION_START_NETWORK,  // liga o Wi-Fi (primeira tentativa)
  WINDOW_ACTION_RETRY_WIFI,     // desliga e tenta o Wi-Fi de novo
  WINDOW_ACTION_SLEEP
} WindowAction;

typedef enum {
  WINDOW_END_NONE = 0,
  WINDOW_END_COMPLETE,     // status, fila e comandos tratados
  WINDOW_END_WIFI_FAILED,  // tentativas de Wi-Fi esgotadas
  WINDOW_END_MQTT_FAILED,  // tentativas de broker esgotadas
  WINDOW_END_TIMEOUT       // limite total da rede
} WindowEnd;

typedef struct {
  uint32_t networkTimeoutMs;  // teto de toda a fase de rede
  uint32_t wifiAttemptMs;     // quanto esperar o Wi-Fi em cada tentativa
  uint8_t wifiAttemptsMax;
  uint8_t mqttAttemptsMax;
  uint32_t commandListenMs;   // escuta do cmd retido depois de conectar
  uint32_t settleMs;          // espera maxima pelo debounce do lacre antes de dormir
} WindowBudget;

typedef struct {
  WindowPhase phase;
  WindowEnd end;
  uint32_t phaseStartedAt;
  uint32_t attemptStartedAt;
  uint32_t mqttUpAt;
  uint8_t wifiAttempts;
} WindowState;

typedef struct {
  uint32_t now;
  bool skipGnss;       // janela de checagem: vai direto para a rede
  bool gnssDone;       // coleta de posicao concluida (com fix ou por limite de tempo)
  bool wifiUp;
  bool mqttUp;
  uint8_t mqttAttempts;
  bool statusSent;
  bool queueEmpty;
  bool sealSettled;    // sem borda do lacre pendente de debounce
} WindowInput;

static inline void windowInit(WindowState *window, uint32_t now) {
  window->phase = WINDOW_GNSS;
  window->end = WINDOW_END_NONE;
  window->phaseStartedAt = now;
  window->attemptStartedAt = now;
  window->mqttUpAt = 0;
  window->wifiAttempts = 0;
}

static inline void windowFinish(WindowState *window, WindowEnd end, uint32_t now) {
  window->phase = WINDOW_SETTLE;
  window->end = end;
  window->phaseStartedAt = now;
}

// Um passo da janela. A coleta de posicao tem o proprio limite (o do loop); aqui a rede tem
// limite total, limite por tentativa de Wi-Fi e limite de tentativas de broker.
static inline WindowAction windowStep(const WindowBudget *budget, WindowState *window,
                                      const WindowInput *in) {
  if (window->phase == WINDOW_GNSS) {
    if (!in->skipGnss && !in->gnssDone) return WINDOW_ACTION_NONE;
    window->phase = WINDOW_NETWORK;
    window->phaseStartedAt = in->now;
    window->attemptStartedAt = in->now;
    window->wifiAttempts = 1;
    return WINDOW_ACTION_START_NETWORK;
  }
  if (window->phase == WINDOW_NETWORK) {
    if (in->mqttUp && window->mqttUpAt == 0) window->mqttUpAt = in->now ? in->now : 1;
    if (in->mqttUp && in->statusSent && in->queueEmpty &&
        (uint32_t)(in->now - window->mqttUpAt) >= budget->commandListenMs) {
      windowFinish(window, WINDOW_END_COMPLETE, in->now);
    } else if ((uint32_t)(in->now - window->phaseStartedAt) >= budget->networkTimeoutMs) {
      windowFinish(window, WINDOW_END_TIMEOUT, in->now);
    } else if (!in->wifiUp && (uint32_t)(in->now - window->attemptStartedAt) >= budget->wifiAttemptMs) {
      if (window->wifiAttempts >= budget->wifiAttemptsMax) {
        windowFinish(window, WINDOW_END_WIFI_FAILED, in->now);
      } else {
        window->wifiAttempts++;
        window->attemptStartedAt = in->now;
        return WINDOW_ACTION_RETRY_WIFI;
      }
    } else if (in->wifiUp && !in->mqttUp && in->mqttAttempts >= budget->mqttAttemptsMax) {
      windowFinish(window, WINDOW_END_MQTT_FAILED, in->now);
    }
    return WINDOW_ACTION_NONE;
  }
  if (window->phase == WINDOW_SETTLE) {
    if (in->sealSettled || (uint32_t)(in->now - window->phaseStartedAt) >= budget->settleMs) {
      window->phase = WINDOW_DONE;
      return WINDOW_ACTION_SLEEP;
    }
  }
  return WINDOW_ACTION_NONE;
}

static inline const char *windowEndName(WindowEnd end) {
  switch (end) {
    case WINDOW_END_COMPLETE: return "completa";
    case WINDOW_END_WIFI_FAILED: return "wifi_falhou";
    case WINDOW_END_MQTT_FAILED: return "mqtt_falhou";
    case WINDOW_END_TIMEOUT: return "tempo_esgotado";
    default: return "em_andamento";
  }
}
