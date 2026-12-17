# Guarátracking — Frontend v1.0

Painel operacional de equipamentos remetidos à manutenção externa. A identidade segue o guia Guarátracking v2. A aplicação oferece dois modos separados: demonstração com dados sintéticos e integração MQTT por WebSocket com o protótipo.

O painel não tem backend próprio nem emite NF. A carteira, as cercas, os avisos e as oficinas ficam num banco Supabase, com login (veja [Acesso](#acesso)). A demonstração usa dados fictícios, e a integração MQTT mantém telemetria e comandos na sessão do navegador.

## Executar

Pré-requisitos: npm e uma versão do Node.js compatível com as dependências do `package-lock.json`. Use Node.js 22.22.2 ou posterior na série 22, 24.15.0 ou posterior na série 24, ou 26.0.0 ou posterior. A partir da raiz de um clone do repositório:

```bash
cd src/frontend
npm ci
npm run dev
```

Abra `http://localhost:5173` ou a URL exibida pelo Vite. Em um clone sem configuração MQTT, o painel começa em **Demonstração**. Nesse modo, o Service Worker do MSW intercepta as chamadas à API de demonstração. O `postinstall` gera `public/mockServiceWorker.js`. Se os scripts de instalação estiverem desabilitados, execute `npx msw init public --save` em `src/frontend`. Use `localhost` ou HTTPS para permitir o Service Worker.

## Acesso

Com `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` preenchidas, o painel pede usuário e senha (Supabase Auth; o nome vira `nome@guaratracking.test`) antes de mostrar qualquer tela. Cada conta tem um papel e abre só a área dele, além das telas comuns de consulta:

| Papel (`app_metadata.papel`) | Pessoa | Área |
|---|---|---|
| `pcm` | Geraldo | `/` e `/ativos/novo` |
| `fiscal` | Clarice | `/fiscal` |
| `logistica` | Izidio | `/logistica` |

A separação por papel vale na navegação. No banco, as três contas leem e gravam as mesmas tabelas; sem papel, nenhuma linha é visível. A criação das contas está no [README do banco](supabase/README.md). Sem as variáveis do banco, o `npm run dev` abre direto, sem login, e um build publicado fica fechado.

## Configurar MQTT

Em `src/frontend`, copie [`.env.mqtt.example`](.env.mqtt.example) para `.env.local` se esse arquivo ainda não existir. No PowerShell, use `Copy-Item .env.mqtt.example .env.local`. O `.env.local` é ignorado pelo Git.

| Variável | Valor ou função |
|---|---|
| `VITE_DATA_SOURCE` | `mqtt` para usar o broker ou `demo` para iniciar com dados fictícios. A última escolha feita no seletor do painel prevalece no navegador. |
| `VITE_MQTT_SOURCE` | `esp32` para a placa real ou `simulator` para o simulador MQTT. |
| `VITE_MQTT_URL` | Endpoint **WebSocket** do broker. Use `ws://127.0.0.1:8083/mqtt` no Docker local ou a URL `wss://` informada pelo EMQX Cloud. |
| `VITE_MQTT_DEVICE_ID` | Identificador do dispositivo nos tópicos. Use o mesmo `MQTT_DEVICE_ID` do firmware ou simulador. O padrão é `prototipo-001`. |
| `VITE_MQTT_USERNAME` e `VITE_MQTT_PASSWORD` | Credencial MQTT de teste para o Cloud. No broker local padrão, deixe ambos vazios. |

> O Vite expõe as variáveis `VITE_*` ao navegador. Para ensaios locais com o Cloud, use uma credencial MQTT temporária e restrita aos tópicos e às operações de teste. Mantenha credenciais reais fora do Git e de capturas. Para publicar o dashboard, use configuração sem segredos no código entregue ao navegador.

O painel assina `status`, `evento`, `online` e `cmd/resposta` e publica em `cmd`, sempre sob `guaratracking/<device_id>/`. A interface usa os dados publicados pelo dispositivo. Se uma posição válida ainda não tiver sido publicada, a tela indica que a posição está indisponível.

### Placa real no EMQX Cloud

1. Configure e grave a placa conforme o [guia do firmware](../firmware/README.md). Confirme que o ESP32 está publicando `status` no EMQX Cloud.
2. Em `.env.local`, defina `VITE_DATA_SOURCE=mqtt`, `VITE_MQTT_SOURCE=esp32` e o `VITE_MQTT_DEVICE_ID` da placa. Copie o endpoint **WSS** do mesmo EMQX Cloud para `VITE_MQTT_URL` e preencha a credencial de teste. O endpoint WSS do navegador é diferente do endereço MQTT sobre TLS na porta `8883` usado pelo firmware.
3. Execute `npm run dev` em `src/frontend`. Se o Vite já estiver rodando, reinicie-o após editar `.env.local`.
4. No navegador, selecione **Dispositivo real** se a demonstração tiver ficado selecionada. Abra **Dispositivos** e confira o identificador da placa, a comunicação e a telemetria recebida.

### Desenvolvimento com o EMQX local

1. Com o Docker em execução, rode `docker compose up -d` em `docker/emqx`. Veja o [guia do broker local](../../docker/emqx/README.md).
2. Em `src/frontend/.env.local`, use `VITE_DATA_SOURCE=mqtt`, `VITE_MQTT_SOURCE=simulator`, `VITE_MQTT_URL=ws://127.0.0.1:8083/mqtt` e `VITE_MQTT_DEVICE_ID=prototipo-001`. Deixe usuário e senha vazios.
3. Em um terminal aberto em `src/frontend`, execute o simulador:

   ```powershell
   npm run simulate:mqtt
   ```

4. Em outro terminal na mesma pasta, execute:

   ```powershell
   npm run dev
   ```

O simulador publica telemetria e eventos fictícios. Para testar a placa no broker local, encerre o simulador e use `VITE_MQTT_SOURCE=esp32` com o `device_id` real. Configure no firmware o IPv4 do computador e a porta TCP `1883`. O navegador continua usando WebSocket na porta `8083`.

Para reproduzir no broker o trecho dashboard do CT90, inicie o simulador com `MQTT_BATTERY_CT90=1`. Ele publica, nessa ordem, 26%, 20%, 19% e `BATERIA_BAIXA`:

```powershell
$env:MQTT_BATTERY_CT90="1"
npm run simulate:mqtt
```

Essa reprodução valida broker e dashboard, mas não substitui o ensaio do GPIO34 e do LCD no ESP32 físico.

Para reproduzir a sequência de histerese do CT91, use `MQTT_BATTERY_CT91=1`. O simulador publica
26% → 19% → 20% → 25% → 19% → 26% → 19%. O evento `BATERIA_BAIXA` sai somente na primeira
queda e depois da recuperação acima de 25%:

```powershell
$env:MQTT_BATTERY_CT91="1"
npm run simulate:mqtt
```

Esse modo exercita broker e dashboard. A aprovação do CT91 ainda exige o pack real, o divisor
conferido com multímetro, o ESP32 e o LCD no mesmo ensaio gravado.

### Simular o protótipo com o celular

Sem a placa, o celular faz o papel dela: a página `simulador.html` lê o GPS do aparelho e publica no mesmo broker do painel.

1. Em `src/frontend`, com o `.env.local` apontando para o broker, execute `npm run celular`. O terminal já mostra os endereços com `simulador.html` no fim, como `Network: https://192.168.0.10:5180/simulador.html`. Pode haver mais de um `Network` (um por placa de rede); use o da mesma rede Wi-Fi do celular.
2. No celular, na mesma rede Wi-Fi, abra o endereço `Network` mostrado. Aceite o aviso de certificado (ele é gerado no próprio computador) e permita a localização. No Windows, permita o Node no aviso do firewall.
3. Toque em **Ligar**. No painel, em **Dispositivo real**, o protótipo `celular-…` aparece em **Novo envio**.
4. O LCD 16x2 no alto da página mostra o mesmo que o da placa. **Voltar** e **Avançar** percorrem as telas (NF, prazo, posição, bateria, lacre, conexão e nome), os comandos do painel e o botão do lacre mostram a mensagem curta, e a luz apaga após 15 s sem uso. O prazo fica sempre no dia 0, porque o simulador não conta os dias.
5. Para testar a cerca sem caminhar, use os botões **Norte**, **Sul**, **Leste** e **Oeste**.
6. Ao terminar, toque em **Desligar e remover**, para o simulador não ficar nos painéis da equipe.

A página só existe no servidor de desenvolvimento e não entra no build.

## Verificações locais

```bash
npm run test:domain       # Node 22: não precisa de npm install
npm test                  # Vitest, após instalar
npm run build             # tsc --noEmit + Vite
npx playwright install chromium
npm run test:e2e          # desktop e mobile, após instalar
npm run preview           # serve o build estático
```

Para uma publicação estática de demonstração no Vercel, use o diretório raiz `src/frontend`, framework Vite, instalação `npm ci`, build `npm run build` e saída `dist`. Cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` no projeto do Vercel; sem elas o painel publicado não abre.

### Paridade do dashboard sem hardware

O roteiro Playwright cobre o modo Demonstração e o MQTT com dados fictícios. Use um broker local isolado, sem mensagens retidas da TAG de teste. Consulte [o guia do EMQX local](../../docker/emqx/README.md) para subir o broker.

Em `src/frontend`, instale as dependências e o Chromium do Playwright. Configure o WebSocket do broker e a TAG fictícia antes de compilar. As variáveis abaixo são exemplos em PowerShell para o broker local nas portas padrão.

```powershell
npm ci
npx playwright install chromium
$env:VITE_DATA_SOURCE = 'demo'
$env:VITE_MQTT_SOURCE = 'simulator'
$env:VITE_MQTT_URL = 'ws://127.0.0.1:8083/mqtt'
$env:VITE_MQTT_DEVICE_ID = 'prototipo-244'
$env:VITE_SEM_LOGIN = '1'   # sem login e sem banco
npm run build:teste         # o `npm run build` normal ignora a variável e exige login
$env:PARIDADE_CENARIO = 'demo'
npx playwright test --config playwright.paridade.config.ts
$env:PARIDADE_CENARIO = 'mqtt-vazio'
npx playwright test --config playwright.paridade.config.ts
```

Depois do cenário vazio, inicie o simulador em outro terminal, no mesmo diretório, com a mesma TAG e o endereço TCP do broker.

```powershell
$env:MQTT_URL = 'mqtt://127.0.0.1:1883'
$env:MQTT_DEVICE_ID = 'prototipo-244'
npm run simulate:mqtt
```

No terminal de testes, execute o cenário com telemetria. Se a porta 5173 estiver ocupada, defina `PARIDADE_PORTA` com uma porta livre. Para repetir o cenário vazio, recomece com um broker isolado sem mensagens retidas dessa TAG.

```powershell
$env:PARIDADE_CENARIO = 'mqtt-normal'
npx playwright test --config playwright.paridade.config.ts
```

## Telas

| Rota | Conteúdo |
|---|---|
| `/` | KPIs derivados do cenário, alerta crítico, tabela prioritária, eventos |
| `/equipamentos` | Busca, filtros, ordenação, paginação, cadastro fictício |
| `/equipamentos/:id` | Ciclo, responsável, NF, dias fora, atraso/permanência, telemetria, comandos, laboratório e histórico |
| `/alertas` | Tipos, situação, fornecedor, busca e trilha de tratamento justificada |
| `/mapa` | Últimas coordenadas válidas, marcadores MapLibre, zoom/seleção, filtro GNSS, mapa base opcional |
| `/ciclos` | Consulta e operações de abertura, retorno, NF, encerramento e arquivo de ciclos |
| `/dispositivos` | Seletor TAG/ativo, telemetria, comandos e laboratório de cenários |
| `/relatorios` | Recharts por fornecedor/faixa de permanência, contagem de alertas e CSV fictício |

## Auditoria de evidências

Abra **Consulta → Auditoria** ou use **Auditar evidências** no histórico do ativo. Registre a origem do dado, a data e a hora da coleta em ISO 8601 com fuso, o ID do ciclo ou do caso de teste, o tipo e a referência do arquivo. Quando o ativo ou evento tiver um ciclo identificado, o formulário já sugere esse ID.

Para testar, registre uma evidência fictícia com o ciclo `CICLO-DEMO-001` e a referência `captura-lacre-demo-001.png`. Consulte pelo ciclo e recarregue a página para conferir se o registro permanece. Os metadados ficam no IndexedDB do navegador, vinculados ao endereço e à porta do dashboard. Para compartilhar o material, use um link que os revisores consigam abrir.

## Demonstração sugerida

1. Abra a visão geral: identifique a violação em GT-0042 e o atraso em GT-0017; veja que GT-0060 tem permanência prolongada mas não está atrasado.
2. Dispositivos: selecione GT-0055; aplique “Reconectar e confirmar fila”, escolha “Autorizar retirada”, preencha justificativa e confirme. Aguarde `Executado (simulado)`. Aplique “Abrir lacre (respeita autorização)”. O lacre deve aparecer autorizado. Aplique “Fechar lacre (aguarda reaplicação)” e depois use “Reaplicar lacre” com justificativa. A reaplicação deve ser recusada enquanto não houver fechamento no cenário.
3. Aplique bateria 19%, 21%, 26%, 19%. O evento BATERIA_BAIXA aparece duas vezes; o estado de alerta aberto não é duplicado. Aplique GNSS sem fix; a última posição anterior permanece com a idade e hora. Simule perda MQTT/LWT e fila cheia; a fila é última informação simulada, não leitura ao vivo.
4. Central de comandos: escolha resposta `Forçar recusa`, `Simular ausência de resposta` ou `Simular expiração` e verifique ausência de alteração de negócio. No fluxo normal, autorizar, reaplicar e encerrar exigem TAG conectada; operações de cadastro e registros de negócio são simulações locais. Autorização tem validade configurável, com padrão de 4320 minutos (3 dias), alinhado ao parâmetro de teste da RN06 e ainda pendente de homologação do parceiro.
5. Ciclos: selecione a válvula GT-0008 com retorno físico já confirmado e baixa pendente. Reconecte em Dispositivos; registre NF de retorno fictícia, aplique “Fechar lacre (aguarda reaplicação)”, reaplique o lacre com justificativa e encerre. Para abrir novo ciclo, preencha os dados completos. A posição do ciclo anterior não é copiada. Os eventos permanecem.
6. Alertas: registre ciência, tratamento e resolução com justificativa. A resolução não apaga violação histórica nem altera lacre físico. Para conferir RN14, provoque silêncio por mais de dois intervalos, resolva o alerta, reconecte e avance novamente além de dois intervalos: uma nova ocorrência deve aparecer, sem duplicar alertas ainda abertos.
7. Mapa: selecione um marcador e abra seu detalhe. Mapa base OSM é opcional e necessita de internet; a vista padrão usa coordenadas sobre fundo neutro. Consulte a lista mesmo sem WebGL. Relatórios: filtre fornecedor e exporte CSV.

## Arquitetura

```text
src/
  app/                     # roteamento
  components/layout/       # shell, sidebar, header
  components/ui/           # Button, Card e utils; primitives locais
  components/domain/       # KPIs, tabela, estados, timeline, telemetria e comandos
  features/                # módulos de produto
  services/
    types.ts               # contratos de frontend
    domain.ts              # regras de cálculo, filtragem e datas
    simulator.ts           # transições puras (dados sintéticos)
    api.ts                 # cliente HTTP substituível
    mqtt.ts                # conexão ao broker, telemetria e comandos MQTT
    useSnapshot.ts         # TanStack Query e polling de respostas pendentes
  mocks/                   # fixtures e handlers MSW
  styles/                  # tokens e CSS do guia
public/                    # recorte da assinatura oficial, worker gerado
tests/ e e2e/              # testes de domínio e navegador
docs/                      # especificações, cobertura e integração
scripts/                   # simulador MQTT para o broker local
```

Stack efetivamente usada: React, Vite, TypeScript, Tailwind, React Router, TanStack Query e Table, Lucide, CVA/clsx/tailwind-merge, MSW, React Hook Form, Zod, MapLibre e Recharts. Não foi adicionado Zustand: estado global remoto simulado fica em TanStack Query e estado visual em React/URL. Os primitives foram mantidos em código local compatível com tokens shadcn; não foram gerados pela CLI. As fontes vêm de Google Fonts com fallback de sistema. O logo é o SVG da assinatura principal (10b), extraído do guia sem o fundo. Grafismos Pataxó não foram incluídos. O mapa não infere rotas; uso público do servidor de tiles exige revisão das condições do provedor.

## Validação e limites

- 39 testes Node de domínio aprovados em 16/11/2026; `docs/testes-node.log` registra a rodada original de 27 testes.
- Checagem estrita TypeScript dos módulos de domínio, simulador e fixtures, e transpilação sintática de todos os arquivos TS/TSX aprovadas.
- Instalação npm, typecheck de toda a aplicação, build Vite e 5 testes Vitest foram executados em 16/11/2026. Os 8 roteiros Playwright passaram em desktop e mobile (16 execuções, incluindo o roteiro de bateria e alertas). O build passou com aviso de bundle JavaScript acima de 500 kB. Acessibilidade e validação com usuários não foram homologadas.
- A integração MQTT com o ESP32 atende à demonstração de bancada. API autenticada, persistência, RBAC, emissão fiscal e homologação com o parceiro permanecem fora do escopo do painel atual.

Veja [CHANGELOG](CHANGELOG.md), [cobertura](docs/cobertura.md), [contrato de integração](docs/integracao.md), [requisitos originais](docs/requisitos-originais.md) e [design system](docs/design-system.md).
