# GuaráTracking — Teste de guerrilha

> Registro anonimizado das sessões do teste de guerrilha do painel, com tarefas, falas e resultados confirmados pela responsável pelo teste.

**Participantes:** três pessoas de fora do grupo, uma em cada perfil (PCM, Fiscal e Logística).
**Escala de facilidade:** 1 = muito difícil, 5 = muito fácil.
**Tempo total:** soma do tempo das tarefas quando informado no registro.

## Versão e ambientes

**Endereço do painel testado:** `http://localhost:5173`.

O cadastro do envio foi feito no modo **Dispositivo real (MQTT)** com a TAG do protótipo físico de bancada. A leitura do LCD foi feita no próprio protótipo, visto pela câmera do celular. A tarefa de localização também usou o modo **Dispositivo real (MQTT)**, com o celular publicando a posição da TAG simulada. As demais tarefas usaram o modo **Demonstração**. O registro não informa se o acesso já exigia login.

Numa próxima rodada, anotar a versão e o endereço do painel em cada sessão. Na versão com login, iniciar com o usuário do perfil (Geraldo, Clarice ou Izidio), registrar eventual ajuda e seguir com as tarefas. A autenticação não foi registrada nas sessões aqui descritas.

## 1. Participante 1 — Geraldo (PCM)

| Tarefa                                        | Ambiente                                                           | Tempo      | Resultado          | Como fez                                                                                                                                                      | Facilidade |
| --------------------------------------------- | ------------------------------------------------------------------ | ---------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Cadastrar o envio e associar a TAG            | Dispositivo real (MQTT) · protótipo físico de bancada             | 3 min 10 s | Concluiu sem ajuda | Abriu Novo envio, preencheu os dados, escolheu a oficina e associou a TAG. Conferiu o vínculo e a etapa na ficha.                                             | 4/5        |
| Conferir o lacre e a posição no LCD           | LCD do protótipo de bancada, visto pela câmera do celular | 1 min 15 s | Concluiu sem ajuda | Pediu para avançar as telas. Viu que o lacre estava íntegro e leu “sem fix ainda” na tela de posição.                                                         | 4/5        |
| Solicitar a coleta                            | Demonstração                                                       | 1 min 05 s | Concluiu sem ajuda | Abriu um ativo com a nota de remessa já vinculada, pediu a coleta e conferiu que passou para a Logística.                                                     | 5/5        |
| Consultar a posição do mesmo ativo duas vezes | Dispositivo real (MQTT) · simulador no celular                    | 2 min 40 s | Concluiu com ajuda | Percebeu que o ponto mudou, mas leu o último sinal da TAG como se fosse o horário da posição. Depois de uma pergunta da moderação, encontrou o horário certo. | 3/5        |
| Registrar a previsão de um reparo atrasado    | Demonstração                                                       | 1 min 20 s | Concluiu sem ajuda | Encontrou um reparo atrasado, registrou a previsão de sexta-feira e conferiu o histórico.                                                                     | 5/5        |

**Tempo total:** 9 min 30 s.

### Questionário · Participante 1

**O que te mostrou que você conseguiu?**
“Vi a TAG na ficha, a coleta foi pra Logística e a previsão ficou no histórico.”

**O que deu pra ver no LCD?**
“Vi que o lacre tava fechado. Na outra tela dizia ‘sem fix ainda’.”

**Como soube que a posição tinha mudado?**
“O ponto mudou. Eu olhei a hora errada primeiro.”

**O que explica suas notas e o que você mudaria?**
“O cadastro foi tranquilo. Eu só deixaria a hora mais visível no mapa.”

## 2. Participante 2 — Clarice (Fiscal)

| Tarefa                                       | Ambiente     | Tempo      | Resultado          | Como fez                                                                                   | Facilidade |
| -------------------------------------------- | ------------ | ---------- | ------------------ | ------------------------------------------------------------------------------------------ | ---------- |
| Vincular a nota fiscal de remessa            | Demonstração | 1 min 35 s | Concluiu sem ajuda | Encontrou o ativo nas pendências do Fiscal, preencheu a nota e conferiu o número na ficha. | 4/5        |
| Conferir o retorno e identificar a pendência | Demonstração | 45 s       | Concluiu sem ajuda | Buscou o ativo e viu que ele já tinha voltado, mas ainda faltava a nota de retorno.        | 5/5        |
| Lançar a nota de retorno                     | Demonstração | 1 min 30 s | Concluiu sem ajuda | Preencheu a nota fornecida e abriu a ficha para confirmar que o ciclo foi encerrado.       | 4/5        |

**Tempo total:** 3 min 50 s.

### Questionário · Participante 2

**O que te mostrou que você conseguiu?**
“A nota apareceu na ficha. Depois que lancei a de retorno, ficou como encerrado.”

**Em que momento você teve dúvida?**
“Quando fechou, eu fiquei na dúvida se tinha salvado.”

**O que explica suas notas e o que você mudaria?**
“Foi tranquilo. Eu só queria ver um aviso de que salvou.”

## 3. Participante 3 — Izidio (Logística)

| Tarefa                                  | Ambiente     | Tempo      | Resultado          | Como fez                                                                                                  | Facilidade |
| --------------------------------------- | ------------ | ---------- | ------------------ | --------------------------------------------------------------------------------------------------------- | ---------- |
| Conferir o destino e registrar a coleta | Demonstração | 1 min 30 s | Concluiu sem ajuda | Encontrou o ativo, conferiu a oficina e registrou a saída. Viu o ativo passar para a etapa de transporte. | 4/5        |
| Identificar o gargalo                   | Demonstração | 45 s       | Concluiu sem ajuda | Abriu Atrasos por etapa e usou a quantidade de ativos parados para explicar a resposta.                   | 5/5        |
| Exportar os ciclos para o BI            | Demonstração | 55 s       | Concluiu sem ajuda | Exportou o CSV e encontrou o arquivo nos downloads.                                                       | 5/5        |

### Questionário · Participante 3

**O que te mostrou que você conseguiu?**
“Vi que saiu pra entrega, achei onde tava atrasado e baixei o CSV.”

**Em que momento você teve dúvida?**
“Só conferi de novo se era a oficina certa.”

**O que explica suas notas e o que você mudaria?**
“Foi fácil. Eu colocaria o nome da oficina na lista.”

## Pontos de hesitação, intervenção e ajustes sugeridos

| Perfil | O que foi observado | Intervenção registrada | Ajuste sugerido |
| --- | --- | --- | --- |
| PCM | Na segunda consulta da localização, a pessoa usou o horário do último sinal da TAG como se fosse o da posição. | A moderação fez uma pergunta sobre a posição. A pessoa voltou à seção do mapa e encontrou o horário. | Exibir o horário da última posição junto ao mapa, com um rótulo que o diferencie do último contato da TAG. |
| Fiscal | Ao fechar o formulário, a pessoa ficou em dúvida se a nota tinha sido salva e abriu a ficha para conferir. | A tarefa foi concluída sem ajuda. | Exibir uma confirmação de salvamento com o número da nota registrada. |
| Logística | A pessoa conferiu a oficina outra vez antes de registrar a saída. | A tarefa foi concluída sem ajuda. | Mostrar o nome da oficina na lista de coletas para ajudar a identificar o ativo. |
