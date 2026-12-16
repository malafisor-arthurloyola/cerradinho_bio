#include <assert.h>
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include "../chips/nmea.h"
#include "../include/cycle_rules.h"
#include "../include/seal_rules.h"
#include "../include/event_queue.h"
#include "../include/battery_rules.h"
#include "../include/sim_clock.h"
#include "../include/gnss_rules.h"
#include "../include/power_rules.h"

#define DAY_MS (24ULL * 60ULL * 60ULL * 1000ULL)

int main(void) {
  assert(validCoordinates(0.0, 0.0));  // Zero nao e ausencia de fix.
  assert(!validCoordinates(91.0, 0.0));
  assert(!validCoordinates(0.0, 181.0));
  assert(!validCoordinates(NAN, 0.0));
  assert(distanceM(-23.55, -46.6333, -23.55, -46.6333) < 0.001);
  double oneDegree = distanceM(0, 0, 1, 0);
  assert(oneDegree > 111000 && oneDegree < 111300);
  assert(distanceM(0, 179.999, 0, -179.999) < 225);
  assert(distanceM(-23.55, -46.6333, -23.5499, -46.6333) < 100);
  assert(distanceM(-23.55, -46.6333, -23.54, -46.6333) > 1000);
  assert(isfinite(distanceM(0, 0, 0, 180)));

  char point[32], sentence[192];
  nmeaCoordinate(-23.55, false, point, sizeof(point));
  assert(strcmp(point, "2333.0000") == 0);
  nmeaCoordinate(-46.6333333333, true, point, sizeof(point));
  assert(strcmp(point, "04638.0000") == 0);
  nmeaCoordinate(12.999999999, false, point, sizeof(point));
  assert(strcmp(point, "1300.0000") == 0);
  int length = makeGga(sentence, sizeof(sentence), -23.55, -46.6333333333, true, 45296);
  assert(length > 0 && length < (int)sizeof(sentence));
  assert(strstr(sentence, "$GPGGA,123456,2333.0000,S,04638.0000,W,1,08,") == sentence);
  char *star = strchr(sentence, '*');
  assert(star && strcmp(sentence + length - 2, "\r\n") == 0);
  unsigned checksum = 0;
  for (char *p = sentence + 1; p < star; ++p) checksum ^= (unsigned char)*p;
  assert(checksum == strtoul(star + 1, NULL, 16));
  makeGga(sentence, sizeof(sentence), 0, 0, false, 0);
  assert(strstr(sentence, ",0,00,1.0,") != NULL);
  makeGga(sentence, sizeof(sentence), NAN, 0, true, 0);
  assert(strstr(sentence, ",0,00,1.0,") != NULL);

  // Ciclo (CT02-CT04): status a cada 7 dias, alertas distintos e emitidos uma vez.
  for (uint32_t threshold = 10; threshold <= 150; threshold += 140) {
    CycleState cycle;
    cycleStart(&cycle, 1, 5, threshold, 7);
    unsigned statuses = 0, late = 0, stay = 0;
    uint32_t lateDay = 0, stayDay = 0;
    for (uint32_t day = 1; day <= threshold + 20; ++day) {
      unsigned events = cycleAdvanceDay(&cycle);
      if (events & CYCLE_EVENT_STATUS) { ++statuses; assert(day % 7 == 0); }
      if (events & CYCLE_EVENT_LATE) { ++late; lateDay = day; }
      if (events & CYCLE_EVENT_STAY) { ++stay; stayDay = day; }
      if (day == 5) assert(!cycleYellowLed(&cycle, true));
      if (day == 6) assert(cycleYellowLed(&cycle, true) && !cycleYellowLed(&cycle, false));
      if (day == threshold) assert(cycleYellowLed(&cycle, false));
    }
    assert(statuses == (threshold + 20) / 7);
    assert(late == 1 && lateDay == 6);
    assert(stay == 1 && stayDay == threshold);
    assert(cycleIsLate(&cycle) && cycleInStay(&cycle));
  }

  // Relogio (CT04 semanal): o millis() de 32 bits da volta em ~49,7 dias; o relogio
  // acumulado atravessa a volta e o ciclo chega aos 150 dias reais.
  {
    SimClock clock;
    simClockInit(&clock, 0xFFFFFF00u, 0);
    assert(simClockUpdate(&clock, 0x00000100u) == 0x200);  // atravessou a volta
    uint32_t millisNow = 0;
    simClockInit(&clock, millisNow, 0);
    CycleState cycle;
    cycleStart(&cycle, 1, 5, 150, 7);
    unsigned stay = 0, wraps = 0;
    for (uint32_t hour = 1; hour <= 151 * 24; ++hour) {
      const uint32_t before = millisNow;
      millisNow += 60u * 60u * 1000u;  // uint32_t, como o millis()
      if (millisNow < before) ++wraps;
      const uint64_t elapsed = simClockUpdate(&clock, millisNow);
      while (cycle.daysOut < elapsed / DAY_MS) {
        if (cycleAdvanceDay(&cycle) & CYCLE_EVENT_STAY) ++stay;
      }
    }
    assert(wraps == 3 && cycle.daysOut == 151 && stay == 1);
    // Contexto restaurado da NVS: retoma a contagem a partir do valor salvo.
    simClockInit(&clock, 12345u, 151 * DAY_MS);
    assert(simClockUpdate(&clock, 12345u + 1000u) == 151 * DAY_MS + 1000u);
  }

  // LIMIAR (RN04): mudar o limiar nao rearma o alerta de permanencia ja emitido.
  {
    CycleState cycle;
    cycleStart(&cycle, 1, 5, 10, 7);
    unsigned stay = 0;
    for (int day = 1; day <= 10; ++day) {
      if (cycleAdvanceDay(&cycle) & CYCLE_EVENT_STAY) ++stay;
    }
    assert(stay == 1);
    cycleSetStayThreshold(&cycle, 20);
    for (int day = 11; day <= 12; ++day) cycleAdvanceDay(&cycle);
    cycleSetStayThreshold(&cycle, 12);
    for (int day = 13; day <= 30; ++day) {
      if (cycleAdvanceDay(&cycle) & CYCLE_EVENT_STAY) ++stay;
    }
    assert(stay == 1 && cycle.staySent);
    // Antes de emitir, baixar o limiar abaixo de dias_fora emite no dia seguinte, uma vez.
    cycleStart(&cycle, 2, 5, 150, 7);
    for (int day = 1; day <= 30; ++day) cycleAdvanceDay(&cycle);
    cycleSetStayThreshold(&cycle, 10);
    assert(cycleAdvanceDay(&cycle) & CYCLE_EVENT_STAY);
    assert(!(cycleAdvanceDay(&cycle) & CYCLE_EVENT_STAY));
  }

  // Lacre (CT05-CT07): autorizacao vale 3 dias desde o registro e e consumida.
  SealState seal;
  sealInit(&seal, 3 * DAY_MS);
  assert(sealOpened(&seal, 10 * DAY_MS) == SEAL_EVENT_VIOLATION && seal.violated);
  assert(sealClosed(&seal) == SEAL_EVENT_CLOSED && !seal.violated);
  sealAuthorize(&seal, 20 * DAY_MS);
  assert(sealOpened(&seal, 23 * DAY_MS) == SEAL_EVENT_REMOVAL && seal.removalInProgress);
  assert(sealClosed(&seal) == SEAL_EVENT_RESEALED && !seal.removalInProgress);
  assert(sealOpened(&seal, 23 * DAY_MS) == SEAL_EVENT_VIOLATION);  // autorizacao ja usada
  sealClosed(&seal);
  sealAuthorize(&seal, 30 * DAY_MS);
  assert(sealOpened(&seal, 34 * DAY_MS) == SEAL_EVENT_VIOLATION);  // passou de 3 dias
  assert(sealClosed(&seal) == SEAL_EVENT_CLOSED);
  assert(sealClosed(&seal) == SEAL_EVENT_NONE);
  // Medido em ms: autorizar no fim do dia e abrir 3 dias e 1 ms depois e violacao
  // (com dias truncados, isso passava e a janela chegava a quase 4 dias).
  const uint64_t lateInDay = 40 * DAY_MS + DAY_MS - 1000;
  sealAuthorize(&seal, lateInDay);
  assert(sealOpened(&seal, lateInDay + 3 * DAY_MS + 1) == SEAL_EVENT_VIOLATION);
  sealClosed(&seal);
  sealAuthorize(&seal, lateInDay);
  assert(sealOpened(&seal, lateInDay + 3 * DAY_MS) == SEAL_EVENT_REMOVAL);  // limite exato
  sealClosed(&seal);
  // Ligar com o lacre aberto: o firmware parte da referencia fechada e chama
  // sealOpened na primeira leitura estavel; sem autorizacao, e violacao (CT05).
  sealInit(&seal, 3 * DAY_MS);
  assert(sealOpened(&seal, 0) == SEAL_EVENT_VIOLATION && seal.violated);

  // Fila (CT08-CT10): 8 eventos, cheia descarta o nao critico mais antigo.
  static EventQueue queue;
  queueInit(&queue);
  char text[16];
  for (int i = 0; i < EVENT_QUEUE_CAPACITY; ++i) {
    snprintf(text, sizeof(text), "e%d", i);
    assert(queuePush(&queue, text, i == 1, (uint64_t)i) == QUEUE_STORED);
  }
  assert(queuePush(&queue, "e8", false, 8) == QUEUE_STORED_DROPPED_OLDEST);
  assert(queue.count == EVENT_QUEUE_CAPACITY);
  assert(strcmp(queue.text[0], "e1") == 0 && queue.critical[0]);  // e0 saiu, violacao ficou
  assert(strcmp(queue.text[EVENT_QUEUE_CAPACITY - 1], "e8") == 0);
  queueInit(&queue);
  for (int i = 0; i < EVENT_QUEUE_CAPACITY; ++i) queuePush(&queue, "v", true, 0);
  assert(queuePush(&queue, "x", false, 0) == QUEUE_REJECTED && queue.lost == 1);
  assert(queue.overflowCount == 0);
  queueRemove(&queue, 0);
  assert(queue.count == EVENT_QUEUE_CAPACITY - 1);

  // CT10 so com violacoes: 12 violacoes sem rede = 8 individuais + resumo de 4 com a
  // primeira e a ultima ocorrencia; nenhuma violacao perdida e o flush entrega tudo.
  queueInit(&queue);
  for (int i = 0; i < 12; ++i) {
    snprintf(text, sizeof(text), "v%d", i);
    const int result = queuePush(&queue, text, true, (uint64_t)(i + 1) * DAY_MS);
    assert(result == (i < EVENT_QUEUE_CAPACITY ? QUEUE_STORED : QUEUE_SUMMARIZED));
  }
  assert(queue.count == EVENT_QUEUE_CAPACITY && queue.lost == 0);
  assert(queue.overflowCount == 4);
  assert(queue.overflowFirstMs == 9 * DAY_MS && queue.overflowLastMs == 12 * DAY_MS);
  assert(queuePush(&queue, "n", false, 13 * DAY_MS) == QUEUE_REJECTED && queue.lost == 1);
  assert(queue.overflowCount == 4);  // nao critico nao entra no resumo
  unsigned delivered = 0;
  while (queue.count > 0) {  // flush: posicoes na ordem, depois o resumo
    snprintf(text, sizeof(text), "v%u", delivered);
    assert(strcmp(queue.text[0], text) == 0);
    queueRemove(&queue, 0);
    ++delivered;
  }
  delivered += queue.overflowCount;
  queueClearSummary(&queue);
  assert(delivered == 12 && queue.overflowCount == 0 && queue.overflowFirstMs == 0);
  // Depois do envio, o resumo recomeca do zero.
  for (int i = 0; i < EVENT_QUEUE_CAPACITY + 1; ++i) queuePush(&queue, "v", true, 20 * DAY_MS + i);
  assert(queue.overflowCount == 1 && queue.overflowFirstMs == 20 * DAY_MS + 8 &&
         queue.overflowLastMs == 20 * DAY_MS + 8);

  // Bateria (CT12-CT13): conversao nos limites e alerta uma vez ate rearmar acima de 25%.
  int batteryPct = -1;
  assert(!batteryPercentFromAdc(0, &batteryPct));
  assert(batteryPercentFromAdc(1, &batteryPct) && batteryPct == 0);
  assert(batteryPercentFromAdc(819, &batteryPct) && batteryPct == 20);
  assert(batteryPercentFromAdc(4095, &batteryPct) && batteryPct == 100);
  assert(!batteryPercentFromAdc(-1, &batteryPct));
  assert(!batteryPercentFromAdc(4096, &batteryPct));
  BatteryState battery;
  batteryInit(&battery, 20, 25);
  assert(batteryUpdate(&battery, 3000, 73) == 0);
  assert(batteryUpdate(&battery, 700, 17) == BATTERY_EVENT_LOW);
  assert(batteryUpdate(&battery, 600, 15) == 0);
  assert(batteryUpdate(&battery, 900, 22) == 0);   // histerese: ainda nao rearmou
  assert(batteryUpdate(&battery, 700, 17) == 0);
  assert(batteryUpdate(&battery, 1100, 27) == 0);  // rearmou
  assert(batteryUpdate(&battery, 700, 17) == BATTERY_EVENT_LOW);
  assert(batteryUpdate(&battery, 0, 0) == BATTERY_EVENT_SENSOR_FAILURE);
  assert(batteryUpdate(&battery, 0, 0) == 0);  // falha emitida uma unica vez
  assert(gnssClassify(false, true, 6, 3) == GNSS_REASON_NO_DATA);
  assert(gnssClassify(true, true, 2, 3) == GNSS_REASON_WEAK_SIGNAL);
  assert(gnssClassify(true, true, 0, 3) == GNSS_REASON_NO_FIX);
  assert(gnssClassify(true, false, 0, 3) == GNSS_REASON_NO_FIX);
  assert(gnssClassify(true, true, 8, 3) == GNSS_REASON_NO_FIX);

  // Posicao no status (#149): com posicao, latitude/longitude/idade em segundos; sem, tudo null.
  {
    char buf[96];
    assert(gnssPositionFields(buf, sizeof buf, true, true, -16.6869, -49.2648, 184999) > 0);
    assert(strcmp(buf, ",\"latitude\":-16.686900,\"longitude\":-49.264800,\"gnss_idade_s\":184") == 0);
    assert(gnssPositionFields(buf, sizeof buf, true, true, 1.5, 2.5, 0) > 0);
    assert(strcmp(buf, ",\"latitude\":1.500000,\"longitude\":2.500000,\"gnss_idade_s\":0") == 0);
    assert(gnssPositionFields(buf, sizeof buf, false, false, 0, 0, 0) > 0);
    assert(strcmp(buf, ",\"latitude\":null,\"longitude\":null,\"gnss_idade_s\":null") == 0);
    // Ponto da NVS sem fix nesta execucao: coordenadas com idade null (referencia historica).
    assert(gnssPositionFields(buf, sizeof buf, true, false, -16.6869, -49.2648, 5000) > 0);
    assert(strcmp(buf, ",\"latitude\":-16.686900,\"longitude\":-49.264800,\"gnss_idade_s\":null") == 0);
    // Pior caso cabe no buffer de 80 bytes usado pelo publishMqttStatus.
    assert(gnssPositionFields(buf, 80, true, true, -90.0, -180.0, UINT32_MAX) > 0);
    {
      volatile size_t tiny = 10;
      assert(gnssPositionFields(buf, tiny, true, true, -16.6869, -49.2648, 1000) == 0);  // nao coube
    }
  }
  GnssState gnss;
  gnssInit(&gnss);
  assert(gnssSample(&gnss, true, GNSS_REASON_NO_FIX, 1000) == GNSS_EVENT_NONE);
  assert(gnssSample(&gnss, false, GNSS_REASON_WEAK_SIGNAL, 31000) == GNSS_EVENT_LOST);
  assert(gnss.reason == GNSS_REASON_WEAK_SIGNAL && gnss.lostAtMs == 31000);
  assert(gnssSample(&gnss, false, GNSS_REASON_NO_DATA, 61000) == GNSS_EVENT_NONE);  // um evento por falha
  assert(gnssSample(&gnss, false, GNSS_REASON_NO_FIX, 91000) == GNSS_EVENT_NONE);
  assert(gnssSample(&gnss, true, GNSS_REASON_NO_FIX, 121000) == GNSS_EVENT_RECOVERED);
  assert(gnss.lastOutageMs == 90000 && gnss.lastFailedSamples == 3 && !gnss.outage);
  assert(gnssSample(&gnss, true, GNSS_REASON_NO_FIX, 151000) == GNSS_EVENT_NONE);
  assert(gnssSample(&gnss, false, GNSS_REASON_NO_FIX, 181000) == GNSS_EVENT_LOST);  // nova falha, novo evento
  assert(strcmp(gnssReasonName(GNSS_REASON_NO_DATA), "sem_dados") == 0);
  // ---- Modo economia (card #153): prazos, tipo de janela, lacre e limites da janela ----
  {
    const uint64_t S = 1000000ULL, DAY = 86400ULL * S;
    PowerRtc rtc = {0};
    // Sem RTC valido (energia ligada): janela periodica, o prazo nasce agora.
    assert(!powerRtcValid(&rtc) && powerSleptMs(&rtc, 5 * S) == 0);
    assert(powerKind(&rtc, POWER_WAKE_RESET, 10 * S, 2 * S, false) == POWER_KIND_PERIODIC);
    assert(powerKind(&rtc, POWER_WAKE_SEAL, 10 * S, 2 * S, false) == POWER_KIND_PERIODIC);
    uint64_t sleep = powerSchedule(&rtc, POWER_KIND_PERIODIC, 10 * S, DAY, 0);
    assert(powerRtcValid(&rtc) && rtc.nextPeriodicUs == 10 * S + DAY && sleep == DAY && rtc.wakeCount == 1);
    // Lacre antes do prazo: janela do lacre; o prazo periodico NAO anda (RN-TEC06).
    uint64_t t = 10 * S + 3600 * S;
    assert(powerSleptMs(&rtc, t) == (t - 10 * S) / 1000ULL);
    assert(powerConsumeSleptMs(&rtc, t) == (t - 10 * S) / 1000ULL);
    assert(powerConsumeSleptMs(&rtc, t) == 0);  // o mesmo sono nao entra duas vezes no ciclo
    assert(powerKind(&rtc, POWER_WAKE_SEAL, t, 2 * S, false) == POWER_KIND_SEAL);
    sleep = powerSchedule(&rtc, POWER_KIND_SEAL, t, DAY, 0);
    assert(rtc.nextPeriodicUs == 10 * S + DAY && sleep == DAY - 3600 * S);
    // Timer no prazo (com folga de 2 s para acordar antes): periodica; avanca exatamente 1 dia.
    t = 10 * S + DAY - 1 * S;
    assert(powerKind(&rtc, POWER_WAKE_TIMER, t, 2 * S, false) == POWER_KIND_PERIODIC);
    sleep = powerSchedule(&rtc, POWER_KIND_PERIODIC, t, DAY, 0);
    assert(rtc.nextPeriodicUs == 10 * S + 2 * DAY && sleep == DAY + 1 * S);
    // Lacre depois do prazo vencido (janela perdida): vira periodica e atravessa dias sem acumular.
    t = 10 * S + 5 * DAY + 100 * S;
    assert(powerKind(&rtc, POWER_WAKE_SEAL, t, 2 * S, false) == POWER_KIND_PERIODIC);
    powerSchedule(&rtc, POWER_KIND_PERIODIC, t, DAY, 0);
    assert(rtc.nextPeriodicUs == 10 * S + 6 * DAY);
    // Piso de 1 s no sono; relogio que voltou nao gera tempo dormido negativo.
    PowerRtc late = rtc;
    assert(powerSchedule(&late, POWER_KIND_SEAL, late.nextPeriodicUs + 5 * S, DAY, 0) >= 1000000ULL);
    assert(powerSleptMs(&rtc, rtc.sleptAtUs - 1) == 0);
    // Checagem rapida (opcional): timer fora do prazo periodico vira checagem; so ela anda.
    PowerRtc chk = {0};
    powerSchedule(&chk, POWER_KIND_PERIODIC, 0, DAY, 4 * 3600 * S);
    assert(chk.nextCheckUs == 4 * 3600 * S);
    t = 4 * 3600 * S;
    assert(powerKind(&chk, POWER_WAKE_TIMER, t, 2 * S, true) == POWER_KIND_CHECK);
    assert(powerKind(&chk, POWER_WAKE_TIMER, t, 2 * S, false) == POWER_KIND_PERIODIC);
    sleep = powerSchedule(&chk, POWER_KIND_CHECK, t, DAY, 4 * 3600 * S);
    assert(chk.nextCheckUs == 8 * 3600 * S && chk.nextPeriodicUs == DAY && sleep == 4 * 3600 * S);
    // Reset/regravacao reancora o prazo. Trocar diario por teste nao pode conservar um dia de espera.
    PowerRtc changed = {0};
    powerSchedule(&changed, POWER_KIND_PERIODIC, 10 * S, DAY, 0);
    powerConsumeSleptMs(&changed, 20 * S);
    powerPrepareWake(&changed, POWER_WAKE_RESET);
    assert(!powerRtcValid(&changed));
    sleep = powerSchedule(&changed, POWER_KIND_PERIODIC, 20 * S, 120 * S, 0);
    assert(changed.nextPeriodicUs == 140 * S && sleep == 120 * S);
    // Nivel de despertar pelo lacre: o oposto do nivel atual, para nao acordar em loop.
    assert(powerSealWakeLevel(false) == 1 && powerSealWakeLevel(true) == 0);

    // Intervalo por proximidade das cercas (#269): raio + 1000 m, transito por tempo limitado.
    {
      const NearParams np = {1000.0, 300, 3600, 6 * 3600 * S};
      NearCircle plant;
      assert(nearParseCircle("-23.555700,-46.729300,500", &plant) && plant.radiusM == 500.0);
      assert(!nearParseCircle("-23.5557,-46.7293", &plant));
      assert(!nearParseCircle("-23.5557,-46.7293,5", &plant));
      assert(!nearParseCircle("91,0,500", &plant));
      assert(!nearParseCircle("-23.5557,-46.7293,500x", &plant));
      assert(!nearParseCircle("", &plant));
      nearParseCircle("-23.555700,-46.729300,500", &plant);
      NearConfig config = {NEAR_CONFIG_MAGIC, 1, true, {plant, {0, 0, 0}}};
      NearState state = {ZONE_FAR, 0};
      // 0,0125 grau de latitude = ~1390 m (dentro de 500 + 1000); 0,0145 = ~1612 m (fora).
      state = nearNext(&config, state, &np, true, -23.555700 + 0.0125, -46.729300, 0);
      assert(state.zone == ZONE_NEAR && nearIntervalS(state.zone, &np, 86400) == 300);
      state = nearNext(&config, state, &np, true, -23.555700 + 0.0145, -46.729300, 100 * S);
      assert(state.zone == ZONE_TRANSIT && state.holdUntilUs == 100 * S + 6 * 3600 * S);
      assert(nearIntervalS(state.zone, &np, 86400) == 3600);
      // Sem fix no transito nao cancela; no fim do prazo volta ao padrao.
      state = nearNext(&config, state, &np, false, 0, 0, 3600 * S);
      assert(state.zone == ZONE_TRANSIT);
      state = nearNext(&config, state, &np, true, -20.0, -46.0, 7 * 3600 * S);
      assert(state.zone == ZONE_FAR && nearIntervalS(state.zone, &np, 86400) == 86400);
      // Longe e sem fix continua longe; perto e sem fix vira transito, nao 24 h.
      state = nearNext(&config, state, &np, false, 0, 0, 8 * 3600 * S);
      assert(state.zone == ZONE_FAR);
      state.zone = ZONE_NEAR;
      assert(nearNext(&config, state, &np, false, 0, 0, 0).zone == ZONE_TRANSIT);
      // Sem viagem ou sem cercas: padrao, mesmo dentro da cerca.
      config.trip = false;
      assert(nearNext(&config, state, &np, true, -23.555700, -46.729300, 0).zone == ZONE_FAR);
      config.trip = true;
      config.count = 0;
      assert(nearNext(&config, state, &np, true, -23.555700, -46.729300, 0).zone == ZONE_FAR);
      // Religou no meio da viagem: parte como perto e, sem fix, vai para o transito, nao para 24 h.
      config.count = 1;
      state = nearAfterReset(&config);
      assert(state.zone == ZONE_NEAR);
      assert(nearNext(&config, state, &np, false, 0, 0, 0).zone == ZONE_TRANSIT);
      config.trip = false;
      assert(nearAfterReset(&config).zone == ZONE_FAR);
      config.trip = true;
      // O intervalo curto nunca passa do padrao (ambiente de teste com janela pequena).
      assert(nearIntervalS(ZONE_TRANSIT, &np, 120) == 120);
      // Viagem recebida numa janela sem posicao: adianta o periodico, nunca atrasa.
      PowerRtc pull = {0};
      powerSchedule(&pull, POWER_KIND_PERIODIC, 0, DAY, 0);
      powerPullPeriodic(&pull, 100 * S, 300 * S);
      assert(pull.nextPeriodicUs == 400 * S);
      powerPullPeriodic(&pull, 200 * S, DAY);
      assert(pull.nextPeriodicUs == 400 * S);
    }

    // Janela: GNSS -> rede -> assentar o lacre -> dormir.
    const WindowBudget budget = {60000, 15000, 2, 3, 2500, 280};
    WindowState w;
    WindowInput in;
    memset(&in, 0, sizeof(in));
    in.queueEmpty = true; in.sealSettled = true;
    windowInit(&w, 1000);
    in.now = 5000;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE && w.phase == WINDOW_GNSS);
    in.gnssDone = true;  // coleta concluida (com fix ou por limite de tempo)
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_START_NETWORK && w.phase == WINDOW_NETWORK);
    // Caminho feliz: conecta, publica o status, fila vazia; ainda escuta o cmd por 2,5 s.
    in.now = 8000; in.wifiUp = true; in.mqttUp = true; in.mqttAttempts = 1; in.statusSent = true;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE && w.phase == WINDOW_NETWORK);
    in.now = 10499;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE && w.phase == WINDOW_NETWORK);
    // Um comando retido mantem a janela aberta se a publicacao vazia falhar e libera depois
    // que o cliente MQTT aceita uma nova tentativa.
    bool clearPending = false;
    powerRetainedCommandSeen(&clearPending);
    powerRetainedClearResult(&clearPending, false);
    assert(clearPending && !powerNetworkWorkDone(true, clearPending));
    in.now = 10500; in.queueEmpty = powerNetworkWorkDone(true, clearPending);
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE && w.phase == WINDOW_NETWORK);
    powerRetainedClearResult(&clearPending, true);
    assert(!clearPending && powerNetworkWorkDone(true, clearPending));
    in.now = 10501; in.queueEmpty = powerNetworkWorkDone(true, clearPending);
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE && w.phase == WINDOW_SETTLE && w.end == WINDOW_END_COMPLETE);
    in.sealSettled = false;  // borda do lacre ainda em debounce: espera, mas so ate settleMs
    in.now = 10600;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE);
    in.now = 10501 + 280;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_SLEEP && w.phase == WINDOW_DONE);
    // Fila nao vazia mantem a janela aberta ate o limite total da rede.
    windowInit(&w, 0);
    memset(&in, 0, sizeof(in));
    in.sealSettled = true; in.gnssDone = true; in.now = 0;
    windowStep(&budget, &w, &in);
    in.now = 1000; in.wifiUp = in.mqttUp = in.statusSent = true; in.queueEmpty = false; in.mqttAttempts = 1;
    windowStep(&budget, &w, &in);
    assert(w.phase == WINDOW_NETWORK);
    in.now = 60000;
    windowStep(&budget, &w, &in);
    assert(w.phase == WINDOW_SETTLE && w.end == WINDOW_END_TIMEOUT);
    // Wi-Fi que nao conecta: 2 tentativas de 15 s e desiste, sem repetir sem limite.
    windowInit(&w, 0);
    memset(&in, 0, sizeof(in));
    in.sealSettled = true; in.queueEmpty = true; in.gnssDone = true; in.now = 100;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_START_NETWORK && w.wifiAttempts == 1);
    in.now = 15099;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_NONE);
    in.now = 15100;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_RETRY_WIFI && w.wifiAttempts == 2);
    in.now = 30100;
    windowStep(&budget, &w, &in);
    assert(w.phase == WINDOW_SETTLE && w.end == WINDOW_END_WIFI_FAILED);
    assert(strcmp(windowEndName(w.end), "wifi_falhou") == 0);
    // Wi-Fi ok, broker recusa 3 vezes: desiste.
    windowInit(&w, 0);
    memset(&in, 0, sizeof(in));
    in.sealSettled = true; in.queueEmpty = true; in.gnssDone = true; in.now = 0;
    windowStep(&budget, &w, &in);
    in.now = 4000; in.wifiUp = true; in.mqttAttempts = 2;
    windowStep(&budget, &w, &in);
    assert(w.phase == WINDOW_NETWORK);
    in.mqttAttempts = 3;
    windowStep(&budget, &w, &in);
    assert(w.phase == WINDOW_SETTLE && w.end == WINDOW_END_MQTT_FAILED);
    // Checagem rapida pula o GNSS.
    windowInit(&w, 0);
    memset(&in, 0, sizeof(in));
    in.skipGnss = true; in.now = 10;
    assert(windowStep(&budget, &w, &in) == WINDOW_ACTION_START_NETWORK);
  }
  puts("PASS: coordenadas, distancia, tolerancia, fronteiras NMEA, checksum, fix invalido e regras do ciclo, relogio, limiar, lacre, fila com resumo, bateria e falhas do GNSS e modo economia (prazos, tipo de janela, lacre, limites)");
  return 0;
}
