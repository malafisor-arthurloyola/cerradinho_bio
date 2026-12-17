// Comandos do dashboard (topico cmd): o JSON recebido faz o que os botoes fazem na placa
// (ambiente bancada, SWITCH_BUTTONS) e toda resposta traz ok ou erro.
#include <cassert>
#include <cstdio>
#include <cstdint>
#include <string>
#define GUARA_HOST_INTEGRATION 1
#define DEMO_MODE 1
#define SWITCH_BUTTONS 1
#include "../src/firmware/main.cpp"
FakeSerial Serial, Serial2;
int gpio_get_level(gpio_num_t p) { return digitalRead(static_cast<int>(p)); }
FakeWiFi WiFi;
int esp_reset_reason() { return 1; }
static uint32_t fakeMs = 1000;
static int fakePins[64] = {};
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
static void hold(int pin, uint32_t ms) { fakePins[pin] = LOW; run(ms); fakePins[pin] = HIGH; run(150); }
static bool contains(const std::string &text, const char *part) { return text.find(part) != std::string::npos; }
// Envia o JSON ao tratador e devolve o que o dispositivo imprimiu como resposta.
static std::string cmd(const char *json) {
  Serial.output.clear();
  handleDashboardCommand(json, std::strlen(json));
  return Serial.output;
}
static void expectOk(const char *json, const char *id, const char *action) {
  const std::string out = cmd(json);
  const std::string want = std::string("\"id\":\"") + id + "\",\"acao\":\"" + action + "\",\"ok\":true";
  assert(contains(out, want.c_str()));
}
static void expectError(const char *json, const char *error) {
  const std::string out = cmd(json);
  const std::string want = std::string("\"ok\":false,\"erro\":\"") + error + "\"";
  assert(contains(out, want.c_str()));
}
int main() {
  // ---- leitor de JSON ----
  char text[32];
  long number = 0;
  const char *sample = "{ \"id\" : \"a1\", \"acao\":\"rede\",\"segundos\": 30 , \"ok\":true}";
  assert(DashboardCmd::validObject(sample, std::strlen(sample)));
  const char *missingBrace = "{\"acao\":\"ciclo_encerrar\"";
  const char *trailingGarbage = "{\"acao\":\"voltar\"} lixo";
  const char *trailingComma = "{\"acao\":\"voltar\",}";
  const char *duplicateAction = "{\"acao\":\"autorizar\",\"acao\":\"ciclo_encerrar\"}";
  assert(!DashboardCmd::validObject(missingBrace, std::strlen(missingBrace)));
  assert(!DashboardCmd::validObject(trailingGarbage, std::strlen(trailingGarbage)));
  assert(!DashboardCmd::validObject(trailingComma, std::strlen(trailingComma)));
  assert(!DashboardCmd::validObject(duplicateAction, std::strlen(duplicateAction)));
  assert(DashboardCmd::textValue(sample, std::strlen(sample), "id", text, sizeof(text)) && std::strcmp(text, "a1") == 0);
  assert(DashboardCmd::textValue(sample, std::strlen(sample), "acao", text, sizeof(text)) && std::strcmp(text, "rede") == 0);
  assert(DashboardCmd::intValue(sample, std::strlen(sample), "segundos", 1, 3600, &number) && number == 30);
  assert(!DashboardCmd::intValue(sample, std::strlen(sample), "segundos", 60, 3600, &number));  // fora da faixa
  assert(!DashboardCmd::textValue(sample, std::strlen(sample), "valor", text, sizeof(text)));    // ausente
  assert(!DashboardCmd::textValue("{\"acao\":\"a\\\"b\"}", 14, "acao", text, sizeof(text)));       // barra invertida
  assert(!DashboardCmd::textValue("{\"acao\":\"nao fecha", 18, "acao", text, sizeof(text)));       // aspas abertas
  assert(!DashboardCmd::textValue("{\"acao\":x\"y}", 12, "acao", text, sizeof(text)));             // aspas em valor sem aspas
  assert(!DashboardCmd::textValue("{\"acao\":\"muito_muito_muito_longo_demais\"}", 40, "acao", text, 8));

  FakeNVS::reset();
  for (int &pin : fakePins) pin = HIGH;
  setup();
  run(1000);
  assert(poweredOn && simulatedNetworkAvailable() && !stableSeal && !cycleActive);

  // ---- fila de cmd/resposta: preserva os ids na NVS para reenvio ----
  const String failedResponse = "{\"id\":\"falhou-1\",\"acao\":\"autorizar\",\"ok\":true}";
  recordCmdResponseDelivery(failedResponse, false);
  assert(pendingCmdResponses.count == 1);
  assert(std::strcmp(pendingCmdResponses.text[0], failedResponse.c_str()) == 0);
  assert(FakeNVS::bytes.count(CmdResponseSnapshotKeys[0]) +
         FakeNVS::bytes.count(CmdResponseSnapshotKeys[1]) == 1);
  pendingCmdResponses = {};  // simula a RAM perdida em um reinicio
  cmdResponseGeneration = 0;
  cmdResponseSlot = -1;
  restorePendingCmdResponses();
  assert(pendingCmdResponses.count == 1);
  assert(std::strcmp(pendingCmdResponses.text[0], failedResponse.c_str()) == 0);
  assert(removeFirstPendingCmdResponse());
  pendingCmdResponses = {};
  cmdResponseGeneration = 0;
  cmdResponseSlot = -1;
  restorePendingCmdResponses();
  assert(pendingCmdResponses.count == 0);

  // O firmware novo migra uma resposta deixada pelo formato do commit 189bbc4.
  FakeNVS::bytes.erase(CmdResponseSnapshotKeys[0]);
  FakeNVS::bytes.erase(CmdResponseSnapshotKeys[1]);
  const StoredCmdResponseMeta legacyMeta{1};
  const String legacyResponse = "{\"id\":\"legado\",\"acao\":\"autorizar\",\"ok\":true}";
  assert(storage.putBytes(CmdResponseMetaKey, &legacyMeta, sizeof(legacyMeta)) == sizeof(legacyMeta));
  assert(storage.putString("cr0", legacyResponse) == legacyResponse.length());
  pendingCmdResponses = {};
  cmdResponseGeneration = 0;
  cmdResponseSlot = -1;
  restorePendingCmdResponses();
  assert(pendingCmdResponses.count == 1);
  assert(contains(pendingCmdResponses.text[0], "\"id\":\"legado\""));
  assert(removeFirstPendingCmdResponse());

  // ---- erros de formato ----
  expectError("", "json_vazio");
  expectError("{\"acao\":\"ciclo_encerrar\"", "json_invalido");
  assert(!cycleActive && !contains(Serial.output, "ENCERRAMENTO_RECUSADO"));
  expectError("{\"acao\":\"autorizar\",\"acao\":\"ciclo_encerrar\"}", "json_invalido");
  assert(!cycleActive && !seal.authorized);
  expectError("{\"id\":\"x\"}", "acao_ausente");
  expectError("{\"id\":\"x\",\"acao\":\"dancar\"}", "acao_desconhecida");
  const std::string big(300, 'a');
  expectError(("{\"acao\":\"" + big + "\"}").c_str(), "payload_grande");

  // ---- telas do LCD ----
  const Screen screen0 = screens.current();
  expectOk("{\"id\":\"t1\",\"acao\":\"avancar\"}", "t1", "avancar");
  assert(screens.current() != screen0);
  expectOk("{\"id\":\"t2\",\"acao\":\"voltar\"}", "t2", "voltar");
  assert(screens.current() == screen0);

  // ---- ciclo ----
  expectOk("{\"id\":\"c1\",\"acao\":\"ciclo_iniciar\"}", "c1", "ciclo_iniciar");
  assert(cycleActive);
  assert(contains(Serial.output, "\"type\":\"CICLO_INICIADO\""));
  expectError("{\"acao\":\"ciclo_encerrar\"", "json_invalido");
  assert(cycleActive && !contains(Serial.output, "ENCERRAMENTO_RECUSADO"));
  expectError("{\"id\":\"c2\",\"acao\":\"ciclo_iniciar\"}", "ciclo_ativo");
  expectError("{\"id\":\"c3\",\"acao\":\"ciclo_encerrar\"}", "encerramento_recusado");  // sem NF de retorno
  run(5);
  assert(cycleActive && contains(Serial.output, "\"motivo\":\"nf_retorno_ausente\""));
  assert(std::strcmp(shownTop, "Nao encerrado") == 0 && std::strcmp(shownBottom, "falta NF retorno") == 0);

  // ---- lacre simulado ----
  expectOk("{\"id\":\"l1\",\"acao\":\"lacre\",\"valor\":\"aberto\"}", "l1", "lacre");
  assert(stableSeal && seal.violated);
  assert(contains(Serial.output, "\"type\":\"VIOLACAO_LACRE\""));
  expectError("{\"acao\":\"lacre\",\"valor\":\"aberto\"}", "lacre_ja_aberto");
  expectError("{\"acao\":\"lacre\",\"valor\":\"meio\"}", "valor_invalido");
  expectOk("{\"id\":\"l2\",\"acao\":\"lacre\",\"valor\":\"fechado\"}", "l2", "lacre");
  assert(!stableSeal);
  expectError("{\"acao\":\"lacre\",\"valor\":\"fechado\"}", "lacre_ja_fechado");

  // ---- autorizacao e retirada autorizada ----
  const std::string authorization = cmd("{\"id\":\"a1\",\"acao\":\"autorizar\"}");
  const uint64_t validUntil = seal.authorizedAtMs + seal.windowMs;
  const std::string expectedValidity = std::string("\"janela_dias\":3,\"valida_ate_ms\":") +
                                       std::to_string(validUntil);
  assert(contains(authorization, "\"id\":\"a1\",\"acao\":\"autorizar\",\"ok\":true"));
  assert(contains(authorization, "\"type\":\"AUTORIZACAO_REGISTRADA\""));
  assert(contains(authorization, expectedValidity.c_str()));
  hold(Config::SealPin, 120);  // abertura fisica dentro da janela autorizada
  assert(stableSeal && seal.removalInProgress && !seal.violated);
  assert(contains(Serial.output, "\"type\":\"RETIRADA_AUTORIZADA\""));
  assert(!alarmActive && !buzzerOn && std::strcmp(shownTop, "Retirada") == 0);
  hold(Config::SealPin, 120);
  assert(!stableSeal && !seal.removalInProgress);

  // A mesma autorizacao, depois de tres dias, nao impede a violacao nem o buzzer.
  expectOk("{\"id\":\"a2\",\"acao\":\"autorizar\"}", "a2", "autorizar");
  run(static_cast<uint32_t>(seal.windowMs + 5));
  Serial.output.clear();
  hold(Config::SealPin, 120);
  assert(stableSeal && seal.violated && !seal.removalInProgress);
  assert(contains(Serial.output, "\"type\":\"VIOLACAO_LACRE\""));
  assert(alarmActive && buzzerOn && std::strcmp(shownTop, "VIOLACAO") == 0);
  hold(Config::SealPin, 120);
  assert(!stableSeal && !seal.violated);

  // ---- rede simulada: o prazo religa sozinho ----
  expectError("{\"acao\":\"rede\",\"valor\":\"desligada\"}", "segundos_invalido");
  expectError("{\"acao\":\"rede\",\"valor\":\"desligada\",\"segundos\":99999}", "segundos_invalido");
  expectError("{\"acao\":\"rede\",\"valor\":\"talvez\"}", "valor_invalido");
  expectOk("{\"id\":\"r1\",\"acao\":\"rede\",\"valor\":\"desligada\",\"segundos\":2}", "r1", "rede");
  run(100);
  assert(!simulatedNetworkAvailable());
  run(2100);
  assert(simulatedNetworkAvailable() && networkRestoreAt == 0);
  expectOk("{\"acao\":\"rede\",\"valor\":\"desligada\",\"segundos\":30}", "", "rede");
  expectOk("{\"acao\":\"rede\",\"valor\":\"ligada\"}", "", "rede");  // cancela o prazo
  assert(simulatedNetworkAvailable() && networkRestoreAt == 0);

  // ---- alarme manual: 1 a 30 s, o buzzer para sozinho ----
  expectError("{\"acao\":\"alarme\"}", "segundos_invalido");
  expectError("{\"acao\":\"alarme\",\"segundos\":0}", "segundos_invalido");
  expectError("{\"acao\":\"alarme\",\"segundos\":31}", "segundos_invalido");
  assert(!manualAlarmActive);
  expectOk("{\"id\":\"al1\",\"acao\":\"alarme\",\"segundos\":2}", "al1", "alarme");
  assert(manualAlarmActive);
  run(2100);
  assert(!manualAlarmActive && !buzzerOn);

  // ---- alarme repetido por varios paineis: mesma chave dentro de 2 min toca uma vez so ----
  expectOk("{\"id\":\"al2\",\"acao\":\"alarme\",\"segundos\":3,\"chave\":\"a1b2c3d4\"}", "al2", "alarme");
  assert(manualAlarmActive);
  const uint32_t firstStart = manualAlarmStartedAt;
  run(500);
  {
    const std::string dup = cmd("{\"id\":\"al3\",\"acao\":\"alarme\",\"segundos\":3,\"chave\":\"a1b2c3d4\"}");
    assert(contains(dup, "\"ok\":true") && contains(dup, "\"duplicado\":true"));
  }
  assert(manualAlarmStartedAt == firstStart);  // o repetido nao reinicia o buzzer
  run(3100);
  assert(!manualAlarmActive);
  // outra chave (outro ativo ou motivo) toca normalmente
  expectOk("{\"id\":\"al4\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"ffff0000\"}", "al4", "alarme");
  assert(manualAlarmActive);
  run(1100);
  // painel atrasado: o mesmo alarme chega 110 s depois (broker lento); ainda e duplicado
  run(110000 - 1100);
  {
    const std::string late = cmd("{\"id\":\"al7\",\"acao\":\"alarme\",\"segundos\":3,\"chave\":\"ffff0000\"}");
    assert(contains(late, "\"duplicado\":true") && !manualAlarmActive);
  }
  // o comando do primeiro painel se perdeu: o primeiro que chega a placa e o que toca
  expectOk("{\"id\":\"al8\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"0badcafe\"}", "al8", "alarme");
  assert(manualAlarmActive);
  run(1100);
  // alarmes diferentes intercalados: A, B e de novo A dentro da janela; o segundo A e duplicado
  expectOk("{\"id\":\"al9\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"aaaa0001\"}", "al9", "alarme");
  run(1100);
  expectOk("{\"id\":\"al10\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"bbbb0002\"}", "al10", "alarme");
  run(1100);
  {
    const std::string again = cmd("{\"id\":\"al11\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"aaaa0001\"}");
    assert(contains(again, "\"duplicado\":true"));
  }
  // a mesma chave depois da janela de 2 min volta a tocar
  run(AlarmDedupMs);
  {
    const std::string again = cmd("{\"id\":\"al5\",\"acao\":\"alarme\",\"segundos\":1,\"chave\":\"a1b2c3d4\"}");
    assert(contains(again, "\"ok\":true") && !contains(again, "duplicado"));
  }
  assert(manualAlarmActive);
  run(1100);
  // comando sem chave (painel antigo) continua tocando sempre
  expectOk("{\"id\":\"al6\",\"acao\":\"alarme\",\"segundos\":1}", "al6", "alarme");
  assert(manualAlarmActive);
  run(1100);

  // ---- ligar e desligar ----
  expectOk("{\"id\":\"p1\",\"acao\":\"desligar\"}", "p1", "desligar");
  run(50);
  assert(!poweredOn);
  expectError("{\"acao\":\"avancar\"}", "dispositivo_desligado");
  expectError("{\"acao\":\"lacre\",\"valor\":\"aberto\"}", "dispositivo_desligado");
  expectOk("{\"id\":\"p2\",\"acao\":\"ligar\"}", "p2", "ligar");
  run(50);
  assert(poweredOn);

  // ---- NF de remessa e de retorno (RN02, RN11) ----
  expectError("{\"acao\":\"remessa\",\"valor\":\"NF 1\"}", "nf_invalida");  // espaco nao vale
  expectError("{\"acao\":\"remessa\"}", "nf_invalida");
  expectOk("{\"id\":\"n1\",\"acao\":\"remessa\",\"valor\":\"nf-000123\"}", "n1", "remessa");
  assert(std::strcmp(shipmentInvoice, "NF-000123") == 0);
  expectOk("{\"id\":\"n2\",\"acao\":\"nf_retorno\"}", "n2", "nf_retorno");
  assert(returnInvoiceIssued && contains(Serial.output, "\"type\":\"NF_RETORNO_LANCADA\""));
  expectError("{\"acao\":\"nf_retorno\"}", "nf_ja_lancada");  // uma NF de retorno por ciclo
  Serial.output.clear();
  Serial.inject("NF\n");  // a Serial segue a mesma regra
  run(50);
  assert(!contains(Serial.output, "NF_RETORNO_LANCADA"));  // recusada: nao repete o evento

  // ---- RF016 pelo dashboard: mesmo com NF, lacre aberto impede o encerramento ----
  expectOk("{\"acao\":\"lacre\",\"valor\":\"aberto\"}", "", "lacre");
  expectError("{\"id\":\"c-lacre\",\"acao\":\"ciclo_encerrar\"}", "encerramento_recusado");
  run(5);
  assert(cycleActive && contains(Serial.output, "\"motivo\":\"lacre_aberto\""));
  assert(std::strcmp(shownTop, "Nao encerrado") == 0 && std::strcmp(shownBottom, "lacre aberto") == 0);
  expectOk("{\"acao\":\"lacre\",\"valor\":\"fechado\"}", "", "lacre");

  // ---- encerramento com NF de retorno e lacre fechado ----
  expectOk("{\"id\":\"c4\",\"acao\":\"ciclo_encerrar\"}", "c4", "ciclo_encerrar");
  run(5);
  assert(!cycleActive && contains(Serial.output, "\"type\":\"CICLO_ENCERRADO\""));
  assert(std::strcmp(shownTop, "Ciclo encerrado") == 0);
  expectError("{\"acao\":\"ciclo_encerrar\"}", "sem_ciclo_ativo");
  assert(contains(Serial.output, "\"motivo\":\"sem_ciclo_ativo\""));
  expectError("{\"acao\":\"nf_retorno\"}", "sem_ciclo_ativo");  // sem ciclo nao ha NF
  expectError("{\"acao\":\"remessa\",\"valor\":\"NF-1\"}", "sem_ciclo_ativo");

  // ---- comandos e pressoes longas continuam usando o mesmo ciclo ----
  expectOk("{\"id\":\"v1\",\"acao\":\"vincular\"}", "v1", "vincular");
  assert(cycleActive);
  expectOk("{\"acao\":\"nf_retorno\"}", "", "nf_retorno");
  hold(Config::CycleButtonPin, Config::LongPressMs + 200);
  assert(!cycleActive && contains(Serial.output, "\"type\":\"CICLO_ENCERRADO\""));
  hold(Config::CycleButtonPin, Config::LongPressMs + 200);
  assert(cycleActive && contains(Serial.output, "\"type\":\"CICLO_INICIADO\""));

  // ---- encerramento forcado pelo painel: fecha mesmo com lacre aberto e sem NF de retorno ----
  expectOk("{\"acao\":\"lacre\",\"valor\":\"aberto\"}", "", "lacre");
  Serial.output.clear();
  {
    const std::string forced = cmd("{\"id\":\"cf1\",\"acao\":\"ciclo_encerrar\",\"valor\":\"forcado\"}");
    assert(contains(forced, "\"ok\":true") && contains(forced, "\"forcado\":true"));
  }
  run(5);
  assert(!cycleActive && contains(Serial.output, "\"type\":\"CICLO_ENCERRADO\"") && contains(Serial.output, "\"forcado\":true"));
  assert(std::strcmp(shownTop, "Ciclo encerrado") == 0 && std::strcmp(shownBottom, "forcado: painel") == 0);
  expectError("{\"acao\":\"ciclo_encerrar\",\"valor\":\"forcado\"}", "sem_ciclo_ativo");
  expectOk("{\"acao\":\"lacre\",\"valor\":\"fechado\"}", "", "lacre");
  expectOk("{\"id\":\"v2\",\"acao\":\"vincular\"}", "v2", "vincular");  // volta ao ciclo ativo para os casos seguintes
  assert(cycleActive);
  // ---- `posicao` (pedir posicao na hora): atual, historica ou ausente; nunca coordenada zero ----
  haveLatest = false; havePrevious = false;
  std::string out = cmd("{\"id\":\"p1\",\"acao\":\"posicao\"}");
  assert(contains(out, "\"acao\":\"posicao\",\"ok\":true"));
  assert(contains(out, "\"posicao\":\"ausente\",\"latitude\":null,\"longitude\":null,\"idade_s\":null"));
  previousLat = -23.5; previousLon = -46.6; havePrevious = true;
  out = cmd("{\"acao\":\"posicao\"}");
  assert(contains(out, "\"posicao\":\"historica\",\"latitude\":-23.500000,\"longitude\":-46.600000,\"idade_s\":null"));
  latestLat = -22.9; latestLon = -47.1; haveLatest = true; latestAt = fakeMs - 5000;
  out = cmd("{\"acao\":\"posicao\"}");
  assert(contains(out, "\"posicao\":\"atual\",\"latitude\":-22.900000,\"longitude\":-47.100000,\"idade_s\":5"));
  // ---- `cercas` (#269): fora do modo economia o comando e aceito e ignorado, sem gravar ----
  out = cmd("{\"id\":\"g1\",\"acao\":\"cercas\",\"usina\":\"-23.555700,-46.729300,500\",\"viagem\":true}");
  assert(contains(out, "\"ok\":true") && contains(out, "\"ignorado\":\"fora_do_modo_economia\""));
  assert(!nearActive(&nearConfig) && FakeNVS::bytes.count("cercas") == 0);
  // Na economia: grava circulos e viagem na NVS; erro nao altera o que ja estava.
  const auto near = [](const char *json) { return applyNearCommand(json, std::strlen(json)); };
  assert(near("{\"acao\":\"cercas\",\"usina\":\"-23.555700,-46.729300,500\"}") == nullptr);
  assert(!nearConfig.trip);  // sem `viagem` e sem valor anterior, nenhuma viagem comeca
  assert(near("{\"acao\":\"cercas\",\"usina\":\"-23.555700,-46.729300,500\","
              "\"oficina\":\"-23.556600,-46.730900,300\",\"viagem\":true}") == nullptr);
  assert(nearActive(&nearConfig) && nearConfig.circle[1].radiusM == 300.0 && nearState.zone == ZONE_NEAR);
  assert(near("{\"acao\":\"cercas\",\"usina\":\"-23.555700,-46.729300,500\"}") == nullptr);
  assert(nearConfig.trip && nearConfig.count == 1);  // sem `viagem`, mantem a anterior
  assert(std::strcmp(near("{\"acao\":\"cercas\",\"usina\":\"-23.5,-46.7\"}"), "cerca_invalida") == 0);
  assert(std::strcmp(near("{\"acao\":\"cercas\",\"viagem\":\"talvez\"}"), "viagem_invalida") == 0);
  assert(nearConfig.count == 1 && nearConfig.trip);
  nearConfig = {};
  restoreNearConfig();
  assert(nearConfig.count == 1 && nearConfig.trip);
  FakeNVS::failNextWrite = true;
  assert(std::strcmp(near("{\"acao\":\"cercas\",\"viagem\":false}"), "persistencia_falhou") == 0);
  assert(nearConfig.trip);
  restoreNearConfig();
  assert(near("{\"acao\":\"cercas\",\"usina\":\"-23.555700,-46.729300,500\",\"viagem\":false}") == nullptr);
  assert(!nearActive(&nearConfig) && nearState.zone == ZONE_FAR);
  std::puts("PASS: comandos do dashboard (cmd) e leitor de JSON");
  return 0;
}
