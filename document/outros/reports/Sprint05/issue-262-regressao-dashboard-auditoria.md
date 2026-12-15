# Regressão do dashboard e da auditoria — #262

Ensaio de 15/12/2026 na `develop`, no commit `7066308c8e565b5a34d2eb72e0b6ed1e4988096d`, com as mudanças do !175 e do !180 integradas. O SHA da submissão aguardava confirmação no #249. O resultado abaixo é preliminar.

## Ambiente e build

- Windows, Node 24.24.0 e Playwright com Chromium desktop e perfil móvel.
- Dados fictícios. Broker Aedes em localhost e simulador MQTT com a TAG `prototipo-244` para a paridade. O CT99 usa um WebSocket controlado pelo teste.
- O build da aplicação foi gerado com `npm run build` no snapshot do commit. A configuração MQTT da build apontava ao broker local.
- SHA-256 de `dist/index.html`: `82a528481914899ee2f9eac738a778b049faa056423fd952b371bc80b8db37d0`.
- SHA-256 do bundle principal `dist/assets/index-05h2wjn0.js`: `449541ec95dea43033c6afdb48a3169f76733b93d177f10f8be29f671b42f47f`.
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

## Fechamento

Quando o Luiz registrar o SHA da submissão no #249, comparar com o SHA acima e repetir os testes afetados por mudanças na versão de entrega. O ensaio não usou uma ESP32 física nem o broker de produção. O teste físico anterior está nas evidências do #254.
