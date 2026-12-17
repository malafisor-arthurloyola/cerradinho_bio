# Regressão do dashboard e da auditoria — #262 e #270

O fechamento da regressão está na rodada de 16/12 (#270). A rodada preliminar de 15/12 serve de referência para a comparação.

## Rodada preliminar — #262

Ensaio de 15/12/2026 na `develop`, no commit `7066308c8e565b5a34d2eb72e0b6ed1e4988096d`, com as mudanças do !175 e do !180 integradas. As mudanças do #243 entraram depois dessa rodada.

## Ambiente e build

- Windows, Node 24.24.0 e Playwright com Chromium desktop e perfil móvel.
- Dados fictícios. Broker Aedes em localhost e simulador MQTT com a TAG `prototipo-244` para a paridade. O CT99 usa um WebSocket controlado pelo teste.
- O build da aplicação foi gerado com `npm run build` no snapshot do commit. A configuração MQTT da build apontava ao broker local.
- SHA-256 de `dist/index.html`: `82a528481914899ee2f9eac738a778b049faa056423fd952b371bc80b8db37d0`.
- SHA-256 do bundle principal `dist/assets/index-05h2wjn0.js`: `449541ec95dea43033c6afdb48a3169f76733b93d177f10f8be29f671b42f47f`.
- Esses hashes identificam apenas os arquivos da build de ensaio, configurada para o broker local. A build de submissão terá seu próprio registro de hashes.
- O Vite registrou avisos de importações estáticas e dinâmicas e do tamanho do bundle. A compilação terminou com sucesso.

## Resultados

| Verificação | Resultado |
| --- | --- |
| TypeScript e build Vite | Aprovados. |
| `npm run test:domain` e `npm test` | 160 testes de domínio e 19 unitários aprovados. |
| Paridade no Chromium desktop | Seis testes aprovados, dois por cenário: Demonstração, MQTT antes da primeira publicação e MQTT com simulador. |
| `npm run test:e2e` em desktop e celular, com a espera corrigida | 34 testes passaram e seis foram pulados pela configuração padrão. |
| Auditoria e reconexão | Verificados em desktop e celular: registro e consulta de evidências após recarga, diagnóstico antes do primeiro sinal, cadastro só com CT e persistência durante a reconexão no CT99. |

A primeira rodada Playwright teve 33 testes aprovados, seis pulados e uma falha no teste de troca de perfil em Ativos. O trace mostrou que o clique seguinte resolveu o link de Izidio ainda na rota `/logistica`. O teste passou três vezes isoladamente na versão original. A branch da regressão adiciona uma espera pela rota `/ativos` e pelo destino correto do link antes de trocar o perfil. A alteração é no teste.

Dos seis casos pulados na suíte padrão, quatro são as execuções da paridade sem a variável de seleção de cenário. O roteiro dedicado executou os três cenários em desktop. Os outros dois correspondem à suíte MQTT opcional, mantida fora da execução padrão.

## Reteste da revisão

Na revisão do !187, Kadota testou uma cópia temporária com a branch integrada à `develop` em `81a188a4`, que já continha as mudanças do #243. Passaram a build, 181 testes de domínio, 20 Vitest e 34 testes Playwright, incluindo a troca de perfil em desktop e celular. Seis casos Playwright foram pulados. Os números da primeira rodada permanecem associados ao SHA que gerou a build local acima.

## Encaminhamento da rodada preliminar

O ensaio de 15/12 usou MQTT simulado. O teste físico anterior está nas evidências do #254.

## Fechamento da regressão — #270

Rodada de 16/12/2026 no commit `8bf59a6e1a65c0b0a1b6975152655d4f6bc5496a` da `develop`, que inclui as mudanças do #243. Desde a rodada preliminar, mudaram os fluxos de novo envio, confirmação da saída, oficinas, mapa e encerramento forçado. O código de produção da auditoria não mudou nesse intervalo. Os testes repetiram o vínculo da evidência com o ciclo, a consulta por ciclo ou CT e a persistência após recarga e reconexão.

| Verificação | Resultado |
| --- | --- |
| TypeScript e build Vite | Aprovados. O Vite registrou avisos de importações estáticas e dinâmicas e de tamanho do bundle. |
| Domínio e Vitest | 181 testes de domínio e 20 unitários aprovados. |
| Paridade no Chromium desktop | Seis testes aprovados, dois por cenário: Demonstração, MQTT conectado antes da primeira publicação e MQTT com telemetria do simulador. |
| Auditoria e CT99 | Aprovados em desktop e celular. Evidências fictícias permaneceram disponíveis no mesmo navegador após recarga e após a reconexão simulada do MQTT. |

A primeira rodada Playwright teve 33 testes aprovados, seis pulados e uma falha no teste de Oficinas no celular. Os traces mostraram que a checagem imediata da visibilidade podia pular a abertura do menu. Após o primeiro ajuste, houve timeouts de navegação durante um reteste no servidor de desenvolvimento. A suíte foi então repetida na build compilada, com dois workers. Nessa rodada, Oficinas passou, e Ativos revelou a mesma corrida no menu móvel. Os dois testes passaram a aguardar o botão no perfil móvel e a confirmar que o menu expandiu antes de consultar os links.

Na rodada completa da build compilada, 33 testes passaram, um falhou e seis foram pulados. Após o ajuste final, Oficinas e Ativos passaram duas vezes cada em desktop e celular, somando oito execuções aprovadas. Combinando a rodada completa com o reteste focalizado, os 34 casos habilitados têm execução aprovada. Dos seis pulados na suíte padrão, quatro são execuções da paridade, coberta separadamente em desktop nos três cenários, e dois são do teste MQTT opcional de telemetria e comando.

### Comparação com a versão de entrega

Em 16/12, o #249 ainda estava aberto e sem o SHA submetido ou publicado na descrição e nos comentários. O GitLab também não apresentava deploy ou release registrados no projeto. A `main` estava em `8a18b68d`, de 05/12. A comparação com o commit efetivamente entregue fica pendente desse registro.

Foi possível comparar a versão testada (`8bf59a6e`) com a ponta da `develop` consultada na revisão (`5536e5da26839cb2ba73ef7c71082c6962b0de22`). As mudanças no frontend foram no README, no simulador de celular e em seus testes. A mudança no Vite só atua no servidor com `--mode celular`. A comparação do código da aplicação, da página de entrada e das dependências não mostrou mudanças que afetem a build padrão do dashboard ou a auditoria.

### Execução na build compilada

A execução partiu de `src/frontend`, com a pasta `dist/` já gerada. A configuração temporária `test-results/regressao-270.config.ts` herdou os dois perfis de `playwright.config.ts` e manteve `e2e/` como diretório dos testes. A URL de teste foi `http://127.0.0.1:25173`, servida com `npm run preview -- --host 127.0.0.1 --port 25173 --strictPort`. O Playwright abriu seu próprio servidor, com `reuseExistingServer: false`.

Para repetir a execução, salve esta configuração em `test-results/regressao-270.config.ts`.

```ts
import { fileURLToPath } from 'node:url';
import base from '../playwright.config';
const url = 'http://127.0.0.1:25173';
export default {
  ...base,
  testDir: fileURLToPath(new URL('../e2e', import.meta.url)),
  use: { ...base.use, baseURL: url },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 25173 --strictPort',
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    url,
    reuseExistingServer: false,
  },
};
```

```powershell
# $node aponta para o executável do Node 24.24.0 usado no ensaio.
& $node node_modules/@playwright/test/cli.js test --config test-results/regressao-270.config.ts --output test-results/rodada-final --workers 2 --timeout 60000
```

Após a revisão do !195, os testes de Clarice e Izidio e as verificações da fonte Demonstração passaram a usar a mesma espera do menu móvel. O reteste na mesma build aprovou 10 execuções, cinco em desktop e cinco no perfil móvel. Foram cobertos visão geral, layout e fonte, Oficinas, Clarice e Izidio e lista de Ativos.

### Identificação da build de ensaio

- Ambiente Windows, Node 24.24.0 para TypeScript, Vite, Vitest e o executor Playwright. Chromium em desktop e perfil de celular.
- Dados fictícios e broker Aedes em localhost (`ws://127.0.0.1:18083/mqtt`), com a TAG fictícia `prototipo-270` no roteiro de paridade. O CT99 mantém o WebSocket controlado pelo teste.
- SHA-256 de `dist/index.html`: `708dbc3247f6e0c30dd772bd825836ef7f82fc9fa06eadc396b2d7ac2436041b`.
- SHA-256 de `dist/assets/index-BhCxvRV1.js`: `ffac376d0cee709604e542d972b8f8a53d6610b9a4a4f0098233ea111965d218`.

O registro vale para a build de ensaio acima. A execução usou o simulador e o perfil móvel do Playwright. ESP32 física, broker de produção e versão publicada ficaram fora desta rodada.
