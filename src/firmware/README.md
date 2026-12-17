# GuaráTracking — Firmware do ESP32

O firmware Arduino roda no ESP32 Dev Module (`esp32dev`). A partir de um clone do repositório, abra a **raiz** do projeto no VS Code com a extensão PlatformIO IDE ou use o PlatformIO Core (`pio`) no terminal. O [`platformio.ini`](../../platformio.ini) aponta para `src/firmware/main.cpp` e define a plataforma, as bibliotecas e os ambientes de compilação.

Para gravar e monitorar a placa, use um cabo USB de dados e confirme que o sistema reconhece a porta serial. Para a integração MQTT, use uma rede Wi-Fi de 2,4 GHz acessível ao ESP32, sem login por navegador. O EMQX Cloud também requer acesso à internet pela porta TCP `8883`.

## Estrutura do firmware

- [`main.cpp`](main.cpp) reúne a inicialização e a lógica executada no ESP32. Os cabeçalhos em [`src/firmware/include/`](include/) incluem a pinagem, a configuração e as regras usadas pelo firmware.
- [`prototipo_wokwi/`](prototipo_wokwi/README.md) reúne os circuitos principais do Wokwi. [`prototipo_bancada/`](prototipo_bancada/) reproduz no Wokwi a pinagem alternada da bancada com botões.
- [`prototipo_3botoes/`](prototipo_3botoes/README.md) descreve a montagem de três botões e sua simulação. [`placa_do_grupo/`](placa_do_grupo/README.md) reúne as versões da placa, a pinagem e a lista de materiais.

## Escolha o ambiente de compilação

| Ambiente | Quando usar |
|---|---|
| `bancada-3botoes` | Protótipo com ON/OFF, AVANÇAR e VOLTAR. O lacre é simulado no firmware por comando MQTT. Veja a [pinagem de três botões](prototipo_3botoes/README.md). Para montar na placa em vez da protoboard, consulte a [placa do grupo](placa_do_grupo/README.md). |
| `bancada-artefato12-bateria-real` | Ensaio integrado do CT102 com anel físico, LCD, buzzer e leitura da bateria pelo divisor. O `bancada-artefato12` (potenciômetro e dois LEDs) é anterior à dispensa dos LEDs e fica só como registro do teste em computador. Consulte o [roteiro de montagem e aceitação](../../document/outros/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/roteiro-ensaio-artefato12.md). |
| `bancada` ou `bancada-alternada` | Protótipo físico com a pinagem alternada, definida em [`src/firmware/include/config.h`](include/config.h). Veja o [guia de montagem](../../document/outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md). |
| `bancada-antiga` | Montagem com a pinagem dos ensaios históricos. Use apenas se a fiação corresponder a essa montagem. |
| `demo` ou `weekly` | Simulação no Wokwi. Consulte o [guia do simulador](prototipo_wokwi/README.md). |
| `economia-3botoes` ou `economia-3botoes-diario` | Ensaios em que o rádio se conecta em janelas e o ESP32 dorme entre elas. Para telemetria contínua no dashboard, escolha o perfil `bancada-3botoes`. |

## Configure Wi-Fi e MQTT

Se `src/firmware/include/secrets.h` ainda não existir, copie o [arquivo de exemplo](include/secrets.example.h) a partir da raiz. No PowerShell:

```powershell
Copy-Item src/firmware/include/secrets.example.h src/firmware/include/secrets.h
```

Abra somente `src/firmware/include/secrets.h` para preencher a configuração. O Git ignora esse arquivo. Mantenha os valores reais fora do arquivo de exemplo, de capturas de tela e do repositório.

| Configuração | O que preencher |
|---|---|
| `TRACKER_WIFI_SSID` e `TRACKER_WIFI_PASSWORD` | Nome e senha da rede Wi-Fi acessível ao ESP32. |
| `MQTT_HOST` e `MQTT_PORT` | Host do broker, sem esquema ou caminho. Use `8883` para o EMQX Cloud ou `1883` para o Docker local. |
| `MQTT_TLS` | No EMQX Cloud, defina `1` e use a CA indicada no modelo. No Docker local, deixe desabilitado. |
| `MQTT_USER` e `MQTT_PASSWORD` | Credencial MQTT de teste do EMQX Cloud. No broker local padrão, deixe em branco. |
| `MQTT_DEVICE_ID` | Opcional; descomente para usar outro valor. Identifica o dispositivo nos tópicos `guaratracking/<device_id>/...`; use o mesmo valor em `VITE_MQTT_DEVICE_ID` no dashboard. O padrão é `prototipo-001`. |
| `MQTT_CLIENT_ID` | Opcional; descomente para usar outro valor. Nomeia a sessão da placa no broker e deve ser único para cada ESP32 no mesmo broker. O padrão é `guaratracking-prototipo-001`. |

- **Integração online com o dashboard:** no `src/firmware/include/secrets.h`, substitua o bloco do broker local pelo bloco EMQX Cloud, habilite TLS e preencha os valores do ambiente de teste. O ESP32 acessa o host MQTT na porta `8883`. O [dashboard](../frontend/README.md) usa o endpoint WSS do mesmo serviço.
- **Desenvolvimento local:** suba o [EMQX com Docker](../broker/emqx/README.md) e use o IPv4 do computador como `MQTT_HOST`. A placa e o computador precisam estar na mesma rede. O ESP32 usa MQTT TCP em `1883` e o dashboard usa WebSocket em `8083`.

## Compile, grave e confira a conexão

No terminal do PlatformIO, a partir da **raiz** do repositório, execute os comandos abaixo. O exemplo usa a montagem de três botões. Troque `bancada-3botoes` pelo ambiente correspondente à sua placa, se necessário.

```powershell
pio run -e bancada-3botoes
pio device list
pio run -e bancada-3botoes -t upload
pio device monitor -b 115200
```

Se houver mais de uma porta, acrescente `--upload-port` ao comando de gravação e `--port` ao do monitor, seguidos da porta identificada em `pio device list`. Feche o monitor antes de fazer outra gravação.

Com a placa ligada e o broker configurado, procure por `[mqtt] conectado` e `[mqtt] status publicado` no monitor serial. No broker, confira `guaratracking/<device_id>/online` e `guaratracking/<device_id>/status`. Use o mesmo `device_id` e verifique a telemetria no modo **Dispositivo real** do [dashboard](../frontend/README.md).

## Regrave todas as placas em uso

Com vários painéis abertos, o mesmo alarme pode chegar à placa mais de uma vez. O comando `alarme` leva uma `chave` (ativo e motivo), e a placa descarta a mesma chave por 2 minutos, respondendo `"duplicado":true` sem reiniciar o buzzer. Essa proteção fica no firmware: uma placa gravada antes dela ignora a `chave` e toca a cada comando. Ao atualizar o firmware, grave **todas** as placas em uso com o mesmo ambiente e confira no monitor serial que cada uma voltou a publicar o `status`.
