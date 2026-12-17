# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href="https://www.inteli.edu.br/"><img src="assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0" width="40%"></a>
</p>

<p align="center">
<a href="https://www.cerradinhobio.com.br/"><img src="assets/cerradinhobio.png" alt="CerradinhoBio, parceira do projeto" border="0" width="215"></a>
</p>

# GuaráTracking — rastreamento de equipamentos em manutenção externa

## G01

## 👨‍🎓 Integrantes

- [Arthur Dantas Pereira Loyola](https://www.linkedin.com/in/arthur-loyola/)
- [Bruno Fernandes Ramos](https://www.linkedin.com/in/brunoframos/)
- [Guilherme Nunes Fernandes e Silva](https://www.linkedin.com/in/guilhermenunesfernandesesilva/)
- [Heloísa Noda Kadota](https://www.linkedin.com/in/heloisa-kadota/)
- [Luiz Gustavo Campos Cazelatto](https://www.linkedin.com/in/luiz-cazelatto/)
- [Pablo Marchina](https://www.linkedin.com/in/pablo-marchina/)
- [Rachel Durante Silvestre](https://www.linkedin.com/in/racheldurantesilvestre/)

## 👩‍🏫 Professores

### Orientadora

- [Camila Naves Arantes](https://www.linkedin.com/in/camilanarantes/)

### Instrutores

- [Bruna Mayer](https://www.linkedin.com/in/bruna-mayer/)
- [Egon Daxbacher](https://www.linkedin.com/in/egondaxbacher/)
- [Fernando Pizzo](https://www.linkedin.com/in/fernandopizzo/)
- [Laiza Ribeiro](https://www.linkedin.com/in/laizaribeiro/)
- [Ovídio Netto](https://www.linkedin.com/in/ovidio-netto/)

## 📜 Descrição

O GuaráTracking é uma solução IoT desenvolvida com a **CerradinhoBio** para acompanhar equipamentos enviados à manutenção externa. Cada ciclo de manutenção recebe um dispositivo reutilizável, fixado ao equipamento com um lacre e vinculado à nota fiscal de remessa, ao fornecedor, ao responsável e ao prazo previsto. O dispositivo informa periodicamente a última localização GNSS válida e registra eventos de lacre; o fluxo de manutenção prevê cálculo de dias fora, avisos de atraso e permanência (referência inicial de 150 dias) e histórico por ciclo quando a TAG é reutilizada. O projeto prevê uma API para consulta dos dados por ferramentas de BI. A proposta reduz consultas dispersas e cobranças manuais entre PCM, Fiscal e Logística.

O dispositivo usa um ESP32 com receptor GNSS, LCD, botões, buzzer e um lacre em anel condutivo. Quando o anel é aberto sem autorização, o LCD mostra a violação e o buzzer toca em bipes intermitentes até o lacre ser fechado, por no máximo 30 segundos. O dispositivo publica o estado e os eventos do lacre por MQTT sobre TLS no EMQX Cloud, e o dashboard web, em React, recebe essa telemetria por WebSocket seguro, mostra o estado do lacre, a bateria e os alertas, e envia comandos ao dispositivo. Nos ensaios com a placa física, a violação do lacre durante um ciclo ativo chegou ao dashboard como alerta (CT89), e o encerramento de um ciclo com o lacre aberto foi recusado até o lacre ser fechado e a NF de retorno registrada (CT87). Os detalhes estão na [documentação do projeto](document/documentacao.md).

Projeto no Wokwi: https://wokwi.com/projects/478276108359405569.

## 🎥 Link de Demonstração

O vídeo abaixo (2 min 24 s, narrado e com legendas) apresenta o problema, a solução e o protótipo em funcionamento com o dashboard, da abertura do ciclo ao encerramento, passando pela violação do lacre. Os cadastros são fictícios e a posição no mapa é simulada. As cenas do painel foram gravadas antes do login por perfil; hoje cada conta vê só o próprio perfil. O sistema não envia SMS nem e-mail: os alertas aparecem no painel, no LCD e no buzzer.

[![Prévia do vídeo de demonstração: o protótipo do GuaráTracking ao lado do notebook com o dashboard aberto](assets/videoDemonstracao.jpg)](https://youtu.be/FUAS-HSJmuE)

*Clique na imagem para assistir no YouTube: [link do vídeo](https://youtu.be/FUAS-HSJmuE).*

## 📁 Estrutura de pastas

Dentre os arquivos e pastas presentes na raiz do projeto, definem-se:

- <b>.gitlab</b>: templates dos cards do Kanban (`issue_templates/`) e dos merge requests (`merge_request_templates/`).

- <b>.vscode</b>: configurações do ambiente de desenvolvimento, com tarefas e extensões do VS Code.

- <b>assets</b>: imagens e arquivos de apoio da documentação, com uma pasta por seção da `documentacao.md` (`1-introducao`, `2-metodologia`, `3-desenvolvimento-resultados`, `4-conclusoes-recomendacoes`, `5-referencias`). Dentro da seção, cada subseção tem a sua pasta (ex.: `3-desenvolvimento-resultados/3.1.2-swot/`). Itens comuns, como os logos do Inteli e da CerradinhoBio, ficam na raiz de `assets`.

- <b>document</b>: documentação do projeto (`documentacao.md`) e manual de instruções (`manual-de-instrucoes.md` e o PDF). Em `outros/` ficam os documentos complementares, organizados pelas mesmas pastas de seção usadas em `assets`, as orientações da disciplina (`orientacoes/`) e o arquivo do FrameKit com os requisitos do projeto (`framekit/`).

- <b>src</b>: todo o código do projeto, com uma pasta por componente:

    - <b>src/firmware</b>: código do [firmware do ESP32](src/firmware/README.md), com os circuitos do Wokwi e a [placa do grupo](src/firmware/placa_do_grupo/README.md). Na mesma pasta, `include/` tem os cabeçalhos com a configuração e as regras portáveis (ciclo, lacre, fila de eventos, bateria, relógio e indicadores), `chips/` tem o chip GPS/GNSS customizado do Wokwi e o gerador de sentenças NMEA, e `tests/` tem os testes executados em computador, os dublês das bibliotecas do Arduino e os cenários do Wokwi.

    - <b>src/frontend</b>: [dashboard web](src/frontend/README.md), com modos de demonstração e MQTT.

    - <b>src/broker</b>: [broker MQTT local](src/broker/emqx/README.md) (EMQX), com o arquivo Compose e as instruções de conexão do ESP32 e do dashboard.

    - <b>src/scripts</b>: preparação do ambiente, compilação, verificação, exportação para o Wokwi e geradores dos desenhos da documentação e da case.

    - <b>src/video</b>: fontes e materiais do vídeo de arquitetura da Sprint 3.

- <b>README.md</b>: guia e visão geral do projeto (este arquivo).

- <b>CONTRIBUTING.md</b>: convenções do grupo para contribuir com o repositório (nomes, Git, cards e dados restritos).

- <b>platformio.ini</b>: ambientes de compilação para os circuitos simulados e as montagens físicas. O [guia do firmware](src/firmware/README.md) indica qual perfil corresponde à montagem.

```
├── .gitlab/         modelos dos cards e dos merge requests
├── .vscode/         tarefas e extensões do VS Code
├── assets/          imagens e vídeos da documentação
├── document/        documentação, manual e outros/
├── src/
│   ├── firmware/    código do ESP32
│   │   ├── include/ cabeçalhos do firmware
│   │   ├── chips/   chip GPS do Wokwi
│   │   └── tests/   testes em computador
│   ├── frontend/    dashboard web
│   ├── broker/      broker MQTT local (EMQX)
│   ├── scripts/     preparação, compilação e verificação
│   └── video/       vídeo de arquitetura
├── CONTRIBUTING.md
├── platformio.ini
└── README.md
```

## 💻 Tecnologias utilizadas

| Parte | Tecnologia | Versão |
| --- | --- | --- |
| Firmware | C++ com framework Arduino, na plataforma Espressif32 | 6.12.0 |
| Firmware | PlatformIO Core (compilação e gravação) | 6.2.0 |
| Firmware | TinyGPSPlus (posição GNSS) | 1.0.3 |
| Firmware | LiquidCrystal_I2C (LCD) | 1.1.4 |
| Firmware | PubSubClient (MQTT) | 2.8 |
| Dashboard | Node.js | 22.22.2 ou posterior na série 22 |
| Dashboard | TypeScript | 5.8.3 |
| Dashboard | React | 19.3.1 |
| Dashboard | Vite | 6.4.6 |
| Dashboard | MQTT.js (telemetria por WebSocket) | 5.16.1 |
| Dashboard | MapLibre GL JS (mapa) | 5.24.1 |
| Broker na nuvem | EMQX Cloud Serverless, com MQTT sobre TLS e WebSocket seguro | Serviço gerenciado |
| Broker local | EMQX em Docker | 5.8.9 |
| Simulação | Wokwi | Serviço web e extensão do VS Code |

As versões do firmware estão fixadas no [`platformio.ini`](platformio.ini), as do dashboard no [`package-lock.json`](src/frontend/package-lock.json) e a do broker local no [`docker-compose.yml`](src/broker/emqx/docker-compose.yml).

## 🔧 Execução dos projetos

- [Firmware do ESP32](src/firmware/README.md) — escolha da pinagem de bancada, configuração de Wi-Fi e MQTT, compilação e gravação.
- [Dashboard web](src/frontend/README.md) — instalação a partir do clone, demonstração e conexão com a placa real.
- [Manual de instruções](document/manual-de-instrucoes.md) — montagem, instalação, configuração, operação e descarte.
- [Broker EMQX local](src/broker/emqx/README.md) — ambiente Docker para testes de desenvolvimento.

Escolha o modo conforme o que deseja verificar:

| Modo | Onde começar |
| --- | --- |
| Dashboard em Demonstração | [Execute o frontend](src/frontend/README.md#executar). O painel usa dados fictícios e funciona sem broker e sem ESP32. |
| Integração MQTT local | [Suba o EMQX com Docker](src/broker/emqx/README.md#como-subir) e siga o [roteiro com simulador MQTT](src/frontend/README.md#desenvolvimento-com-o-emqx-local). O simulador usa MQTT TCP na porta `1883` e o dashboard usa WebSocket na `8083`. |
| ESP32 e dashboard no EMQX Cloud | [Configure e grave o firmware](src/firmware/README.md) e siga o [roteiro do dashboard com a placa real](src/frontend/README.md#placa-real-no-emqx-cloud). O ESP32 usa MQTT sobre TLS e o navegador usa o endpoint WSS do mesmo broker. |

### Ambiente

- Placa `esp32dev`, framework Arduino, Espressif32 `6.12.0`, TinyGPSPlus `1.0.3`, LiquidCrystal_I2C `1.1.4` (LCD) e PubSubClient `2.8` (MQTT). O PlatformIO instala as bibliotecas na primeira compilação.
- VS Code com as extensões PlatformIO IDE (PlatformIO Core `6.2.0`) e Wokwi, Python 3.10+ para os scripts e Node.js `22.22.2` ou posterior na série 22 para o painel. As [outras séries aceitas](src/frontend/README.md#executar) estão no guia do dashboard.
- Arduino IDE 2.x, opcional, para verificar o [teste de ligações do circuito](src/firmware/prototipo_wokwi/README.md): placa ESP32 Dev Module, pacote `esp32` da Espressif `2.0.17`, sem bibliotecas adicionais.
- Configure Wi-Fi e MQTT para o ESP32 em `src/firmware/include/secrets.h`, usando `src/firmware/include/secrets.example.h` como modelo. `src/firmware/include/config.local.h` é opcional para ajustar a rede da simulação. Ambos os arquivos de configuração pessoal são ignorados pelo Git.

### Compilação e verificação

No Windows, com PowerShell, na raiz do repositório:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\src\scripts\setup.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\src\scripts\build.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\src\scripts\build.ps1 -Environment weekly
powershell -NoProfile -ExecutionPolicy Bypass -File .\src\scripts\build.ps1 -Environment bancada
powershell -NoProfile -ExecutionPolicy Bypass -File .\src\scripts\verify.ps1
```

Com o PlatformIO instalado globalmente, as compilações equivalem a `pio run -e demo`, `pio run -e weekly` e `pio run -e bancada`. Escolha o ambiente físico de acordo com a pinagem descrita no [guia do firmware](src/firmware/README.md). As ferramentas locais são instaladas em `.tools/`. Em Linux/macOS, com `g++` e Python, `bash src/scripts/verify-host.sh` executa os testes das regras e da classe `ScreenController` (telas do LCD), e `bash src/scripts/check-firmware-syntax.sh` compila o `main.cpp` com dublês do Arduino. São testes em computador e não substituem a compilação para ESP32 nem a simulação no Wokwi.

### Simulação no Wokwi

1. Compile os dois ambientes e gere o chip GPS (`src/scripts/setup.ps1` e `src/scripts/build.ps1`).
2. Abra a raiz do repositório no VS Code, selecione `src/firmware/prototipo_wokwi/wokwi.toml` com **Wokwi: Select Config File** e inicie **Wokwi: Start Simulator**.
3. Para o ambiente `weekly`, selecione `wokwi.weekly.toml` e compile o ambiente correspondente.
4. Para publicar no Wokwi web, prepare os arquivos com `python src/scripts/export-wokwi.py` e siga o [guia do circuito](src/firmware/prototipo_wokwi/README.md).

No ambiente `demo`, a localização é coletada a cada 30 segundos e 1 s simula 1 dia nas regras de ciclo. No `weekly`, a coleta ocorre a cada sete dias reais. A autonomia da bateria e a cobertura em oficinas ainda dependem de medições em campo.

### Execução no ESP32 físico

1. Copie `src/firmware/include/secrets.example.h` para `src/firmware/include/secrets.h` e preencha a rede Wi-Fi de 2,4 GHz e o broker, conforme o [guia do firmware](src/firmware/README.md#configure-wi-fi-e-mqtt).
2. Ligue a placa por um cabo USB de dados e, no terminal do PlatformIO, na raiz do repositório, compile, grave e abra o monitor serial. O exemplo usa a montagem de três botões; para outra montagem, troque o ambiente pelo indicado no [guia](src/firmware/README.md#escolha-o-ambiente-de-compilação).

    ```powershell
    pio run -e bancada-3botoes
    pio run -e bancada-3botoes -t upload
    pio device monitor -b 115200
    ```

3. Confira no monitor serial as mensagens `[mqtt] conectado` e `[mqtt] status publicado`.
4. Abra o dashboard no modo **Dispositivo real**, com o mesmo identificador do dispositivo, para ver os dados chegando. Os passos estão no [roteiro da placa real](src/frontend/README.md#placa-real-no-emqx-cloud).

### Verificações locais

As verificações em computador, a auditoria da documentação e a compilação para ESP32 podem ser executadas localmente com `src/scripts/verify-host.sh`, `src/scripts/audit-docs.py` e PlatformIO. O cenário `src/firmware/tests/wokwi-ci/smoke.yaml` permanece disponível para testes manuais com o Wokwi CLI.

## 🗃 Histórico de lançamentos

* 0.5.0 - 15/12/2026 (tag `SPRINT5`, commit `3447dfd`)
    * Sprint 5: arquitetura refinada da solução, protótipo final com a placa do grupo soldada, manual de instruções final e vídeo de demonstração.

* 0.4.0 - 04/12/2026 (tag `SPRINT4`, commit `b287d0b`)
    * Sprint 4: arquitetura do protótipo, placa do grupo em KiCad, ESP32 físico conectado ao EMQX Cloud por MQTT sobre TLS, dashboard recebendo a telemetria por WebSocket seguro, lacre em anel condutivo, violação do lacre com alerta no dashboard (CT89) e recusa de encerramento com o lacre aberto (CT87).

* 0.3.0 - 20/11/2026 (tag `SPRINT3`, commit `9234566`)
    * Sprint 3: metodologia RM-ODP, arquitetura da solução, protótipo com MQTT e I2C publicando o estado e os eventos do lacre num broker e recebendo comandos do dashboard, e primeira versão do dashboard web.

* 0.2.0 - 06/11/2026 (tag `SPRINT2`, commit `8808f89`)
    * Sprint 2: jornadas atual e futura e storyboard de Geraldo, oito requisitos não funcionais, matriz de rastreabilidade atualizada, testes no Wokwi V2 e protótipo físico offline com ESP32, GPS, LCD e alerta de violação do lacre.

* 0.1.0 - 23/10/2026 (tag `SPRINT1`, commit `2650e28`)
    * Sprint 1: entendimento do negócio (contexto da indústria, Cinco Forças de Porter, SWOT, Value Proposition Canvas, matriz de riscos, política de privacidade e BOM), personas, requisitos funcionais, regras de negócio, matriz de rastreabilidade e protótipo inicial no Wokwi com os casos de teste CT01–CT23 e CT35.

## 📚 Referências

- CERRADINHOBIO. *CerradinhoBio*. Disponível em: https://www.cerradinhobio.com.br/negocios-e-atividades/cerradinhobio/. Acesso em: 15 out. 2026.
- ESPRESSIF SYSTEMS. *Sleep Modes — ESP32, ESP-IDF v4.4.3*. Disponível em: https://docs.espressif.com/projects/esp-idf/en/v4.4.3/esp32/api-reference/system/sleep_modes.html. Acesso em: 21 out. 2026.
- INTERNATIONAL TELECOMMUNICATION UNION. *Information technology — Open Distributed Processing — Reference Model: Overview*. Recomendação ITU-T X.901 (08/1997). Genebra: ITU, 1997. Disponível em: https://www.itu.int/rec/T-REC-X.901-199708-I/en. Acesso em: 10 nov. 2026.
- WOKWI. *Custom Chips API — Getting Started*. Disponível em: https://docs.wokwi.com/chips-api/getting-started. Acesso em: 21 out. 2026.

A lista completa está na [seção 5 da documentação](document/documentacao.md#c5).

## 📋 Licença

<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><span property="dct:title">GuaráTracking</span> by <span property="cc:attributionName">Inteli, <a href="https://www.linkedin.com/in/arthur-loyola/">Arthur Dantas Pereira Loyola</a>, <a href="https://www.linkedin.com/in/brunoframos/">Bruno Fernandes Ramos</a>, <a href="https://www.linkedin.com/in/guilhermenunesfernandesesilva/">Guilherme Nunes Fernandes e Silva</a>, <a href="https://www.linkedin.com/in/heloisa-kadota/">Heloísa Noda Kadota</a>, <a href="https://www.linkedin.com/in/luiz-cazelatto/">Luiz Gustavo Campos Cazelatto</a>, <a href="https://www.linkedin.com/in/pablo-marchina/">Pablo Marchina</a> e <a href="https://www.linkedin.com/in/racheldurantesilvestre/">Rachel Durante Silvestre</a> (Grupo G01)</span> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Creative Commons Attribution 4.0 International<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1" alt="CC"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1" alt="BY"></a></p>
