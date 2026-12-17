#pragma once

// Credenciais fictícias para os testes de integração executados no host.
// Este diretório não fornece PubSubClient.h; portanto, MQTT_ENABLED permanece
// desativado e os testes não tentam abrir uma conexão de rede.
#define TRACKER_WIFI_SSID "teste-host"
#define TRACKER_WIFI_PASSWORD "teste-host"
#define MQTT_HOST "broker.teste"
#define MQTT_PORT 1883
#define MQTT_USER ""
#define MQTT_PASSWORD ""
#define MQTT_TLS 0
