# Inteli - Instituto de Tecnologia e Liderança

<p align="center">
<a href="https://www.inteli.edu.br/"><img src="assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" border="0" width="40%"></a>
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

O dispositivo usa um ESP32 com receptor GNSS, LCD, botões, buzzer e um lacre em anel condutivo. Ele publica o estado e os eventos do lacre por MQTT sobre TLS no EMQX Cloud, e o dashboard web, em React, recebe essa telemetria por WebSocket seguro, mostra o estado do lacre, a bateria e os alertas, e envia comandos ao dispositivo. Nos ensaios com a placa física, a violação do lacre durante um ciclo ativo chegou ao dashboard como alerta (CT89), e o encerramento de um ciclo com o lacre aberto foi recusado até o lacre ser fechado e a NF de retorno registrada (CT87). Os detalhes estão na [documentação do projeto](document/documentacao.md).

Projeto no Wokwi: https://wokwi.com/projects/478276108359405569.

## 📁 Estrutura de pastas

Dentre os arquivos e pastas presentes na raiz do projeto, definem-se:

- <b>.gitlab</b>: template dos cards do Kanban (`issue_templates/card-kanban.md`).

- <b>.kiro</b> e <b>.vscode</b>: configurações do ambiente de desenvolvimento, incluindo tarefas e extensões do VS Code.

- <b>assets</b>: imagens e arquivos de apoio da documentação, com uma pasta por seção da `documentacao.md` (`1-introducao`, `2-metodologia`, `3-desenvolvimento-resultados`, `4-conclusoes-recomendacoes`, `5-referencias`). Dentro da seção, cada subseção tem a sua pasta (ex.: `3-desenvolvimento-resultados/3.1.2-swot/`). Itens comuns, como o logo do Inteli, ficam na raiz de `assets`.

- <b>chips</b>: chip GPS/GNSS customizado do Wokwi (`gps.chip.c`, `gps.chip.json`) e o gerador de sentenças NMEA (`nmea.h`).

- <b>docker/emqx</b>: [broker MQTT local](docker/emqx/README.md), com o arquivo Compose e as instruções de conexão do ESP32 e do dashboard.

- <b>document</b>: documentação do projeto (`documentacao.md`) e manual de instruções (`manual-de-instrucoes.md`). Em `outros/` ficam os documentos complementares, organizados pelas mesmas pastas de seção usadas em `assets`, e as orientações da disciplina (`orientacoes/`).

- <b>framekit</b>: arquivo do FrameKit com os requisitos do projeto.

- <b>include</b>: cabeçalhos do firmware com a configuração e as regras portáveis (ciclo, lacre, fila de eventos, bateria, relógio e indicadores).

- <b>scripts</b>: preparação do ambiente, compilação, verificação e exportação para o Wokwi.

- <b>skills</b>: instruções para agentes de IA usadas pelo grupo.

- <b>src</b>: código-fonte do [firmware do ESP32](src/firmware/README.md), incluindo os circuitos do Wokwi e a [placa do grupo](src/firmware/placa_do_grupo/README.md), e do [dashboard web](src/frontend/README.md), com modos de demonstração e MQTT.

- <b>tests</b>: testes das regras e dos indicadores executados em computador, dublês das bibliotecas do Arduino e cenários do Wokwi.

- <b>video</b>: fontes e materiais do vídeo de arquitetura da Sprint 3.

- <b>README.md</b>: guia e visão geral do projeto (este arquivo).

- <b>AGENT.md</b>: convenções do repositório para pessoas e agentes de IA.

- <b>platformio.ini</b>: ambientes de compilação para os circuitos simulados e as montagens físicas. O [guia do firmware](src/firmware/README.md) indica qual perfil corresponde à montagem.

## 🔧 Execução dos projetos

- [Firmware do ESP32](src/firmware/README.md) — escolha da pinagem de bancada, configuração de Wi-Fi e MQTT, compilação e gravação.
- [Dashboard web](src/frontend/README.md) — instalação a partir do clone, demonstração e conexão com a placa real.
- [Broker EMQX local](docker/emqx/README.md) — ambiente Docker para testes de desenvolvimento.

Escolha o modo conforme o que deseja verificar:

