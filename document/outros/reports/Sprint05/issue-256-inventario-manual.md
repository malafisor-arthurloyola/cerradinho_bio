# #256 — Inventário do feedback e espinha dorsal do manual

Controle interno do grupo para o Artefato 18 (versão final do manual de instruções). Este arquivo não é evidência nem fonte do manual: o que vale para o leitor está escrito em `document/manual-de-instrucoes.md`.

## 1. Versão-base e template

| Item | Referência |
| --- | --- |
| Template vigente | `TemplateManual.md` do repositório `templates/primeiro-ano/in04/template_m4` (branch `main`), seções 1 a 7 e "Controle do Documento & Histórico de Revisões" |
| Versão-base do manual | 2.14, de 04/12/2026, na `develop` |
| Enunciados | Art. 9 (Sprint 3, `Organização de Sprints/SP3/ArtefatosSP3.md`), Art. 13 e Art. 15 (Sprint 4, `Organização de Sprints/SP4/ArtefatosSP4.md`) e Art. 18 (planning da Sprint 5) |
| Critério de avaliação comum | Presença das seções, histórico atualizado, clareza e objetividade, ilustrações e tabelas citadas no texto, coerência com a solução e adequação a quem reproduz e usa o dispositivo |

## 2. Devolutivas docentes e ajuste previsto

Uma linha por apontamento das devolutivas. O ajuste diz o que muda no manual e em qual card.

| # | Artefato | Apontamento | Ajuste previsto | Seção | Card |
| :---: | --- | --- | --- | --- | --- |
| D1 | Art. 9 | A representação visual da seção 1.1 poderia contemplar melhor a montagem física atual. | Acrescentar foto do dispositivo montado (placa e gabinete) ao lado da ilustração do kit, numerada e citada no texto. | 1.1 | #259 |
| D2 | Art. 9 | O manual deve permitir que quem não participou do desenvolvimento reproduza a solução. | Reprodução do manual por outra pessoa em ambiente limpo, com as falhas registradas e corrigidas. | Todas | #257 e #260 |
| D3 | Art. 13, critério 1 | A coluna Autor traz sempre "Grupo G01", e os resumos repetem o conteúdo das seções. | Nome de quem fez cada revisão e resumo de uma frase. A linha 3.0 já segue o formato; as anteriores são revistas na consolidação. | Histórico | #256 e #259 |
| D4 | Art. 13, critério 2 | O primeiro teste da seção 2.6 manda gravar o firmware antes da preparação do computador, que só aparece na 4.1. | Corrigir a ordem: preparar o computador antes do primeiro teste, ou remeter à 4.1 antes do passo de gravação. | 2.6 e 4.1 | #257 |
| D5 | Art. 13, critério 2 | O manual não orienta a criação do broker (deployment, usuário e endpoint no EMQX Cloud). | Novo passo a passo de criação do broker no EMQX Cloud, com valores fictícios. | 4.2 | #257 |
| D6 | Art. 13, critério 2 | O texto remete a casos de teste, seções da documentação e sprints ("adiantamento da Sprint 5"). | Escrever no manual a informação que o leitor precisa e tirar as citações de CTs, seções da documentação e sprints. A §7 nova já segue essa regra. | Todas | #259 |
| D7 | Art. 13, critério 3 | A Figura 14 mostra a montagem com células e BMS, que ainda não foi feita. | Retirar ou substituir a figura por uma do que já foi montado. | 2.5 | #259 |
| D8 | Art. 13, critério 3 | A introdução cita a Figura 15 como evidência da conferência com multímetro, mas a imagem mostra só a placa montada. | Corrigir a referência na introdução. | Introdução | #257 |
| D9 | Art. 13, critério 4 | Na foto da placa, os botões R13-507 estão ligados por fios; a Tabela 1 e a 2.2 dizem que estão soldados. | Conferir a placa e alinhar texto, tabela e foto. | 1.1, 2.2 e foto | #259 |
| D10 | Art. 13, critério 4 | As seções 2.5 e 4.5 ensinam a ligação e a recarga das células com BMS e carregador, que não foram testados. | Reduzir a alimentação por células a uma pendência curta até o conjunto ser testado. | 2.5 e 4.5 | #259 |
| D11 | Art. 13, critério 5 | A seção 3.1 descreve uma instalação de bancada; quem instala é o Geraldo (PCM), no equipamento, antes do envio. | Reescrever a 3.1 como a instalação da TAG no equipamento, com o gabinete e o lacre. | 3.1 | #257 |
| D12 | Art. 13, critério 5 | A seção 5 fala do "PCM" em vez de se dirigir ao leitor. | Reescrever a seção 5 em segunda pessoa. | 5 | #257 |
| D13 | Art. 13, critério 5 | Termos como broker, LWT e fila não são explicados em linguagem simples. | Explicar cada termo na primeira vez em que aparece na seção 5. | 5 | #257 |
| D14 | Art. 13, critério 5 | Ações técnicas (SW4, J10, cabo USB) aparecem na operação. | Levar essas ações para as seções 2 e 4 e deixar na seção 5 só o que o usuário faz. | 5.1 | #257 |
| D15 | Art. 13, troubleshooting | A §7 deve vir de testes com usuários e ter soluções que o Geraldo consiga seguir. | Entradas escritas para o usuário, com as falhas da base técnica e as observadas na reprodução por outra pessoa. A abertura da §7 já se dirige ao leitor. | 7 | #258 e #259 |
| D16 | Art. 15 | As estimativas de vida útil poderiam ter referências quantitativas, quando disponíveis. | Acrescentar valores de fabricante (ciclos das células, horas do LCD e similares) com fonte, onde houver. | 6 | #259 |

