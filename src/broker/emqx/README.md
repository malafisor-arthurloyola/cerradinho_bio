# Broker MQTT local (EMQX no Docker)

O [arquivo Compose](docker-compose.yml) executa o EMQX local para desenvolvimento e bancada com dados fictícios, em uma rede confiável. O broker MQTT local recebe conexões sem TLS e sem autenticação. O teste local cobre a troca de mensagens por MQTT TCP e WebSocket. A validação de TLS, WSS e autenticação no EMQX Cloud exige um ensaio no próprio serviço.

A imagem é `emqx/emqx` com versão fixa (`5.8.9`) e não precisa de licença.

## Como subir

1. Com o Docker em execução, em `src/broker/emqx`: `docker compose up -d`.
2. Abra o painel em http://localhost:18083 (primeiro acesso: usuário `admin`, senha `public`; o painel pede para trocá-la). Só o painel usa esse acesso; o broker MQTT local não pede usuário.
3. Se outro contêiner já usa a 1883, pare-o antes (`docker ps` e `docker stop <nome>`).
4. Para parar: `docker compose down`.

## Como apontar o firmware

1. Descubra o IP do notebook com `ipconfig` (adaptador Wi-Fi, IPv4). Ele muda se a rede mudar. Notebook e ESP32 precisam estar na mesma rede, em 2,4 GHz.
2. Copie `src/firmware/include/secrets.example.h` para `src/firmware/include/secrets.h` e use o **modo 1 (broker local)**: `MQTT_HOST` com esse IP, `MQTT_PORT 1883`, `MQTT_USER ""` e `MQTT_PASSWORD ""`, sem `MQTT_TLS`.
3. Na raiz do repositório, escolha o ambiente correspondente à montagem no [guia do firmware](../../firmware/README.md#escolha-o-ambiente-de-compilação). Por exemplo, use `pio run -e bancada-3botoes -t upload` para o protótipo de três botões. Abra `pio device monitor -b 115200` e procure `[mqtt] conectado` e `[mqtt] status publicado`.

## Como conferir

- No MQTT Explorer (`IP-do-notebook:1883`, sem TLS e sem usuário), assine `guaratracking/#`. Aparecem `online` e `status` (retidos). Publique um texto em `guaratracking/prototipo-001/cmd` e veja `[mqtt] cmd recebido` no Serial.
- No painel (http://localhost:18083) há a lista de clientes e de assinaturas.
- WebSocket para o dashboard (mqtt.js): `ws://IP-do-notebook:8083/mqtt`.
- Para exercitar o dashboard sem o ESP32, siga o [roteiro do frontend com o simulador MQTT](../../frontend/README.md#desenvolvimento-com-o-emqx-local).

### Teste automático do caminho do dashboard

Com o contêiner no ar e Node.js 22 ou superior, rode a partir da raiz do repositório:

```powershell
node src/scripts/test-emqx-local.cjs
```

O teste usa tópicos temporários e dados fictícios. Ele verifica os dois sentidos sem depender do ESP32: um dispositivo simulado publica `status` por MQTT TCP e um dashboard simulado recebe por WebSocket; depois o dashboard publica `cmd` por WebSocket e o dispositivo simulado recebe por MQTT TCP. O teste não altera o broker nem deixa mensagens retidas.

**Resultado em 02/12/2026.** O teste com clientes simulados passou nos dois sentidos. O cliente WebSocket recebeu `status` em `ws://127.0.0.1:8083/mqtt`, e o cliente MQTT TCP recebeu `cmd` em `127.0.0.1:1883`.

## Vários ESP32 no mesmo broker

Cada ESP32 precisa de um nome de conexão único, senão um derruba o outro: defina `MQTT_CLIENT_ID` (e, se quiser separar os tópicos, `MQTT_DEVICE_ID`) no `src/firmware/include/secrets.h`, como mostra `src/firmware/include/secrets.example.h`. Quem muda o `MQTT_DEVICE_ID` publica em `guaratracking/<nome>/...` e continua visível para quem assina `guaratracking/#`.

## Portas

| Porta | Uso |
|---|---|
| 1883 | MQTT do ESP32 |
| 8083 | WebSocket |
| 18083 | Painel de administração |

Outros dispositivos só conectam se o Firewall do Windows liberar a 1883 (e a 8083 para o WebSocket).

## Diferenças para o EMQX Cloud

Para o EMQX Cloud, configure MQTT sobre TLS na porta `8883` no ESP32 e o endpoint WSS no dashboard. Use credenciais de teste com acesso restrito aos tópicos do dispositivo. Preencha a configuração privada do ESP32 conforme o [guia do firmware](../../firmware/README.md#configure-wi-fi-e-mqtt) e a do dashboard conforme o [guia do frontend](../../frontend/README.md#placa-real-no-emqx-cloud).