| Modo | Onde começar |
| --- | --- |
| Dashboard em Demonstração | [Execute o frontend](src/frontend/README.md#executar). O painel usa dados fictícios e funciona sem broker e sem ESP32. |
| Integração MQTT local | [Suba o EMQX com Docker](docker/emqx/README.md#como-subir) e siga o [roteiro com simulador MQTT](src/frontend/README.md#desenvolvimento-com-o-emqx-local). O simulador usa MQTT TCP na porta `1883` e o dashboard usa WebSocket na `8083`. |
| ESP32 e dashboard no EMQX Cloud | [Configure e grave o firmware](src/firmware/README.md) e siga o [roteiro do dashboard com a placa real](src/frontend/README.md#placa-real-no-emqx-cloud). O ESP32 usa MQTT sobre TLS e o navegador usa o endpoint WSS do mesmo broker. |

### Ambiente

- Placa `esp32dev`, framework Arduino, Espressif32 `6.12.0`, TinyGPSPlus `1.0.3` e LiquidCrystal_I2C `1.1.4` (LCD do protótipo V2).
- VS Code com as extensões PlatformIO e Wokwi, Python 3.10+ para os scripts e uma [versão do Node.js compatível com o frontend](src/frontend/README.md#executar) para rodar o painel.
- Configure Wi-Fi e MQTT para o ESP32 em `include/secrets.h`, usando `include/secrets.example.h` como modelo. `include/config.local.h` é opcional para ajustar a rede da simulação. Ambos os arquivos de configuração pessoal são ignorados pelo Git.

### Compilação e verificação

No Windows, com PowerShell, na raiz do repositório:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build.ps1 -Environment weekly
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build.ps1 -Environment bancada
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify.ps1
```

Com o PlatformIO instalado globalmente, as compilações equivalem a `pio run -e demo`, `pio run -e weekly` e `pio run -e bancada`. Escolha o ambiente físico de acordo com a pinagem descrita no [guia do firmware](src/firmware/README.md). As ferramentas locais são instaladas em `.tools/`. Em Linux/macOS, com `g++` e Python, `bash scripts/verify-host.sh` executa os testes das regras e da classe `ScreenController` (telas do LCD), e `bash scripts/check-firmware-syntax.sh` compila o `main.cpp` com dublês do Arduino. São testes em computador e não substituem a compilação para ESP32 nem a simulação no Wokwi.

### Simulação no Wokwi

1. Compile os dois ambientes e gere o chip GPS (`scripts/setup.ps1` e `scripts/build.ps1`).
2. Abra a raiz do repositório no VS Code, selecione `src/firmware/prototipo_wokwi/wokwi.toml` com **Wokwi: Select Config File** e inicie **Wokwi: Start Simulator**.
3. Para o ambiente `weekly`, selecione `wokwi.weekly.toml` e compile o ambiente correspondente.
4. Para publicar no Wokwi web, prepare os arquivos com `python scripts/export-wokwi.py` e siga o [guia do circuito](src/firmware/prototipo_wokwi/README.md).

No ambiente `demo`, a localização é coletada a cada 30 segundos e 1 s simula 1 dia nas regras de ciclo. No `weekly`, a coleta ocorre a cada sete dias reais. A autonomia da bateria e a cobertura em oficinas ainda dependem de medições em campo.

### Execução no ESP32 físico

Siga o [guia do firmware](src/firmware/README.md) para escolher a montagem, configurar o broker, gravar a placa via USB e conferir a publicação de telemetria no monitor serial.

### Verificações locais

As verificações em computador, a auditoria da documentação e a compilação para ESP32 podem ser executadas localmente com `scripts/verify-host.sh`, `scripts/audit-docs.py` e PlatformIO. O cenário `tests/wokwi-ci/smoke.yaml` permanece disponível para testes manuais com o Wokwi CLI.

## 🗃 Histórico de lançamentos

* 0.5.0 - 15/12/2026
    * Sprint 5: arquitetura refinada da solução, protótipo final com a placa do grupo soldada, manual de instruções final e vídeo de demonstração.

* 0.4.0 - 05/12/2026
    * Sprint 4: arquitetura do protótipo, placa do grupo em KiCad, ESP32 físico conectado ao EMQX Cloud por MQTT sobre TLS, dashboard recebendo a telemetria por WebSocket seguro, lacre em anel condutivo, violação do lacre com alerta no dashboard (CT89) e recusa de encerramento com o lacre aberto (CT87).

* 0.3.0 - 21/11/2026
    * Sprint 3: metodologia RM-ODP, arquitetura da solução, protótipo com MQTT e I2C publicando o estado e os eventos do lacre num broker e recebendo comandos do dashboard, e primeira versão do dashboard web.

* 0.2.0 - 05/11/2026
    * Sprint 2: jornadas atual e futura e storyboard de Geraldo, oito requisitos não funcionais, matriz de rastreabilidade atualizada, testes no Wokwi V2 e protótipo físico offline com ESP32, GPS, LCD e alerta de violação do lacre.

* 0.1.0 - 24/10/2026
    * Sprint 1: entendimento do negócio (contexto da indústria, Cinco Forças de Porter, SWOT, Value Proposition Canvas, matriz de riscos, política de privacidade e BOM), personas, requisitos funcionais, regras de negócio, matriz de rastreabilidade e protótipo inicial no Wokwi com os casos de teste CT01–CT23 e CT35.

## 📋 Licença

<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><span property="dct:title">GuaráTracking</span> by <span property="cc:attributionName">Inteli, <a href="https://www.linkedin.com/in/arthur-loyola/">Arthur Dantas Pereira Loyola</a>, <a href="https://www.linkedin.com/in/brunoframos/">Bruno Fernandes Ramos</a>, <a href="https://www.linkedin.com/in/guilhermenunesfernandesesilva/">Guilherme Nunes Fernandes e Silva</a>, <a href="https://www.linkedin.com/in/heloisa-kadota/">Heloísa Noda Kadota</a>, <a href="https://www.linkedin.com/in/luiz-cazelatto/">Luiz Gustavo Campos Cazelatto</a>, <a href="https://www.linkedin.com/in/pablo-marchina/">Pablo Marchina</a> e <a href="https://www.linkedin.com/in/racheldurantesilvestre/">Rachel Durante Silvestre</a> (Grupo G01)</span> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Creative Commons Attribution 4.0 International<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1" alt="CC"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1" alt="BY"></a></p>
