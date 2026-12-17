// Teste isolado de ligacao. O PlatformIO compila ../main.cpp como firmware principal.
// Autorizacao e ciclo aparecem apenas no diagnostico; sem regras de negocio aqui.
// O LCD I2C (GPIO21/23) e testado pelo firmware principal.
const int BUZZER = 12;         // Saida: som enquanto o lacre esta aberto
const int SW_LACRE = 27;       // Entrada: LOW = lacre fechado, HIGH = aberto
const int SW_REDE = 16;        // Entrada: chave que simula a rede
const int BTN_AUTORIZAR = 15;  // Entrada: botao que autoriza a abertura do lacre
const int BTN_CICLO = 5;       // Entrada: botao que inicia ou encerra o ciclo
const int BTN_AVANCAR = 25;    // Entrada: botao da proxima tela
const int BTN_VOLTAR = 32;     // Entrada: botao da tela anterior
const int POT_BATERIA = 34;    // Entrada analogica (ADC1): potenciometro que simula a bateria
const int GPS_RX = 36;         // Entrada serial: ligada ao TX do modulo GNSS
const int GPS_TX = 17;         // Saida serial: ligada ao RX do modulo GNSS
unsigned long ultimaLeitura = 0;
unsigned long caracteresGps = 0;
bool buzzerLigado = false;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);
  pinMode(BUZZER, OUTPUT);
  pinMode(SW_LACRE, INPUT_PULLUP);
  pinMode(SW_REDE, INPUT_PULLUP);
  pinMode(BTN_AUTORIZAR, INPUT_PULLUP);
  pinMode(BTN_CICLO, INPUT_PULLUP);
  pinMode(BTN_AVANCAR, INPUT_PULLUP);
  pinMode(BTN_VOLTAR, INPUT_PULLUP);
}

void loop() {
  while (Serial2.available()) { Serial2.read(); ++caracteresGps; }
  // Com INPUT_PULLUP, LOW significa chave ligada ao GND ou botão pressionado.
  const bool lacreAberto = digitalRead(SW_LACRE) == HIGH;
  if (lacreAberto != buzzerLigado) {
    buzzerLigado = lacreAberto;
    if (buzzerLigado) tone(BUZZER, 2000);
    else noTone(BUZZER);
  }
  if (millis() - ultimaLeitura < 500) return;
  ultimaLeitura = millis();
  Serial.printf("lacre=%d rede=%d autorizar=%d ciclo=%d avancar=%d voltar=%d bateria_adc=%d gps_chars=%lu\n",
                digitalRead(SW_LACRE), digitalRead(SW_REDE),
                digitalRead(BTN_AUTORIZAR), digitalRead(BTN_CICLO),
                digitalRead(BTN_AVANCAR), digitalRead(BTN_VOLTAR),
                analogRead(POT_BATERIA), caracteresGps);
}