## 3. Lacunas do manual em relação ao template e à solução atual

| # | Seção | Lacuna | Ajuste previsto | Card |
| :---: | --- | --- | --- | --- |
| L1 | Histórico | O template prevê a versão final da Sprint 5. As linhas 0.9 e 1.0 (30/11) aparecem depois da 2.0 (26/11), fora da ordem das datas. | Reordenar por data sem mudar o conteúdo e registrar a versão candidata e a final. | #259 |
| L2 | 1.1 | A Tabela 1 descreve a placa v17. A v18 (divisor da bateria no GPIO34, sem J5) e a v19 (furos do J7 afastados) já existem, e o gabinete em MDF está na Tabela 3 como "a validar". | Conferir qual placa vai na entrega e levar o gabinete para a Tabela 1 quando o case estiver montado. | #259 |
| L3 | 2 | A montagem não inclui o gabinete nem a fixação no equipamento. | Acrescentar a montagem no case com as medidas e imagens recebidas. | #259 |
| L4 | 3.1 | A instalação é de bancada, sem gabinete e sem fixação. Não há espaço para a foto do dispositivo instalado. | Marcar o espaço da captura do case e reescrever os passos com o case. | #257 e #259 |
| L5 | 3.2, 3.3 e 4.4 | Os passos citam **Dispositivos** e o grupo **TAG E DISPOSITIVOS**. A navegação do painel passou a ser por perfil (PCM, Fiscal, Logística), com **Ativos**, **Onde estão**, **Oficinas**, **Relatórios** e **Auditoria**. | Reproduzir a instalação em ambiente limpo e corrigir os nomes das telas, com os passos do painel combinados com a Rachel. | #257 |
| L6 | 5.4 | Faltam a cerca virtual, a localização no mapa, o painel fiscal e a auditoria de evidências. | Rachel detalha telas, estados, alertas e auditoria; Pablo encaixa no fluxo do manual. | #257 e #259 |
| L7 | Introdução, 5.2 e 5.5 | O texto diz que a placa não lê a bateria. Com o divisor da v18 e o perfil experimental (4.3), isso depende do resultado do CT91. | Atualizar conforme a placa entregue e o resultado do CT91, sem afirmar leitura não testada. | #258 |
| L8 | 7 | A seção está vazia ("prevista para a próxima versão"). O template pede situações de falha e ações; o Art. 18 pede falhas reais. | Uma entrada por falha: sintoma, causa verificada, ação de recuperação e teste que confirma a recuperação. | #258 |
| L9 | 7 | O template prevê o refinamento da Sprint 5 com base em testes com usuários (ver D15). | Incluir as falhas observadas na reprodução do manual por outra pessoa (Bruno). | #259 e #260 |
| L10 | Todas | Links e figuras precisam abrir na versão entregue. | Conferir todos os links na `main` antes e depois da publicação. | #260 e #261 |

## 4. Entradas reunidas, com origem

### Placa

| Entrada | Origem |
| --- | --- |
| Versões v17, v18 e v19, pinagem, energia e decisão sobre a proteção da bateria | `src/firmware/placa_do_grupo/README.md` |
| Lista de materiais por versão | `src/firmware/placa_do_grupo/lista-de-materiais.md` |
| Gabinete em MDF para a v18 (medidas, folgas e fixação por parafusos M3) | Card #179, pasta `document/outros/3-desenvolvimento-resultados/3.4.5-prototipo-final/case-mdf-v18/` (ainda fora da `develop`) |

### Operação

| Entrada | Origem |
| --- | --- |
| Navegação por perfil e telas do painel | `src/frontend/src/components/layout/Sidebar.tsx` e `src/frontend/README.md` (cards #253 e #254) |
| Cerca virtual e localização no mapa | Cards #239 e #243 |
| Auditoria de evidências e formato do registro | Cards #245 e #254 |
| Comandos do ciclo e motivos de recusa | Manual, seção 5.4, e documentação, seção 3.4.3 |

### Troubleshooting (candidatas da §7)

Só entram na §7 as falhas observadas, com o teste que comprova a recuperação. A conferência é do card #258.

| # | Falha observada | Origem da evidência |
| :---: | --- | --- |
| T1 | Reinício em loop (*brownout*) na partida do Wi-Fi, com o 5 V do USB do notebook, o LCD e o GNSS | Documentação, seção 3.4.3 (resultados), e relatório de montagem, seção 7 |
| T2 | Reinício do ESP32 na primeira violação do lacre, com o buzzer ligado direto ao GPIO; o contexto voltou da NVS | Documentação, seção 3.4.4 (limite observado no CT87) |
| T3 | Perda do sinal do GNSS: a última posição é mantida e a idade cresce | CT93 |
| T4 | Senha do broker errada: conexão recusada e eventos na fila | CT95 |
| T5 | Queda de energia: o broker publica `offline` pelo Last Will | CT73 |
| T6 | Sem rede: eventos guardados na fila e enviados depois | CT72 |
| T7 | Comando recusado pelo dispositivo (`lacre_aberto`, `sem_ciclo_ativo` e outros) | CT76 e CT87 |
| T8 | Contato frágil do conector de 4 vias do módulo GNSS | Documentação, seção 3.4.3 (observações de montagem) |
| T9 | Leitura da bateria em 0 mV com o divisor desligado ou interrompido | Manual, seção 4.3 |
| T10 | Porta serial não aparece no computador (cabo só de carga ou driver) | Manual, seção 4.1; evidência a confirmar |

## 5. Divisão com a Rachel (coautora)

| Quem | Parte |
| --- | --- |
| Pablo | Consolidação do documento, histórico, seções 1 a 4, 6 e 7 e reprodução da instalação em ambiente limpo |
| Rachel | Seção 5: telas, estados, alertas e auditoria, e os passos do painel usados nas seções 3.2, 3.3 e 4.4 |

Cada pessoa edita a própria seção em MR pequeno para a `develop`. A divisão foi proposta conforme a planning e precisa do aceite da Rachel no MR deste card.

## 6. Sequência dos cards

| Card | Dia | Entrega no manual |
| --- | --- | --- |
| #256 | 08/12 | Este inventário e o esqueleto: histórico da versão 3, estrutura da §7 e espaços de captura |
| #257 | 09/12 | Instalação e operação atualizadas e reproduzidas em ambiente limpo |
| #258 | 10/12 | §7 com as falhas confirmadas |
| #259 | 14/12 | Manual candidato e versão final no histórico |
| #260 | 15/12 | Manual fechado, links conferidos |
| #261 | 16/12 | Manual publicado conferido em sessão limpa |
