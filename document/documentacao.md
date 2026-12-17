# GuaráTracking — rastreamento de equipamentos em manutenção externa

**Documentação IoTDoc - Módulo 4 - Inteli**

## Grupo G01 — GuaráTracking

### Nomes dos integrantes do grupo

- [Arthur Dantas Pereira Loyola](https://www.linkedin.com/in/arthur-loyola/)
- [Bruno Fernandes Ramos](https://www.linkedin.com/in/brunoframos/)
- [Guilherme Nunes Fernandes e Silva](https://www.linkedin.com/in/guilhermenunesfernandesesilva/)
- [Heloísa Noda Kadota](https://www.linkedin.com/in/heloisa-kadota/)
- [Luiz Gustavo Campos Cazelatto](https://www.linkedin.com/in/luiz-cazelatto/)
- [Pablo Marchina](https://www.linkedin.com/in/pablo-marchina/)
- [Rachel Durante Silvestre](https://www.linkedin.com/in/racheldurantesilvestre/)

**Orientadora:** [Camila Naves Arantes](https://www.linkedin.com/in/camilanarantes/)

<img src="../assets/inteli.png">

## Sumário

[1. Introdução](#c1)

[2. Metodologia](#c2)

[3. Desenvolvimento e Resultados](#c3)

[4. Conclusões e Recomendações](#c4)

[5. Referências](#c5)

[6. Anexos](#c6)

<br>


# <a name="c1"></a>1. Introdução (sprint 1)

A CerradinhoBio é uma companhia brasileira integrante do Grupo Cerradinho [3]. Atua em bioenergia a partir de cana-de-açúcar e milho: produz etanol, energia elétrica renovável gerada com biomassa, açúcar VHP e coprodutos do milho, como DDGS, WDG e óleo [4]. Suas operações estão em Chapadão do Céu (GO), onde ficam o negócio de cana e uma unidade de etanol de milho, e em Maracaju (MS), que também abriga uma unidade de etanol de milho [2]. Na safra 2025/26, a companhia registrou receita líquida consolidada de R$ 4,288 bilhões [1] e processou 5,2 milhões de toneladas de cana e 1,5 milhão de toneladas de milho; a capacidade instalada da fábrica de açúcar é de 550 mil toneladas por ano [2]. Como referência de porte de pessoal, a companhia informava cerca de 3.800 empregos diretos e indiretos em sua apresentação institucional publicada durante a safra 2024/25 [5]. Em posicionamento comparável, a companhia era apontada em 2026 como a **terceira maior produtora de etanol de milho do Brasil, atrás de Inpasa e FS**, segmento que já respondia por cerca de 70% de seu resultado [59]. Esse dado situa sua relevância no mercado sem confundir capacidade instalada, moagem e produção de safras distintas.

**Problema do projeto.** O acompanhamento de equipamentos enviados à manutenção externa depende de registros e contatos entre áreas e fornecedores. A dificuldade de consolidar localização, nota fiscal de remessa, prazo previsto e data de retorno reduz a visibilidade dos ativos em terceiros e exige cobranças manuais. Permanência total e atraso em relação ao prazo combinado são informações distintas e precisam ser analisadas separadamente.

## 1.1 Objetivos

**Objetivo geral.** Melhorar o controle dos equipamentos enviados a fornecedores para manutenção externa, desde a saída até o retorno.

**Objetivos específicos.** Ampliar a visibilidade dos ativos enquanto estão com terceiros; associar cada ciclo de envio à respectiva nota fiscal; distinguir permanência prolongada de atraso em relação ao prazo previsto; reduzir o esforço de consulta e cobrança manual; e preservar o histórico dos ciclos e movimentações.

## 1.2 Proposta da solução

A proposta é criar uma solução reutilizável de acompanhamento dos equipamentos enviados à manutenção externa. Cada envio será tratado como um ciclo associado ao equipamento, ao fornecedor, à nota fiscal e ao prazo de retorno, com consulta centralizada da última localização conhecida, da situação do lacre e do histórico. A solução distinguirá o tempo total de permanência do atraso em relação ao prazo combinado e destacará ocorrências que exigem atuação dos responsáveis. Dessa forma, pretende ampliar a visibilidade dos ativos em terceiros, reduzir consultas e cobranças manuais, apoiar a baixa correta no retorno e preservar informações úteis para decisões sobre fornecedores e ciclos futuros. As escolhas de arquitetura, integração e comunicação pertencem às seções técnicas e serão definidas e validadas ao longo do projeto.

## 1.3 Justificativa

A centralização das informações pode facilitar a consulta da situação de cada equipamento, dar rastreabilidade documental aos envios e destacar casos que precisam de acompanhamento. O dispositivo reutilizável, o vínculo entre ativo, ciclo e nota fiscal, o histórico preservado entre usos e a disponibilização dos dados para BI compõem os diferenciais da proposta. A identificação mais rápida de pendências pode contribuir para reduzir o tempo de permanência e as perdas de ativos, mas esses resultados dependem do tratamento dos alertas pelos responsáveis e devem ser medidos; não são garantidos pelo protótipo, conforme os objetivos definidos no TAPI do projeto [6].

# <a name="c2"></a>2. Metodologia (sprint 3)

## 2.1. Referencial teórico

O RM-ODP (*Reference Model for Open Distributed Processing*, ou Modelo de Referência para Processamento Distribuído Aberto) fornece uma estrutura conceitual para especificar sistemas distribuídos. Seu referencial reúne conceitos de modelagem, pontos de vista, transparências de distribuição e avaliação de conformidade, permitindo tratar diferentes interesses de um mesmo sistema [[64]](#ref-64). A recomendação ITU-T X.903, publicada também como ISO/IEC 10746-3, define a arquitetura desse modelo e as regras de consistência entre suas especificações [[65]](#ref-65).

Os pontos de vista são perspectivas complementares de descrição. Sua organização não determina fases sequenciais obrigatórias: especificações podem ser desenvolvidas em paralelo e relacionadas por verificações de consistência [[64, seção 9.5]](#ref-64). Neste documento, cada ponto de vista é tratado como uma etapa de especificação; a ordem de apresentação abaixo organiza o texto, sem prescrever um ciclo de desenvolvimento.

## 2.2. Pontos de vista do RM-ODP

A metodologia adota os cinco pontos de vista do RM-ODP — empresarial, de informação, computacional, de engenharia e de tecnologia —, que a norma considera um conjunto necessário e suficiente para especificar um sistema distribuído [[65, seção 4.1]](#ref-65). Cada ponto de vista tem uma linguagem própria, com conceitos e regras de estruturação, descrita a seguir [[65, seção 4.2.2]](#ref-65).

**Ponto de vista empresarial** (*enterprise*). Define o propósito, o escopo e as políticas do sistema em seu ambiente. O sistema e o ambiente são representados como uma **comunidade**: um conjunto de objetos reunidos para atingir um objetivo, expresso em um contrato. A especificação identifica os **papéis** desempenhados pelo sistema e pelos demais participantes, as **atividades** realizadas e as **políticas** que regem as interações, o uso de recursos e as obrigações do ambiente. Cada papel é caracterizado por permissões, obrigações, proibições e comportamento esperado; requisitos legais, de segurança e códigos de prática entram como contratos de ambiente [[65, seções 5.1–5.2]](#ref-65).

**Ponto de vista de informação** (*information*). Define o significado das informações tratadas pelo sistema e de seu processamento, independentemente de como são representadas ou armazenadas. A especificação descreve **objetos de informação**, seus relacionamentos e três tipos de esquema: o **invariante**, com as condições que devem ser sempre verdadeiras; o **estático**, com o estado dos objetos em um instante; e o **dinâmico**, com as mudanças de estado permitidas [[65, seções 6, 6.1 e 6.2]](#ref-65).

**Ponto de vista computacional** (*computational*). Decompõe funcionalmente o sistema em **objetos computacionais** que interagem por **interfaces**, sem fixar ainda onde cada objeto será executado. As interfaces podem ser de **sinal**, de **operação** (anúncios, sem resposta, ou interrogações, com resposta) ou de **fluxo** (*stream*), e cada uma tem uma assinatura que define as interações aceitas. Ligações entre interfaces podem ser representadas por **objetos de ligação** (*binding objects*) [[65, seções 7.1–7.2]](#ref-65).

**Ponto de vista de engenharia** (*engineering*). Descreve os mecanismos e funções de infraestrutura que permitem a interação distribuída entre os objetos computacionais. Sua linguagem organiza o sistema em **nós** (unidades localizadas no espaço que reúnem funções de processamento, armazenamento e comunicação), **cápsulas**, **clusters** e **objetos básicos de engenharia**. A comunicação entre objetos de nós diferentes ocorre por **canais**, compostos por *stubs*, *binders*, objetos de protocolo e, quando há fronteiras entre domínios, interceptadores. Cabe também à engenharia descrever como são realizadas as transparências de distribuição. Essas transparências, que ocultam dos usuários aspectos como localização e falhas, são exigidas nas especificações empresarial, de informação e computacional [[65, seções 4.4 e 8.1–8.2]](#ref-65).

**Ponto de vista de tecnologia** (*technology*). Define as tecnologias escolhidas para implementar o sistema. A especificação apresenta **objetos de tecnologia** que representam os componentes de hardware e software e os enlaces de comunicação entre eles; associa cada objeto a um **padrão implementável**; e indica as informações adicionais que a implementação deve fornecer para teste (IXIT) [[65, seções 9.1–9.2]](#ref-65).

Uma especificação pode reunir um ou mais pontos de vista, mantendo coerência entre os termos e as restrições compartilhadas [[65, seção 4.2.2]](#ref-65). A norma define correspondências de consistência entre as especificações computacional e de informação, de engenharia e computacional, e de tecnologia e de engenharia [[65, seção 10]](#ref-65).

## 2.3. Métodos e atividades de trabalho

Os procedimentos registrados na documentação compreendem análise documental e levantamento de requisitos, especificação de regras e comportamentos, prototipação e testes. Suas finalidades metodológicas seguem a caracterização do SWEBOK Guide [[66, capítulos 1, 5 e 18]](#ref-66):

- **Análise documental e levantamento de requisitos:** identificar necessidades, objetivos e restrições a partir de documentos e do diálogo com as partes interessadas; organizar requisitos funcionais e de qualidade para orientar a especificação [[66, capítulo 1, seções 2–4]](#ref-66).
- **Especificação de regras e comportamentos:** enunciar condições, ações, estados e respostas esperadas em linguagem natural estruturada, tornando explícitas as restrições do domínio e o comportamento requerido [[66, capítulo 1, seções 4.1–4.2]](#ref-66).
- **Prototipação em simulação e bancada:** construir representações parciais e executáveis para examinar hipóteses de comportamento e viabilidade e apoiar o refinamento da especificação [[66, capítulo 1, seções 5.2–5.3; capítulo 18, seções 6.2–6.3]](#ref-66).
- **Testes orientados por requisitos:** definir condições de execução e resultados esperados, exercitar comportamentos e comparar as observações com os critérios especificados, preservando a relação entre requisito e caso de teste [[66, capítulo 5, seções 5.2.2 e 5.2.4; capítulo 1, seção 7.3]](#ref-66).

Essas atividades admitem retomadas para detalhar ou corrigir especificações. O refinamento acrescenta detalhes à descrição, enquanto a verificação de consistência examina a compatibilidade entre descrições do mesmo sistema [[64, seções 9.1, 9.2 e 9.5]](#ref-64).

# <a name="c3"></a>3. Desenvolvimento e Resultados 

## 3.1. Domínio de Fundamentos de Negócio

### 3.1.1. Contexto da Indústria (sprint 1)

**Parceiro:** CerradinhoBio. **Setor:** bioenergia sucroenergética e etanol de milho.

#### Concorrência

Raízen, São Martinho e bp bioenergy concorrem com a CerradinhoBio na cadeia da cana por matéria-prima, eficiência e mercados de etanol, açúcar e energia [7–9, 18–19]. FS e Inpasa disputam originação de milho, etanol e coprodutos [10–11]. Em 2026, a CerradinhoBio era apontada como a terceira maior produtora brasileira de etanol de milho, atrás dessas duas empresas [59]. Dados de períodos diferentes caracterizam escala, mas não permitem calcular participação de mercado.

#### Modelo de negócio

A CerradinhoBio opera em modelo B2B integrado: transforma cana e milho e vende etanol, açúcar VHP, bioeletricidade e coprodutos a distribuidores, indústrias e setor elétrico [4]. A diversificação gera receitas complementares e flexibilidade de mix, mas o resultado continua exposto a commodities, originação do milho, produtividade, logística e utilização dos ativos. Escala e eficiência são bases da competição.

#### Tendências

O etanol de milho complementa a sazonalidade da cana; o Brasil produziu 36,2 bilhões de litros de etanol em 2025 [12]. Desde agosto de 2025, a gasolina comum contém 30% de etanol anidro (E30) [60]. RenovaBio e a Lei do Combustível do Futuro estimulam produtos de baixo carbono, biometano e SAF [13–16]. Digitalização e sensoriamento ganham espaço para reduzir indisponibilidade e acompanhar ativos industriais.

#### Cinco Forças de Porter — CerradinhoBio

Escala baixa/média/alta, conforme [critérios documentados](outros/3-desenvolvimento-resultados/3.1.1-contexto-industria/porter-criterios.md), Porter [17] e template [20].

![Cinco Forças de Porter para a CerradinhoBio](../assets/3-desenvolvimento-resultados/3.1.1-contexto-industria/cincoForcas.png)

*Figura 3.1.1.1 — Cinco Forças. Fonte: template do Inteli [20]; Grupo G01 (2026).*

| Força | Intensidade | Justificativa |
|---|---|---|
| Rivalidade | Alta | Grandes grupos disputam matéria-prima, eficiência e canais em produtos pouco diferenciados; expansão de capacidade intensifica a concorrência. |
| Fornecedores | Alta | Milho comprado expõe a safra e logística; peças e serviços especializados ampliam dependência. |
| Compradores | Alta | Grandes distribuidoras concentram compras e negociam preço, volume e condições. |
| Novos entrantes | Média | Capital, licenciamento, escala, grãos e logística criam barreiras, embora grupos financiados continuem expandindo. |
| Substitutos | Média | Gasolina e eletrificação concorrem; frota flex e E30 sustentam a demanda. |

**Síntese:** o GuaráTracking pode melhorar a visibilidade dos ativos em manutenção externa; impacto a medir no piloto [6].

### 3.1.2. Análise SWOT (sprint 1)	

![Análise SWOT da CerradinhoBio](../assets/3-desenvolvimento-resultados/3.1.2-swot/swot.png)

*Figura 3.1.2.1 — Análise SWOT da CerradinhoBio, com foco em equipamentos enviados à manutenção externa. Fonte: template de negócios do Inteli [42]; conteúdo: Grupo G01 (2026), com base no TAPI [6] e em dados públicos da CerradinhoBio [2, 4].*

**Escopo:** análise da CerradinhoBio, com foco nas condições do negócio e na gestão de equipamentos enviados para manutenção externa. Forças e fraquezas representam fatores internos; oportunidades e ameaças, fatores externos. A síntese considera o contexto da indústria descrito na seção 3.1.1 e o TAPI do projeto.

**Leitura para o projeto:** escala e sinergias entre cana e milho favorecem a operação; a compra de milho e os registros dispersos da manutenção externa são fragilidades internas. Expansão do etanol e políticas de descarbonização criam oportunidades; concorrência, volatilidade e possível redução de mandatos de mistura ou incentivos ameaçam a demanda. A dimensão da dor operacional ainda depende de dados do parceiro [6].

### 3.1.3. Descrição da Solução a ser Desenvolvida (sprint 1)

#### 3.1.3.1 Problema a resolver

Registros dispersos dificultam localizar o equipamento, relacionar sua nota fiscal, comparar permanência e prazo e confirmar o retorno. Isso exige cobranças manuais, pode atrasar a baixa fiscal e limita o histórico por fornecedor [6, 33].

#### 3.1.3.2 Solução proposta (visão de negócios)

O GuaráTracking acompanhará cada remessa com identificador reutilizável lacrado e registro digital do ciclo. Reunirá equipamento, fornecedor, responsável, nota fiscal, prazo, última localização conhecida, lacre, alertas e histórico. O piloto avaliará utilidade e viabilidade, sem prometer rastreamento contínuo, localização interna precisa ou implantação corporativa.

#### 3.1.3.3 Uso previsto

Na saída, cadastra-se equipamento, fornecedor, nota fiscal e prazo; depois, vincula-se o identificador lacrado. Durante o reparo, o PCM consulta a situação, prioriza cobranças e registra retiradas autorizadas. No retorno, confere o ativo, encaminha a baixa fiscal, encerra o ciclo e libera o identificador, preservando o histórico.

#### 3.1.3.4 Benefícios

A consulta centralizada pretende reduzir ligações, planilhas paralelas e tempo para descobrir localização, prazo e responsável. O vínculo com a nota fiscal torna o retorno visível ao Fiscal. Alertas de atraso, permanência e lacre ajudam o PCM a priorizar cobranças; o histórico por fornecedor evidencia recorrências. Esses ganhos dependem do tratamento dos alertas e serão medidos.

#### 3.1.3.5 Critério de sucesso e medida

Sucesso é cadastrar ao menos cinco equipamentos reais ou representativos e concluir ciclos preservando histórico, sem exigir um dispositivo por cadastro [6]. O piloto deve demonstrar menor esforço de consulta, encaminhamento do retorno à baixa fiscal e histórico consultável por fornecedor. Metas preliminares; protocolo no [plano de validação](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md).

| Indicador | Medida e meta proposta |
|---|---|
| Localização | ≥90% das atualizações semanais geram posição externa válida. |
| Consulta | Situação completa em até 2 min em 90% das buscas. |
| Esforço operacional | Redução ≥30% no tempo mediano de consulta; meta a validar. |
| Fechamento fiscal | 100% dos retornos do lote sinalizados ao fluxo de baixa. |
| Histórico do fornecedor | 100% dos ciclos encerrados consultáveis por fornecedor, com prazo previsto, retorno e ocorrências preservados. |
| Alertas | Falsos alertas ≤5% dos alertas analisados; latência dispositivo→destinatário ≤15 min, **meta futura não testada**. |
| Integridade | 100% dos ciclos completos, sem vínculo duplicado; testar limiar de 150 dias com datas simuladas. |

Ensaios curtos não comprovam autonomia de 150 dias; separar medidas de estimativas.

### 3.1.4. Value Proposition Canvas (sprint 1)	

Perfil do cliente: Geraldo, analista de PCM (P1), com base no TAPI [6] e no *kick-off* [33]. Fiscal e Logística participam do processo, mas ficam fora deste perfil. Ganhos são hipóteses para o piloto.

![Value Proposition Canvas do GuaráTracking para Geraldo, analista de PCM.](../assets/3-desenvolvimento-resultados/3.1.4-vpc/valuePropositionCanvas.png)

*Figura 3.1.4.1 — Value Proposition Canvas do GuaráTracking para Geraldo (PCM).*

*Fonte: template “Value Proposition Canvas - template png”, pasta de templates de negócios do Inteli [32]; conteúdo: Grupo G01 (2026).*

| Tarefa de Geraldo | Dor | Aliviador | Ganho | Criador de ganho |
|---|---|---|---|---|
| T1 Identificar e enviar o equipamento | D1 Controle disperso em planilhas e ligações | AD1 Ciclo, responsável e fornecedor registrados | G1 Consultar sem ligar | CG1 Painel consolidado |
| T2 Acompanhar oficina e prazo | D2 Localização e prazo incertos | AD2 Última posição válida e prazo visível | G2 Agir antes do vencimento | CG2 Alertas configuráveis |
| T3 Decidir diante do atraso | D3 Falta histórico para cobrar ou renegociar | AD3 Histórico de ciclos por fornecedor | G3 Decidir com evidências | CG3 Histórico consultável |
| T4 Conferir retorno e lacre | D4 Abertura ou retorno sem registro | AD4 Estado do lacre e retorno registrados | G4 Encerrar o acompanhamento com segurança | CG4 Consulta do ciclo completo |

### 3.1.5. Matriz de Riscos (sprint 1)

Matriz de riscos de **execução e entrega do projeto**, com níveis estimados de 10%–90% e impacto qualitativo. Falhas operacionais do produto — como ausência de GNSS, rede ou autonomia — são tratadas como requisitos e cenários de teste, e não como riscos de gestão. A figura abaixo reflete os IDs e níveis da tabela revisada; as [justificativas detalhadas](outros/3-desenvolvimento-resultados/3.1.5-matriz-riscos/registro-riscos-aprofundado.md) registram a versão vigente.

<div align="center">
  <p><strong>Figura 3.1.5.1 — Matriz de riscos do projeto</strong></p>
  <img
    src="../assets/3-desenvolvimento-resultados/3.1.5-matriz-riscos/matrizRiscos.png"
    alt="Matriz de riscos do projeto"
    width="100%"
  >
  <p><em>Fonte: elaboração do Grupo G01 (2026), com base no template da disciplina.</em></p>
</div>

| ID | Causa e efeito | Prob. | Impacto | Justificativa | Resposta | Responsável |
|---|---|---:|---:|---|---|---|
| R01 | Dados do parceiro atrasarem → piloto pouco representativo. | 70% | Alto | Volumes e tempos seguem pendentes [6]. | Dados mínimos anonimizados e massa sintética. | Projeto/Parceiro |
| R02 | Sem acesso a equipamento/oficina → testes incompletos. | 50% | Muito alto | Depende de agenda, segurança e terceiro. | Reservar janela e percurso alternativo. | Projeto/Parceiro |
| R03 | Componente indisponível → montagem atrasada. | 70% | Alto | GNSS sem estoque e itens importados [34]. | Duas alternativas e data-limite de compra. | Hardware/Compras |
| R04 | Escopo crescer → MVP incompleto. | 50% | Alto | Muitas frentes e prazo acadêmico fixo. | Controlar mudanças e priorizar TAPI. | Produto/Projeto |
| R05 | Retrabalho consumir a equipe → integração atrasada. | 50% | Alto | Frentes dependentes amplificam defeitos tardios. | Marcos, revisão cruzada e reserva de integração. | Projeto/Equipe |
| R06 | Conectividade decidida tarde → arquitetura/BOM abertas. | 50% | Alto | Cobertura e preço não validados. | Data de decisão e critérios objetivos. | Produto/Conectividade |
| R07 | Custo superar hipótese → piloto não aprovado. | 70% | Alto | Recorrência, reposição, frete e tributos sem orçamento. | Orçar cenários de 1 e 5 dispositivos. | Produto/Compras |
| R08 | API/BI indefinida → integração parcial. | 50% | Moderado | Sistemas e credenciais corporativas indisponíveis. | Contrato documentado e cliente de teste. | Software/TI |
| R09 | Dado restrito publicado → incidente. | 30% | Muito alto | Dados sintéticos reduzem chance; NF/localização elevam impacto. | Anonimizar, revisar e bloquear segredos. | Dados/LGPD |
| R10 | Validação tardia → correções fora do prazo. | 50% | Alto | Papéis e metas ainda têm pendências. | Checkpoints, responsáveis e prazos. | Projeto/Parceiro |

**Oportunidades**

| ID | Oportunidade | Prob. | Impacto | Tratamento | Responsável |
|---|---|---:|---|---|---|
| O01 | Dados anonimizados antecipados → métricas realistas. | 50% | Alto | Preparar modelo mínimo. | Projeto/Dados |
| O02 | Oficina participar → teste em contexto real. | 30% | Alto | Agendar roteiro controlado. | Projeto/Parceiro |

### 3.1.6. Política de Privacidade de acordo com a LGPD (sprint 1)

**Minuta não homologada.** Detalhamento no [anexo de privacidade](outros/3-desenvolvimento-resultados/3.1.6-politica-privacidade/politica-privacidade-proposta.md). A demonstração usa dados fictícios; proteção legal e organizacional para dados reais exige avaliação conforme LGPD [40] e orientações da ANPD [41].

#### 3.1.6.1 Organização
CerradinhoBio é parceira; controlador e operadores dependem de definição formal.

#### 3.1.6.2 Dados
Nome, contato profissional, usuário, perfil, IP, logs, identificadores, NF e localização potencialmente vinculável a pessoas.

#### 3.1.6.3 Fontes
Cadastros, PCM/Fiscal, dispositivo e registros de acesso.

#### 3.1.6.4 Finalidades
Controlar remessas, autenticar, alertar e auditar ciclos; não avaliar desempenho individual.

#### 3.1.6.5 Bases legais
Definir por finalidade com Jurídico/encarregado. **Execução de contrato** (art. 7º, V) só poderá sustentar dados do titular que seja parte do contrato ou de procedimento solicitado por ele; não deve ser aplicada genericamente a empregados, motoristas ou contatos de fornecedores. Para autenticação, segurança e rastreabilidade, avaliar **legítimo interesse** (art. 7º, IX) com teste de balanceamento, necessidade, transparência e oposição. Documentos fiscais podem exigir obrigação legal, conforme validação jurídica [40].

#### 3.1.6.6 Armazenamento
NVS e Serial simuladas no dispositivo. No protótipo da Sprint 5, a carteira e as contas do painel ficam no Supabase (PostgreSQL e Auth), só com dados fictícios. Servidor, região e fornecedores para dados reais ainda não estão definidos.

#### 3.1.6.7 Retenção
Prazos, backups, exclusão e responsáveis aguardam aprovação.

#### 3.1.6.8 Cookies
O painel guarda a sessão de login no armazenamento local do navegador e a apaga no botão **Sair**. Não há ferramenta de análise ou rastreamento; a inclusão de uma dependeria de inventário.

#### 3.1.6.9 Compartilhamento
Operadores contratados e autoridades, nos casos autorizados ou exigidos.

#### 3.1.6.10 Segurança
Demonstração sintética. O painel exige login com um de três perfis e o banco só entrega e grava dados para contas com papel (#273, [CT105](#ct105)). O painel e o banco usam HTTPS, e o dispositivo usa MQTT sobre TLS. Permissões por operação no servidor, auditoria compartilhada e resposta a incidentes permanecem planejadas.

#### 3.1.6.11 Direitos
Confirmação, acesso, correção, eliminação cabível e outros direitos do art. 18 [40].

#### 3.1.6.12 Solicitações
Usar o canal institucional de privacidade somente após confirmação formal de que ele atende solicitações relacionadas ao GuaráTracking. O procedimento deve identificar o solicitante, registrar a demanda e encaminhá-la ao controlador dentro dos prazos aplicáveis.

#### 3.1.6.13 Encarregado
Encarregado e contato indicados pela CerradinhoBio (**a confirmar**), sem divulgar dado não homologado. A gerência do projeto deve obter a confirmação do Jurídico/encarregado **até 10 dias úteis antes do início do piloto com dados reais**; sem ela, o piloto continuará restrito a dados fictícios ou anonimizados.

**Aceite:** até 10 dias úteis antes do piloto, a gerência do projeto deve registrar a aprovação de papéis, dados, bases, retenção, medidas de segurança, canal e encarregado. Sem aprovação, não haverá tratamento de dados pessoais reais.

### 3.1.7. Bill of Material (BOM) (sprint 1)

Na [planilha oficial](../assets/3-desenvolvimento-resultados/3.1.7-bom/BOM-GuaraTracking-Sprint1.xlsx) [42], a aba **“Protótipo atual”** (30/11/2026) registra a montagem anterior, de três botões em protoboard: 10 itens, com antena GNSS e 26 jumpers. A montagem atual é a placa do grupo v17, descrita na [seção 1.1 do manual](manual-de-instrucoes.md#11-componentes-externos); a [lista da placa](outros/3-desenvolvimento-resultados/3.1.7-bom/bom-placa-do-grupo.md) traz as peças novas, com preços de referência de 04/12/2026.

As demais abas preservam a proposta de campo de 04/11/2026, incluindo bateria, sensor de lacre e comunicação celular previstos. O pacote de lacres tem preço indicativo de R$ 95,58 [55]. A [memória inicial](outros/3-desenvolvimento-resultados/3.1.7-bom/bom-detalhamento-sprint1.md) registra a estimativa anterior. Os valores abaixo são de planejamento, não custos confirmados da montagem atual.

| Parcela | Estimativa de referência (04/11/2026) | Limitação |
|---|---:|---|
| Materiais e itens de bancada já precificados | **R$ 828,97** | Parcial; quatro preços dos itens ainda faltam |
| Trabalho técnico (7 pessoas, 80 h por pessoa) | **R$ 34.105,60** | Simulação salarial, não desembolso nem proposta comercial |
| Subtotal conhecido | **R$ 34.934,57** | Não representa o custo completo nem orçamento aprovado |

Há dois cenários para cinco equipamentos: piloto sequencial com um dispositivo e simultâneo com cinco. Os totais completos permanecem vazios até cotar conectividade, frete e tributos. Display, buzzer e gabinete adequado à exposição à água também exigem especificação e cotação. O SIM7080G é a opção celular da proposta de campo; a placa reserva o conector J11 ao A7670SA (4G). Ambos são opcionais; cobertura, antena, compatibilidade elétrica e consumo precisam de ensaio. Serviços e itens de bancada são compartilhados.

**Condição de aceite:** validar SKUs, autonomia estimada por consumo medido, vedação IP67/IP68 ou limite de exposição, disponibilidade, custos recorrentes e orçamento com o parceiro. A planilha registra planejamento, sem comprovar compra; a exceção é o BMS 2S de 20 A da placa do grupo, já comprado e ainda não testado.

## 3.2. Domínio de Fundamentos de Experiência de Usuário 

### 3.2.1. Personas

#### Introdução às personas

As personas orientam o desenvolvimento da solução de rastreamento de equipamentos em manutenção externa da Cerradinho a partir dos objetivos, dificuldades e necessidades dos usuários. Os perfis consideram seus cenários de uso e letramento digital, distinguindo informações fundamentadas na pesquisa de hipóteses pendentes de validação.

#### Metodologia de construção das personas

A construção das personas partiu da análise do TAPI e das respostas do parceiro no kickoff de 16/10/2026. As informações foram organizadas por etapa do fluxo de manutenção externa, relacionando cada responsável às suas atividades, ferramentas, dificuldades e necessidades. Foram selecionados três perfis porque representam interações distintas com a solução: o PCM acompanha o equipamento, cobra o fornecedor e decide como agir diante de atrasos; o Fiscal emite a nota de remessa e registra o retorno, podendo permanecer sem informação mesmo quando o equipamento já voltou fisicamente; e a Logística consolida os dados para acompanhamento pelo BI. Essas evidências fundamentaram as personas Geraldo, Clarice e Izidio e orientaram a elaboração de seus objetivos, dores e cenários de uso.

Para complementar essa análise, foram consultadas referências de formação profissional: o SENAI relaciona a gestão da manutenção à rastreabilidade de registros e à análise de indicadores [56], reforçando a necessidade de Geraldo de fundamentar decisões sobre os equipamentos; o Senac destaca a conferência e a escrituração de documentos fiscais [57], relacionadas à conciliação documental de Clarice; e inclui custos e melhoria dos processos na formação em logística [58], complementando a atuação analítica de Izidio. Essas referências contextualizam os papéis profissionais, sem comprovar características individuais dos usuários da Cerradinho.

O NotebookLM apoiou a síntese das informações do kickoff, e o Codex auxiliou na organização e redação da documentação. A IA também gerou alternativas de layout e cenas para as personas; a equipe selecionou as opções e orientou ajustes de composição e coerência com cada função. Os nomes, idades, escolaridade, valores de letramento e cenários detalhados são hipóteses ilustrativas, não dados coletados de usuários reais; deverão ser validados em entrevistas e testes de tarefa.

#### Uso de IA na representação visual das personas

A IA foi usada para representar visualmente as personas, não para definir seu conteúdo. Objetivos, dores, necessidades e cenários já estavam escritos pela equipe a partir do kickoff e foram entregues à IA como contexto, junto com o guia de estilos do GuaráTracking, para manter cores, tipografia e ilustrações coerentes com a identidade visual do projeto.

Antes de gerar as cenas, a equipe discutiu com a IA quais objetos simbolizam o trabalho de cada função: prancheta, telefone e lacre para Geraldo; nota fiscal, calendário e o aspecto jurídico para Clarice; mapa, dados e acompanhamento do transporte para Izidio. Cada pedido gerou variações numeradas, comparadas lado a lado, e a escolha veio acompanhada de correções concretas. Na cena de Geraldo, por exemplo, a peça avulsa foi trocada por um equipamento carregado no caminhão, e a perspectiva do veículo e a posição do operador foram ajustadas em várias rodadas. Na de Izidio, o mapa passou a mostrar uma fazenda com rotas sinalizadas em verde, amarelo e vermelho.

O layout também foi revisado pela equipe: o texto corrido deu lugar a um fluxo visual com ícones por etapa, e os blocos de dores, objetivos e necessidades ganharam mais espaço. As versões finais foram exportadas em PDF e SVG para edição no Figma. Por isso, as imagens das personas são ilustrações e não registram dados do parceiro.

##### P1. Geraldo, analista de PCM (persona principal)

![Persona 1, Geraldo, analista de PCM, 38 anos, técnico em mecânica, com dores, necessidades, objetivos, cenários P1-C1 a P1-C4 e letramento digital 3 de 5](../assets/3-desenvolvimento-resultados/3.2.1-personas/persona01Geraldo.png)

*Figura 3.2.1.1 — Persona 1, Geraldo, analista de PCM. Fonte: card elaborado pelo Grupo G01 (2026) com apoio do Claude (Anthropic), modelo Opus 5.5 [29]; foto do rosto: banco de imagens Magnific [28], de uso gratuito sob a licença da plataforma.*

Geraldo, analista de PCM de 38 anos e técnico em mecânica, trabalha no barracão da manutenção da usina e é, na prática, o dono do equipamento enquanto ele está fora: é ele quem avalia a peça que o mecânico trouxe, escolhe e cota a oficina, vincula a TAG, aplica o lacre, entrega o item à transportadora e depois passa horas ao telefone cobrando o fornecedor, apoiado em SAP, planilhas e e-mail (letramento digital 3 de 5). Esse trabalho, porém, acontece com dezenas de itens ao mesmo tempo, e por isso os equipamentos menos críticos acabam saindo da memória, enquanto os fornecedores prometem datas que nem sempre cumprem; sem dados à mão, Geraldo também não consegue saber se um atraso pede trazer o item de volta, usar uma peça sobressalente ou prorrogar o prazo. É por isso que o que ele espera da solução é simples: saber, sem ligar para ninguém, onde está cada item e quando ele volta, ser avisado antes de o prazo estourar e contar com o histórico de cumprimento de cada fornecedor para decidir se renova o contrato ou troca de oficina. Para a plataforma, isso significa pôr no centro uma lista de "meus itens fora" ordenada por dias para vencer, com alertas de prazo configuráveis, alerta imediato de lacre aberto e a última localização e o histórico por fornecedor ao alcance de um clique, em vez de painéis gerenciais que não ajudam quem precisa agir todos os dias.

##### P2. Clarice, analista fiscal (persona secundária)

![Persona 2, Clarice, analista fiscal, 34 anos, formada em ciências contábeis, com dores, necessidades, objetivos, cenários P2-C1 a P2-C4 e letramento digital 4 de 5](../assets/3-desenvolvimento-resultados/3.2.1-personas/persona02Clarice.png)

*Figura 3.2.1.2 — Persona 2, Clarice, analista fiscal. Fonte: card elaborado pelo Grupo G01 (2026) com apoio do Claude (Anthropic), modelo Opus 5.5 [29]; foto do rosto gerada no ChatGPT (OpenAI) [31] a partir do pedido "uma moça com cabelos enrolados, corporativa, responsável por emissão fiscal".*

**Escopo da versão revisada do card P2:** a NF-e é emitida no **sistema fiscal externo**, não no GuaráTracking; o retorno físico não encerra o ciclo sem baixa fiscal. Alertas legais dependem de parâmetros aprovados pelo Fiscal, e detecção automática de portaria não está implementada. A arte original foi preservada apenas como histórico de revisão. Ver [matriz de hipóteses UX](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md).

Clarice representa a analista fiscal responsável pela emissão das notas fiscais de remessa e pelo lançamento das notas de retorno, utilizando sistemas como SAP e Gama Soft. Diferentemente de Geraldo, não acompanha fisicamente os equipamentos: sua principal dificuldade ocorre quando um item retorna sem que o Fiscal seja informado, deixando a remessa aberta. Por isso, precisa consultar de forma integrada a identificação do dispositivo (TAG), a nota fiscal e a ordem de serviço, acompanhar prazos e identificar pendências documentais. Seu objetivo é reduzir a busca manual por informações e agir antes que essas pendências gerem consequências fiscais. Na solução, consulta alertas de prazo, verifica retornos ainda não registrados e confirma o lançamento da nota fiscal de retorno, necessário para encerrar o ciclo após a conferência do equipamento. O aviso automático de chegada à portaria é hipótese futura; lançar NF-e continua atribuição do sistema fiscal, não do GuaráTracking.

##### P3. Izidio, analista de logística (persona de inteligência)

![Persona 3, Izidio, analista de logística, 29 anos, engenheiro de produção, com dores, necessidades, objetivos, cenários P3-C1 a P3-C3 e letramento digital 4 de 5](../assets/3-desenvolvimento-resultados/3.2.1-personas/persona03Izidio.png)

*Figura 3.2.1.3 — Persona 3, Izidio, analista de logística. Fonte: card elaborado pelo Grupo G01 (2026) com apoio do Claude (Anthropic), modelo Opus 5.5 [29]; foto do rosto: Leonardo Dourado, no Pexels [27], de uso gratuito sob a licença Pexels [30].*

Izidio, analista de logística de 29 anos e engenheiro de produção, consolida o que saiu e o que voltou para a diretoria e acompanha o custo de ICMS por safra, trabalhando com SAP, planilhas, BI e e-mail ou Teams (letramento digital 4 de 5). O problema é que os dados vivem espalhados entre o SAP e as planilhas de cada área, de modo que ele não consegue dizer, em um instante, quantas remessas saíram na safra; para compensar, e movido por um senso de dono, acaba cobrando oficinas e prazos à mão, uma tarefa operacional que não é da sua área e que o afasta da otimização logística que deveria ser o seu foco. Por isso ele precisa consolidar informações confiáveis sem refazer a coleta a cada relatório, dispor de um histórico de ciclos com datas de saída, previsão e retorno e de permanência e atraso calculados separadamente, e espera, com isso, mostrar à diretoria a evolução do ICMS por safra e manter na base todo item que não voltou, mesmo quando o ICMS já foi pago. Para a plataforma, isso reforça a prioridade de uma API robusta e de dados confiáveis, em lugar de telas operacionais, e a regra de tratar como pendente, nunca como encerrado, o ciclo sem retorno lançado, para que o número que chega à diretoria seja o que realmente aconteceu.

#### Conclusão

As personas indicam que a solução deve apresentar informações e ações adequadas às responsabilidades de cada usuário. Para Geraldo, isso significa priorizar a consulta dos equipamentos sob sua responsabilidade, os prazos, a última localização válida e os alertas que exigem intervenção. Para Clarice, o foco está na associação entre equipamento e documentos e na identificação de retornos pendentes de lançamento. Para Izidio, a necessidade é acessar históricos consistentes para consolidar dados e analisar o acompanhamento das remessas.

Essas diferenças orientam o GuaráTracking a combinar uma visão operacional dos equipamentos com o controle das pendências de cada ciclo e a disponibilização de dados para BI. A interface deve facilitar a identificação do que precisa de atenção e de quem deve agir, enquanto o histórico deve preservar a relação entre saída, acompanhamento e retorno. Assim, o rastreamento apoia decisões e a continuidade do processo entre as áreas.


### 3.2.2. Jornada do Usuário e Storyboard (sprint 2)	

#### Jornada do Usuário

A jornada do usuário é um mapa da experiência de uma pessoa ao realizar uma atividade em um contexto específico. Ela organiza as etapas do início ao fim e relaciona ações, pensamentos, sentimentos e pontos de contato com pessoas, ferramentas ou serviços. Essa visão ajuda a identificar momentos de incerteza, dificuldades e oportunidades de melhoria. No projeto Guarátracking, a jornada atual mostra como Geraldo acompanha o envio de um equipamento para manutenção externa, permitindo compreender onde a solução proposta pode apoiar seu trabalho.

#### Metodologia de elaboração das jornadas e uso de IA

A elaboração das jornadas partiu da persona de Geraldo, do fluxo de manutenção externa descrito no TAPI e das informações obtidas no kick-off com a Cerradinho. A equipe organizou o processo em etapas e definiu, para cada uma, as ações, os pensamentos, os sentimentos, os pontos de contato e as dificuldades do usuário. Em seguida, a jornada atual foi usada como base para representar a experiência futura com o apoio do GuaráTracking.

O ChatGPT foi utilizado como ferramenta de apoio durante esse processo. A equipe forneceu à IA o conteúdo das jornadas e o guia de estilos do projeto; a ferramenta auxiliou na adequação visual ao guia, na formatação das informações, na revisão gramatical e na criação dos gráficos. Os resultados foram conferidos e ajustados pela equipe para preservar a coerência com a persona, com o fluxo do parceiro e com a identidade visual do GuaráTracking.

#### Jornada atual de Geraldo

A Figura 3.2.2.1 apresenta o ciclo atual de manutenção externa pela perspectiva de Geraldo: seis etapas — preparar, escolher oficina, aprovar e enviar, acompanhar reparo, tratar atraso, retornar e encerrar. Essas etapas cobrem o recebimento da demanda até a conferência do equipamento e a confirmação da regularização fiscal. O cenário usa o motor fictício AT-001 e a Oficina Skibidy, nome fictício sem relação com fornecedor real.

![Jornada atual de Geraldo, da demanda ao encerramento fiscal, com seis fases e curva emocional](../assets/3-desenvolvimento-resultados/3.2.2-jornada-usuario/jornadaAtualGeraldo.png)

*Figura 3.2.2.1 — Jornada atual de Geraldo. Fonte: elaboração própria com base no kick-off da Cerradinho, na persona da seção 3.2.1 e no TAPI [6].*

O mapa relaciona as responsabilidades e dificuldades relatadas pelo parceiro aos objetivos de Geraldo, organizando o ciclo em seis etapas. Pensamentos, sentimentos e curva emocional são interpretações ilustrativas, não resultados de entrevistas ou medições. O responsável pela embalagem e a rotina de confirmação de chegada ao fornecedor permanecem a validar com o parceiro.

Os principais insights são:

- **Fragmentação:** dados distribuídos entre SAP, planilhas, e-mail e telefone exigem conciliação manual; reunir os registros facilita o acompanhamento por responsável.
- **Dependência do fornecedor:** informações sobre reparo e previsão de retorno dependem de respostas externas; o histórico de cumprimento pode apoiar decisões diante de atraso.
- **Risco de esquecimento:** itens menos críticos podem deixar de receber acompanhamento; a régua fiscal não informa onde estão nem o andamento do reparo.
- **Fechamento físico e fiscal separados:** receber o equipamento não encerra a remessa; a conferência e a confirmação do lançamento fiscal precisam estar relacionadas para evitar pendências.

#### Jornada futura de Geraldo

A Figura 3.2.2.2 acompanha Geraldo (P1) nas seis fases da jornada atual, com o motor fictício AT-001 e a Oficina Skibidy. Gestor, Fiscal, transportadora e fornecedor aparecem nos pontos de contato; a última linha explicita as responsabilidades do projeto.

![Jornada futura de Geraldo: seis fases, responsabilidades e comparação emocional](../assets/3-desenvolvimento-resultados/3.2.2-jornada-usuario/jornadaFuturaGeraldo.png)

*Figura 3.2.2.2 — Jornada futura de Geraldo. Fonte: elaboração própria com base no kick-off da Cerradinho, na persona da seção 3.2.1 e no TAPI [6].*

A experiência é proposta; sentimentos e curvas são ilustrativos. A posição semanal e datada não comprova entrega nem andamento do reparo. Perda de sinal GNSS e falta de rede são situações distintas: a última posição válida é preservada, e eventos sem conexão aguardam envio.

| O que muda | Requisitos |
|---|---|
| Dados reunidos por equipamento e responsável. | Cadastro do ciclo, RF002; vínculo exclusivo, RF003–RF004; dias desde a NF, RF012. |
| Consulta com indicação de atualidade e falhas. | Posição datada, RF005; consulta de status, RF015; fila sem rede, RF010; perda e recuperação GNSS, RF031. |
| Pendências orientam a decisão do PCM. | Alerta de atraso, RF013; tratamento com justificativa, RF023; escalonamento por e-mail, RF030. |
| Retorno conferido até a baixa fiscal e reutilização. | Encerramento condicionado, RF016; histórico do dispositivo, RF017; retorno e baixa separados, RF029. |

Embalagem e confirmação manual de entrega exigem validação. Histórico de fornecedores, consulta de estoque, execução da prorrogação e registro de quem recebeu na oficina são hipóteses sem RF específico; sua inclusão depende de validação e compatibilidade com os RNFs.

#### Storyboard

Um storyboard é uma representação visual sequencial utilizada para demonstrar como uma situação acontece ao longo do tempo. Por meio de cenas organizadas em ordem, ele apresenta o contexto, as ações do usuário, os problemas encontrados e a interação com a solução proposta.

#### Metodologia de elaboração do storyboard e uso de IA

A construção do storyboard começou pela definição da persona, do contexto, do problema e da sequência de acontecimentos que deveria ser representada. O Codex foi utilizado como ferramenta de apoio para consultar e organizar as informações sobre a persona e os prazos presentes na narrativa, revisar a gramática e a coerência do roteiro e gerar as imagens das cenas. O guia de estilos do GuaráTracking foi fornecido como referência para orientar a composição visual, e as imagens geradas passaram por ajustes para manter a identidade do projeto e a continuidade entre as cenas. A equipe revisou o texto, a sequência narrativa e o resultado visual antes de consolidar a versão final.

#### O nosso storyboard

O storyboard acompanha Geraldo, analista de PCM responsável pelos equipamentos enviados à manutenção externa. A história mostra sua atuação após uma bomba centrífuga ultrapassar o prazo de retorno combinado com a oficina e o GuaráTracking emitir um alerta de atraso, permitindo que ele consulte os dados e tome uma decisão.

![Storyboard de Geraldo: alerta de atraso, consulta das informações e tomada de decisão](../assets/3-desenvolvimento-resultados/3.2.2-jornada-usuario/storyboardGeraldo.png)

*Figura 3.2.2.3 — Storyboard de Geraldo. Fonte: elaboração própria do Grupo G01 (2026), com apoio do Codex, com base no kick-off da Cerradinho, na persona da seção 3.2.1, no TAPI [6] e no template da disciplina.*

#### Visão complementar da jornada

Como atividade complementar realizada em sala de aula, o grupo representou a jornada do GuaráTracking a partir de duas perspectivas: aquilo que o usuário conhece e percebe durante a experiência e aquilo que a equipe compreende sobre o funcionamento interno da solução.

A primeira perspectiva reúne as interações e informações relevantes para o usuário, como o vínculo do equipamento, o acompanhamento da remessa e a visualização de localização, prazo, nota fiscal e estado do lacre. A segunda apresenta a interpretação do grupo sobre os processos que sustentam essa experiência, incluindo a atuação do dispositivo IoT, a comunicação com a plataforma, o monitoramento do lacre e o processamento dos eventos pelo sistema.

![Visão complementar da jornada do GuaráTracking, dividida entre a experiência conhecida pelo usuário e os processos compreendidos pela equipe](../assets/3-desenvolvimento-resultados/3.2.2-jornada-usuario/visaoComplementarJornada.png)

*Figura 3.2.2.4 — Visão complementar da jornada do GuaráTracking, elaborada durante uma atividade em sala de aula. Fonte: elaboração própria do Grupo G01 (2026).*

A representação evidencia que o usuário não precisa conhecer toda a complexidade interna da solução para acompanhar o equipamento e tomar decisões. Para a equipe, entretanto, observar as duas perspectivas ajuda a relacionar cada informação apresentada ao usuário com os processos e componentes que podem torná-la disponível.

Por se tratar de uma construção exploratória realizada pelo grupo, a figura não representa um fluxo definitivo ou validado pelo parceiro. Seu objetivo é registrar a compreensão desenvolvida durante a atividade e apoiar o refinamento futuro da experiência e da arquitetura do GuaráTracking.

## 3.3. Solução Técnica	

### 3.3.1. Requisitos Funcionais (sprint 1, refinar e atualizar até sprint 5)

Os requisitos abaixo saem do TAPI (MVP 1 a 7 e fluxo básico), da avaliação do protótipo e do kick-off com a Cerradinho (16/10/2026). A prioridade segue o que o parceiro chamou de indispensável no kick-off: alerta de lacre, alerta de prazo e geolocalização. Um RF só passa a `Simulado no Wokwi` depois que o caso de teste correspondente (seção 3.4.1) é executado e passa. Fica `Parcialmente simulado` quando parte dos CTs passou e outra parte foi reprovada ou bloqueada (ver a RTM na seção 3.3.4). Os IDs estão congelados: um RF removido não libera o número, e um RF novo entra no fim da lista. Até 03/11/2026 não havia testes físicos executados. A coluna Status mantém a classificação do simulador; a coluna "Wokwi V2 e protótipo físico" distingue as rodadas Wokwi dos cenários de bancada executados em 05/11/2026 (seção 3.4.2). A RTM da seção 3.3.4 detalha os vínculos e limites: aprovação de um cenário físico não significa atendimento integral do RF. Essa rodada foi feita antes de o firmware passar a ligar sem ciclo (RN21); as células marcadas "rodada de 02 e 03/11/2026" vêm da repetição com o boot sem ciclo, e os CT36 a CT42 vêm da execução da interface local do V2.

**Atualização da Sprint 2 e dependências de qualidade.** RF015, RF021–RF024 e RF029 continuam dependentes de painel, API, autenticação, integração ou fluxo fiscal para atendimento completo; os RNF03, RNF04 e RNF06 definem como esses fluxos serão aceitos. As verificações do LCD local (RF034) não comprovam autenticação ou operação no painel. RF005, RF010 e RF017 têm evidências físicas locais, mas a posição GNSS não teve precisão medida e a consulta ao histórico integral após reutilização continua pendente (RNF01 e RNF05). **Atualização da Sprint 3 (MQTT).** Com o protótipo de 3 botões ligado ao EMQX Cloud (seção 3.4.3, CT70 a CT85), RF008, RF009 e RF010 passam a ter evidência física de conexão, publicação e envio da fila ao broker. A entrega continua sem confirmação do broker ao dispositivo, porque tudo usa QoS 0, e o painel ainda não foi verificado como consumidor dos tópicos. As pendências de regras de reconexão, contrato MQTT e escalonamento constam da RTM como **RN a definir**, porque o parceiro ainda não homologou parâmetros; isso não significa regra implementada.

| ID    | Descrição | Origem | Prioridade | Status | Wokwi V2 e protótipo físico |
|-------|-----------|--------|------------|--------|---|
| RF001 | O sistema deve cadastrar o equipamento com identificador próprio, descrição e foto. | TAPI MVP 1 | Alta | Planejado | Sem CT no V2; protótipo físico pendente |
| RF002 | O sistema deve abrir um ciclo de manutenção externa com NF de remessa (número e data de emissão), fornecedor, responsável e prazo previsto de retorno. | TAPI MVP 3 | Alta | Parcialmente simulado | Verificado em parte no simulador Wokwi V2 (CT39: registro, exibição e recusas da NF da remessa); fornecedor, responsável e prazo previsto não exercitados; Cobertura física parcial: CT47 e CT59 verificam vínculo e entrada da NF; cadastro completo na plataforma pendente |
| RF003 | O sistema deve vincular um dispositivo a um ciclo de manutenção aberto. | TAPI MVP 3 | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT14: novo vínculo após o encerramento; CT44: vínculo no boot sem ciclo, rodada de 02 e 03/11/2026); Verificado no protótipo físico (CT47) |
| RF004 | O sistema deve recusar o vínculo de um dispositivo que já está em um ciclo ativo. | Fluxo básico | Alta | Parcialmente simulado | **Histórico Wokwi V2:** CT15 não abriu um segundo ciclo, mas não exercitou `VINCULO_RECUSADO`. **Correção #113:** o comando local `VINCULAR` alcança a recusa com `motivo=ciclo_ativo`; CT15-HOST aprovado em `demo` e `weekly`, preservando ciclo/NF/identidade. Roteiro Wokwi atualizado, **sem reteste executado**; validação física e concorrência na plataforma pendentes. |
| RF005 | O sistema deve coletar a posição GNSS na rotina de envio e guardar a última localização válida com data e hora. | TAPI MVP 2 | Alta | Parcialmente simulado | Verificado em parte no simulador Wokwi V2 (CT43: idade da última posição no LCD em segundos e minutos, rodada de 02 e 03/11/2026); horas, dias e restauração após reinício pendentes; Verificado no protótipo físico (CT52: fix e coleta de posição); Cobertura física parcial: CT52 verifica fix/coleta com NEO-6M e CT66 perda de dados; precisão e histórico completo pendentes. Sprint 4: CT92 — APROVADO, com evidência parcial, em 01/12/2026: posição e idade no `status` e no dashboard, sem verificação de HDOP; CT93 — APROVADO, com evidência parcial, em 02 e 03/12/2026: última posição mantida com a idade após a perda do sinal; a volta do sinal só foi registrada no LCD (seção 3.4.4). Os dois usaram o módulo ATGM336H-5N. |
| RF006 | O sistema deve monitorar o lacre e detectar sua abertura ou rompimento. | TAPI MVP 5 | Alta | Parcialmente simulado (reteste de 05/11 aprovado; ver RTM) | Verificado em parte no simulador Wokwi V2 (CT05, CT07, CT38); CT18 reprovado na rodada de 02 e 03/11/2026 e aprovado no reteste de 05/11/2026, depois da correção do debounce; Verificado no protótipo físico (CT50); CT61/CT65 ampliam detecção e CT69 verifica violação com ciclo ativo; contato definitivo ainda não ensaiado. Sprint 4: CT81 — APROVADO em 03/12/2026: retirar o fio do anel gerou `VIOLACAO_LACRE` e recolocar gerou `LACRE_FECHADO`; CT89 — APROVADO em 03/12/2026: abertura do anel com ciclo ativo, com alerta no dashboard (seção 3.4.4). |
| RF007 | O sistema deve registrar a retirada autorizada e a reaplicação do lacre sem gerar alerta de violação. | TAPI MVP 5 | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT06, CT07, CT11; CT38 e CT42 para a retirada autorizada sem alarme e a mensagem de lacre reaplicado); Verificado no protótipo físico (CT49); CT49 sem ciclo ativo, complementado por CT53/CT57 com ciclo |
| RF008 | O sistema deve conectar-se à rede Wi‑Fi e reconectar automaticamente quando a conexão cair. | Avaliação do protótipo | Alta | Parcialmente simulado | Sem CT de Wi‑Fi real no V2 (CT08 e CT09 usam chave de rede simulada); Verificado no protótipo físico de 3 botões (CT70: Wi‑Fi e conexão TLS ao broker em cerca de 7 s depois do boot; CT72: com o Wi‑Fi ou o broker fora, a tela de conexão mostra o MQTT sem sinal e, ao voltar, a conexão é retomada e a fila enviada; CT77: rede desligada por comando e retomada ao fim do prazo); tempo de reconexão e política de tentativas não medidos. Sprint 4: CT95 — APROVADO em 04/12/2026: senha errada recusada pelo broker e eventos guardados na fila; o reenvio depois da reconexão não foi acompanhado no broker (seção 3.4.4). |
| RF009 | O sistema deve publicar status e eventos no broker MQTT, em JSON, no tópico do dispositivo. | TAPI MVP 6 | Alta | Parcialmente simulado | No V2, só a saída Serial (CT01, CT02), sem MQTT; Verificado no protótipo físico de 3 botões contra o EMQX Cloud com TLS (CT70: `online` e `status` retidos; CT71: `VIOLACAO_LACRE` em `evento` e `status` com o lacre violado; CT73: Last Will `offline` cerca de 34 s depois da queda de energia; CT74 a CT78 e CT83: resposta de cada comando em `cmd/resposta`); QoS 0, sem confirmação do broker ao dispositivo; leitura pelo painel verificada com o ESP32 físico no CT84 e no CT85, limitados aos fluxos executados; CT86 e CT87 executados, com o CT81, o CT89 e o CT95, na seção 3.4.4; CT88 planejado para a placa v19 |
| RF010 | O sistema deve guardar os eventos gerados sem conexão e enviá-los na ordem em que ocorreram quando a conexão voltar. | TAPI MVP 5 | Alta | Parcialmente simulado | Verificado em parte no simulador Wokwi V2 (CT08, CT10, CT42); no CT08 a violação foi guardada na fila, mas a tela "Sem sinal" não foi executada; CT09 bloqueado; Verificado no protótipo físico (CT63, CT64: fila e reenvio local, sem confirmação do servidor); Cobertura física parcial: CT63/CT64 verificam fila/reenvio na Serial; com o MQTT, CT72 e CT77 mostram os eventos chegando ao broker na ordem e a fila zerando (conferido no MQTT Explorer); sem ACK do broker ao dispositivo (QoS 0), CT09 continua bloqueado no simulador. Sprint 4: CT95 — APROVADO em 04/12/2026: senha errada recusada pelo broker e eventos guardados na fila; o reenvio depois da reconexão não foi acompanhado no broker (seção 3.4.4). |
| RF011 | O sistema deve enviar um status periódico, semanal por padrão e configurável. | TAPI MVP 4 | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT02); protótipo físico pendente |
| RF012 | O sistema deve calcular os dias fora a partir da data de emissão da NF de remessa. | TAPI MVP 4; Kick-off com a Cerradinho (16/10/2026) | Alta | Planejado | Sem CT no V2; protótipo físico pendente |
| RF013 | O sistema deve emitir um alerta de atraso quando os dias fora passam do prazo previsto de retorno. | TAPI MVP 3 | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT03, CT37); protótipo físico pendente |
| RF014 | O sistema deve emitir um alerta de permanência quando os dias fora atingem o limiar do ciclo (150 dias por padrão, configurável). | TAPI MVP 4 | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT04 com limiar 10 e com 150, rodada de 02 e 03/11/2026); protótipo físico pendente |
| RF015 | O sistema deve listar os equipamentos fora com última localização válida, dias fora, prazo, bateria e estado do lacre. | TAPI MVP 6 | Alta | Planejado | Sem CT de listagem no V2; a listagem depende do painel; CT19/CT20 não demonstram listagem nem login; o login do painel foi conferido no [CT105](#ct105). Sprint 4: CT92 — APROVADO, com evidência parcial, em 01/12/2026: posição e idade no `status` e no dashboard, sem verificação de HDOP; CT98 — APROVADO em 03/12/2026, com abertura simulada por MQTT: o dashboard mostrou o lacre violado numa nova sessão; CT99 — APROVADO, com evidência parcial, no reteste de 25/11/2026: última telemetria preservada sem acesso ao broker; o aviso geral só foi conferido em teste automatizado (seção 3.4.4). Apoio parcial: a listagem completa continua pendente de ensaio; o acesso autenticado (RN15) existe desde a Sprint 5 ([CT105](#ct105)). |
| RF016 | O sistema deve encerrar o ciclo somente com a NF de retorno lançada e o lacre fechado. A única exceção é o encerramento forçado pelo painel (RN25), pedido com motivo e confirmação. | Fluxo básico | Alta | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT14, CT16) e no protótipo físico offline (CT56, CT57, CT58). No [CT87](#artefato-12-ct87), o dashboard recebeu recusa com o lacre aberto e confirmação após o fechamento, com a NF de retorno registrada. O encerramento forçado (RN25) tem teste automatizado no painel e no firmware (CT104), sem ensaio físico. |
| RF017 | O sistema deve liberar o dispositivo do ciclo encerrado para um novo vínculo, preservando o histórico. | TAPI MVP 3; fluxo básico | Alta | Parcialmente simulado | Verificado em parte no simulador Wokwi V2 (CT14); histórico após corte de energia pendente; CT62 comprova restauração de ciclo/lacre após corte; consulta ao histórico integral e reutilização completa permanecem pendentes |
| RF018 | O sistema deve notificar o responsável do ciclo a cada alerta, com o e-mail como canal inicial. | Fluxo básico; Kick-off com a Cerradinho (16/10/2026) | Alta | Planejado | Sem CT no V2; protótipo físico pendente |
| RF019 | O sistema deve medir o nível de bateria e enviá-lo em cada mensagem. | TAPI MVP 6 | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT12, CT13, CT23); diagnóstico elétrico da bateria depende do protótipo físico; CT51 e CT60 verificam diagnóstico e histerese com potenciômetro na bancada física. O [ensaio online](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131PrototipoDashboardBateria.png) registrou 32% no LCD e no dashboard. A medição calibrada da bateria real aguarda CT90 e CT91. |
| RF020 | O sistema deve cadastrar os dispositivos na plataforma, cada um com identificador e credencial próprios. | TAPI MVP 3 | Média | Planejado | Sem CT no V2; protótipo físico pendente |
| RF021 | O sistema deve atribuir a cada usuário um `usuario_id` único e permanente, gerado pela plataforma, vinculado à sua credencial individual e ao seu perfil de acesso, e autenticar esse usuário para acessar o painel. | TAPI MVP 6 | Média | Planejado | Implementado em parte no painel (#273): conta individual com identificador gerado pelo Supabase Auth, senha e papel. [CT105](#ct105) aprovado para a recusa sem credencial; CT-F21 completo não executado, e RN17 e RNF06.7 pendentes. Botões locais não autenticam o usuário |
| RF022 | O sistema deve exibir gráficos e mapa com equipamentos por faixa de dias fora, alertas por tipo e última posição de cada equipamento. | TAPI MVP 6 | Média | Planejado | CT-F22 planejado; gráficos e mapa dependem do painel e de RN15, não são provados pelos CTs do LCD |
| RF023 | O sistema deve atribuir cada alerta ao responsável pelo ciclo e permitir que esse responsável, após autenticação, registre a ciência e o tratamento com decisão, data e justificativa. | Fluxo básico | Média | Planejado | CT-F23 planejado; plataforma, trilha de auditoria, RN15/RN18 e RNF06.2/RNF06.7 ainda não verificados |
| RF024 | O sistema deve oferecer uma API autenticada e documentada para consulta dos dados por ferramentas de BI. | TAPI MVP 6 | Média | Planejado | CT-F24 planejado; contrato JSON, interoperabilidade (RNF03) e autenticação/autorização (RNF06) não verificados |
| RF025 | O sistema deve emitir um alerta quando um dispositivo passa do período esperado sem se comunicar. | Kick-off com a Cerradinho (16/10/2026) | Média | Planejado | Sem CT no V2; protótipo físico pendente |
| RF026 | O sistema deve emitir um alerta quando os dias fora atingem a data limite legal do ciclo. | Kick-off com a Cerradinho (16/10/2026) | Média | Planejado | Sem CT no V2; protótipo físico pendente |
| RF027 | O sistema deve emitir um alerta quando o nível de bateria fica abaixo do limite mínimo. | TAPI MVP 6 | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT12, CT13); Cobertura física parcial: CT60 verifica histerese com potenciômetro, sem bateria real |
| RF028 | O sistema deve avisar antecipadamente ao vencimento do prazo de retorno, com antecedência configurada pelo parceiro. | Necessidade das personas; VPC | Média | Planejado | Sem CT no V2; protótipo físico pendente |
| RF029 | O sistema deve marcar retorno físico recebido e pendência de baixa fiscal como estados distintos, sem encerrar o ciclo. | Kick-off; P2-C2 | Alta | Planejado | Sem CT no V2; protótipo físico pendente |
| RF030 | O sistema deve escalar o alerta por e-mail conforme os dias restantes para o vencimento, do requisitante ao coordenador e depois ao diretor, nos moldes do escalonamento que o parceiro já usa. | Kick-off com a Cerradinho (16/10/2026) | Média | Planejado | Sem CT no V2; protótipo físico pendente |
| RF031 | O sistema deve registrar a perda da posição GNSS uma única vez, no início da falha e com o motivo, e a recuperação uma única vez, no retorno da posição, com o tempo sem posição e a contagem de coletas sem fix; os dois eventos são não críticos e seguem a fila sem conexão (RN22). | Firmware V2 (`GNSS_SEM_FIX`, `GNSS_RECUPERADO`); TAPI MVP 2; persona P1-C4 Falha | Média | Parcialmente simulado | CT45 verificado no Wokwi para sem_fix; CT66 físico verifica sem_dados e recuperação. Sinal_fraco e perda de fix sem rede (CT67 planejado) permanecem pendentes; cobertura parcial, conforme a RTM. Sprint 4: CT93 — APROVADO, com evidência parcial, em 02 e 03/12/2026: última posição mantida com a idade após a perda do sinal; a volta do sinal só foi registrada no LCD (seção 3.4.4). |
| RF032 | O dispositivo deve sinalizar localmente a violação do lacre: mensagem "VIOLACAO registrada" no LCD e buzzer intermitente por no máximo 30 s, parando antes se o lacre fechar. Os LEDs externos de sinalização foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4; decisão registrada na [seção 3.3.6](#interface-local-lcd-e-botões)). Duração de 30 s: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 5; rubrica do protótipo físico (Artefato 5) | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT38: alarme na violação, parada ao fechar e aos 30 s, LED pulsando com o lacre violado, [vídeo do LED](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-led.mkv)); a cadência elétrica do buzzer não foi medida; Cobertura física parcial: CT50/CT69 verificaram LED e som/parada ao fechar na montagem da Sprint 2, que ainda tinha LED; CT71 (seção 3.4.3) verifica a mensagem no LCD e o buzzer sem LED; duração e frequência do buzzer não medidas. Sprint 4: CT81 — APROVADO em 03/12/2026: retirar o fio do anel gerou `VIOLACAO_LACRE` e recolocar gerou `LACRE_FECHADO`; CT89 — APROVADO em 03/12/2026: abertura do anel com ciclo ativo, com alerta no dashboard (seção 3.4.4). |
| RF033 | O dispositivo deve registrar a NF da remessa informada pela plataforma (simulada pelo comando `REMESSA` na Serial), com até 15 caracteres entre letras, dígitos, hífen, ponto e barra, somente com ciclo ativo, exibi-la no LCD e recusar entrada inválida ou sem ciclo, preservando a NF anterior. | Firmware V2; TAPI MVP 3; persona P1-C1 | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT39); a plataforma ainda não envia a NF; Cobertura física parcial: CT59 verifica recusa de caractere inválido e registro pela Serial; demais limites e integração à plataforma pendentes |
| RF034 | O dispositivo deve permitir consultar no LCD, por dois botões de navegação circular, a NF da remessa, o prazo (dias restantes, vence hoje, atraso ou sem ciclo ativo), a última posição, a bateria e o estado do lacre, e apagar o LCD e a luz de fundo após 15 s sem interação, com o primeiro toque só acendendo a tela. Uma variação de 3 pontos na bateria simulada também acende o LCD na tela de bateria. Tempo de 15 s: `PENDENTE DE VALIDAÇÃO` | Firmware V2; TAPI MVP 6; persona P1-C2 | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT36, CT37, CT40); a economia de energia do apagamento não foi medida; Verificado no protótipo físico (CT46); CT54 verifica ON/OFF, CT55 apagamento/despertar e CT52 apresentação da posição; sem ensaio com usuários. Sprint 4: CT97 — APROVADO, com ressalva na tela de prazo, em 03/12/2026: telas do LCD iguais ao dashboard (seção 3.4.4). |
| RF035 | O dispositivo deve mostrar no LCD a contagem "segure mais N s" ao segurar os botões de autorizar, iniciar e encerrar o ciclo, cancelar a ação se o botão for solto antes de 3 s e exibir por 2 s uma mensagem para lacre reaplicado, lacre fechado após violação, sem sinal e sinal recuperado. | Firmware V2; persona P1-C3 | Média | Simulado no Wokwi | Verificado no simulador Wokwi V2 (CT41, CT42); a mensagem "enviados" é reenvio simulado, sem confirmação de servidor; Cobertura física parcial: CT47/CT48/CT49/CT50/CT53/CT56–CT58/CT69 verificam gestos e mensagens locais; não comprovam todos os tempos e cenários do RF |
| RF036 | O painel deve decidir a etapa do ativo (na usina, a caminho, na oficina e de volta) pela posição do `status` comparada às cercas virtuais (polígono ou círculo), aplicando a margem e a confirmação da RN23, e registrar o aviso correspondente na central de avisos. Uma posição sem fix atual (mais de 2 min) não conta como leitura, e registrar à mão a saída de um ativo que o GNSS ainda mostra dentro da usina pede confirmação. No modo dados reais, o painel também envia à placa as cercas e o estado da viagem (comando `cercas`), para ela ajustar o intervalo de envio (RN26). | Geolocalização: kick-off com a Cerradinho (16/10/2026). Cerca, limiares e automação: decisão de produto, hipótese pendente de validação | Média | Planejado (implementado no painel, em fase de testes) | CT100 aprovado em simulação no painel (seção 3.4.4); sem CT físico até agora. O repositório tem testes automatizados do painel (`geofence.node.test.mjs`, `geoAutomation.node.test.mjs`), cujo resultado não consta nesta tabela. Sem ensaio de campo formal |
| RF037 | O painel deve enviar o comando `alarme` em `guaratracking/<device_id>/cmd` ao dispositivo do próprio ativo quando a cerca indicar situação de alerta, e o dispositivo deve acionar o buzzer por 1 a 30 s, sem apitar indefinidamente. O envio automático respeita, para cada dispositivo, intervalo mínimo de 2 min entre alarmes, contado só depois que o dispositivo confirma o comando; se não houver confirmação, o painel tenta de novo. Também respeita carência de 60 s depois de abrir o painel, pode ser desligado por configuração (`VITE_ALARME_AUTOMATICO=0`, que só registra no histórico) e o modo observador nunca publica. Com vários painéis abertos, o comando leva uma `chave` (ativo e motivo), e o dispositivo descarta a mesma chave por 2 min sem reiniciar o buzzer; isso exige o firmware atualizado em todos os dispositivos. | Decisão de produto, hipótese pendente de validação; firmware (`ManualAlarmMaxSeconds`, `AlarmDedupMs`); painel (`alarmGap.ts`) | Média | Planejado (implementado, em fase de testes) | CT101 aprovado em simulação no painel (seção 3.4.4); sem CT físico até agora; `alarmGap.node.test.mjs` e `deviceCommand.node.test.mjs` cobrem o intervalo e o formato do comando no painel. Sem ensaio de campo formal; na observação em campo de 07/12/2026 o buzzer não foi observado (seção 3.4.5) |

Itens técnicos da avaliação: coleta de dados via sensor (RF005, RF006, RF019) · definição de devices na plataforma (RF003, RF020) · chave de identificação de usuário e acesso ao dashboard (RF021) · conexão Wi‑Fi (RF008) · formatação de dados para MQTT (RF009) · representação gráfica dos dados coletados (RF015, RF022).

### 3.3.2. Regras de Negócio (sprint 1, refinar até sprint 5)

As regras abaixo restringem o comportamento descrito nos RFs da seção 3.3.1 e vêm das mesmas fontes: TAPI e kick-off com a Cerradinho (16/10/2026), além do regulamento do ICMS de Goiás no caso do prazo legal. Valores marcados como `PENDENTE DE VALIDAÇÃO` são propostas preliminares que dependem de confirmação do parceiro; quando usados em casos de teste da seção 3.4.1, não representam aprovação do parceiro. Os casos de teste da 3.4.1 indicam qual RN verificam.

| ID   | Descrição | Origem | RF associado |
|------|-----------|--------|--------------|
| RN01 | Um dispositivo só pode estar vinculado a um ciclo ativo por vez, e um equipamento só pode ter um ciclo ativo por vez. | Fluxo básico | RF003, RF004 |
| RN02 | Um ciclo só pode ser aberto com NF de remessa (número e data de emissão), fornecedor, responsável e prazo previsto de retorno preenchidos. | TAPI MVP 3 | RF002, RF033 |
| RN03 | O limiar de permanência é de 150 dias por padrão e pode ser alterado em cada ciclo para qualquer número inteiro de dias maior que zero. | TAPI MVP 4; Kick-off com a Cerradinho (16/10/2026) | RF014 |
| RN04 | Atraso e permanência são alertas distintos, podem estar ativos ao mesmo tempo e cada um é emitido uma única vez por ciclo. | TAPI MVP 3 e 4 | RF013, RF014 |
| RN05 | A abertura do lacre sem autorização vigente é violação crítica e é enviada na hora, fora da rotina de status periódico. | TAPI MVP 5 | RF006, RF032 |
| RN06 | A autorização de retirada vale por 3 dias a partir do registro; a abertura do lacre depois desse prazo é tratada como violação. Prazo de 3 dias: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 5 | RF007 |
| RN07 | O status periódico é enviado a cada 7 dias por padrão, com frequência configurável até diária. | TAPI MVP 4 | RF011 |
| RN08 | Uma posição GNSS é válida quando o receptor tem fix, a posição traz data e hora do próprio GNSS e o HDOP é de no máximo 2,0. A última localização válida só é atualizada com uma posição válida; sem ela, a anterior é mantida. Última comunicação e última localização válida são registradas em campos distintos. HDOP máximo de 2,0: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 6 | RF005, RF015, RF031 |
| RN09 | Sem conexão, o dispositivo guarda até 8 eventos; com a fila cheia, descarta o evento não crítico mais antigo e preserva individualmente as violações enquanto houver espaço; excedentes críticos são **agregados por quantidade e primeira/última ocorrência**, sem manter todos os payloads individuais. Cada evento individual mantém a hora em que ocorreu, e a plataforma registra a hora de recebimento à parte. Capacidade de 8 eventos: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 5 | RF010, RF031 |
| RN10 | O alerta de bateria baixa é emitido uma vez quando o nível fica abaixo de 20% e só volta a ser emitido depois que o nível passa de 25%. Leitura zero é falha do sensor, não bateria vazia. Limites de 20% e 25%: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 6 | RF019, RF027 |
| RN11 | O encerramento do ciclo é recusado enquanto o lacre estiver aberto ou a NF de retorno não estiver lançada, e o histórico do ciclo encerrado nunca é apagado. A exceção é a RN25. | Fluxo básico | RF016, RF017 |
| RN12 | Uma prorrogação (retorno e nova remessa simbólicos) abre um novo ciclo do mesmo equipamento e do mesmo dispositivo, e os dias fora passam a contar da emissão da nova NF de remessa. | Kick-off com a Cerradinho (16/10/2026) | RF012, RF017 |
| RN13 | Os limites fiscais variam com UF, tipo de operação, legislação vigente e eventuais prorrogações; a plataforma só aplicará regra parametrizada e validada pelo Fiscal. No kick-off, o parceiro confirmou 270 dias para remessa dentro de GO e 360 dias para fora de GO como prazos do caso apresentado; eles **não são prazos universais**, e a parametrização final fica sob validação do Fiscal | RCTE/GO (Decreto nº 4.852/1997), art. 79, I, "s", 1 (270 dias, saída interna) e Anexo IX, art. 6º, IV (360 dias, saída interestadual), na redação do Decreto nº 7.815/2013; Kick-off com a Cerradinho (16/10/2026) | RF012, RF026 |
| RN14 | Um dispositivo é considerado sem comunicação quando passa de dois intervalos de status periódico sem enviar nenhuma mensagem (14 dias com o padrão de 7 dias); o alerta é emitido uma vez e só volta a ser emitido depois de uma nova comunicação. Dois intervalos: `PENDENTE DE VALIDAÇÃO` | Kick-off com a Cerradinho (16/10/2026) | RF025 |
| RN15 | O painel e a API só respondem a usuário autenticado; sem credencial válida, o acesso é negado e nenhum dado é exibido. | TAPI MVP 6 | RF015, RF021, RF022, RF023, RF024 |
| RN16 | Mensagem de dispositivo não cadastrado ou com credencial inválida é rejeitada e não altera nenhum ciclo. | TAPI MVP 3 | RF020 |
| RN17 | Cada usuário possui um `usuario_id` único, gerado pela plataforma e não reutilizado nem alterado após o cadastro. A credencial e o perfil de acesso são vinculados a esse identificador; o `usuario_id` identifica o usuário nos registros de auditoria sem expor sua credencial. | RF021; especificação preliminar do projeto | RF021, RF023 |
| RN18 | Cada alerta é atribuído ao responsável do ciclo. Esse responsável deve registrar, após autenticação, a ciência e uma decisão de tratamento com justificativa em até 1 dia útil após a emissão. O prazo de 1 dia útil é `PENDENTE DE VALIDAÇÃO` com a Cerradinho. O registro inclui o `usuario_id` do responsável e data/hora, é preservado no histórico e não substitui registros anteriores; alertas sem tratamento dentro do prazo permanecem pendentes e são destacados no painel. | RF018, RF023; Fluxo básico. Prazo de 1 dia útil: `PENDENTE DE VALIDAÇÃO` com a Cerradinho | RF018, RF021, RF023 |
| RN19 | O alerta preventivo é diferente do atraso e requer antecedência configurada por ciclo; sem parâmetro aprovado, não emitir nem apresentar como implementado. | VPC; hipótese UX | RF013, RF028 |
| RN20 | Retorno físico registrado não significa baixa fiscal. O ciclo continua pendente até registro válido da NF de retorno e conferência do lacre. | Fluxo Fiscal; P2-C2 | RF016, RF029 |
| RN21 | O dispositivo liga sem ciclo ativo (`ciclo_ativo=false`, `dias_fora=0`) e só abre o ciclo quando o responsável mantém o botão de ciclo pressionado por 3 s (vínculo); sem ciclo ativo, os dias fora não são contados. Gesto de 3 s: `PENDENTE DE VALIDAÇÃO` | TAPI MVP 3; firmware V2 | RF002, RF003 |
| RN22 | A perda da posição GNSS gera um único `GNSS_SEM_FIX` na primeira coleta sem posição válida, com o motivo (`sem_fix`, `sem_dados` ou `sinal_fraco`), sem repetir nas coletas seguintes; o retorno gera um único `GNSS_RECUPERADO`. Os dois são não críticos e entram na fila da RN09. Critérios dos motivos (5 s sem dados NMEA; até 3 satélites visíveis é sinal fraco): `PENDENTE DE VALIDAÇÃO` | TAPI MVP 2; firmware V2 (`src/firmware/include/gnss_rules.h`) | RF031, RF005, RF010 |
| RN23 | A cerca virtual só muda a etapa do ativo quando a posição fica além de 20 m da borda (folga do GNSS) e se repete em leituras seguidas do mesmo lado: 3 por padrão e 2 no modo dados reais, em que a posição chega a cada 15 a 60 s; o valor pode ser ajustado no painel, de 1 a 3. Posição ausente ou sem fix não muda a etapa, e uma posição com mais de 2 min (a placa repete a última posição válida quando perde o fix) não conta como leitura nova. No modo economia, as leituras chegam no intervalo da RN26: com 5 min perto da cerca, duas leituras levam cerca de 10 min; com 24 h, a etapa levaria dias para mudar. Valores padrão do painel, `PENDENTE DE VALIDAÇÃO` em campo. | Decisão de produto, hipótese pendente de validação; painel (`geofence.ts`) | RF036, RF037, RF005 |
| RN24 | Na oficina, o lacre só pode ficar aberto sem alerta se o ativo tiver NF de remessa. Sem NF de remessa, a oficina não conta como área autorizada: abrir o lacre lá gera aviso de alta prioridade (PCM, Logística e Fiscal) e o comando `alarme` para o dispositivo do próprio ativo. A usina e as áreas autorizadas continuam liberadas com ou sem NF. | Decisão de produto (07/12/2026), hipótese pendente de validação; painel (`geoAutomation.ts`) | RF037, RF006 |
| RN25 | O painel pode encerrar à força o ciclo de um ativo (por exemplo, placa perdida ou NF de retorno que nunca chegará), com motivo e confirmação. O comando é `ciclo_encerrar` com `valor` `forcado`: a placa fecha o ciclo mesmo com lacre aberto ou sem NF de retorno, registra `CICLO_ENCERRADO` com `forcado` verdadeiro e preserva o histórico. No modo dados reais, o painel envia o comando e espera a resposta da placa por até 12 s antes de encerrar o ativo. Se a placa não responder (desligada, sem rede ou resposta perdida) ou recusar, o painel pergunta se o PCM quer encerrar só no painel; sem essa segunda confirmação, o ativo segue aberto. Nos dois casos de encerramento, o motivo vai para o histórico e o ativo aparece como encerrado com um selo de pendência, que só sai quando um `status` do broker mostrar o ciclo inativo na placa. É a única exceção à RN11. | Decisão de produto (Sprint 5, #243), hipótese pendente de validação; painel (`forcedClose.ts`, `deviceCommand.ts`) e firmware (`main.cpp`) | RF016, RN11 |
| RN26 | No modo economia, o intervalo de envio depende da viagem e da distância às cercas. Sem viagem em andamento, sem cercas gravadas ou longe delas: 24 h (padrão). Em viagem e a até 1.000 m além do raio de uma cerca (usina ou oficina): 5 min. Ao sair dessa zona: 1 h, por até 6 h, e depois volta a 24 h. Se a placa estava perto e perde o fix, passa a 1 h em vez de 24 h. Se for religada com a viagem em andamento, ela parte como perto: a viagem fica gravada na NVS e só termina quando chega `viagem` falsa. O painel liga a viagem na etapa de ida ou de retorno e a desliga na chegada à oficina, na chegada à usina ou no encerramento. Na demonstração, a placa é reiniciada no carregamento para ler o aviso na hora. No ensaio do modo economia (`economia-3botoes-cerca`), os tempos são 10 min, 30 s e 2 min por 10 min. | Decisão de produto (16/12/2026, #269), hipótese pendente de validação; consumo não medido; firmware (`power_rules.h`) e painel (`nearCommand.ts`) | RF036, RF011, RF019 |

**Compatibilidade entre as regras de negócio e o protótipo atual.** A tabela abaixo mostra como o firmware da seção 3.4.1 trata as regras que ele já cobre; as diferenças indicadas não representam requisitos já atendidos.

| Regra | Situação no protótipo atual |
|---|---|
| RN05 — envio da violação fora da rotina periódica | O protótipo registra a violação independente do GNSS. A entrega ao broker e o alerta no dashboard foram observados com rede no [CT89](#artefato-12-ct89). A fila sem conexão foi observada no CT94 e no CT95. O reenvio na ordem foi observado no broker no CT94, com queda do Wi-Fi, e verificado em computador no CT102; o ensaio físico fica como trabalho futuro. O parceiro considerou de 10 a 30 minutos aceitáveis como referência em reunião de abertura. |
| RN08 — data/hora GNSS e HDOP máximo de 2,0 | O firmware atual verifica validade, idade e satélites, mas não aplica esse limite de HDOP nem persiste data/hora absoluta. Registrar adequação futura do driver LC76G-PA [24]; limite de HDOP ainda pendente. O protótipo atual usa o ATGM336H-5N, e a equivalência entre os dois módulos não foi verificada. O firmware V2 passou a registrar a perda e o retorno da posição (RN22), mas isso não substitui o critério de HDOP. |
| RN09 — fila de 8 com prioridade para críticos | Implementada na fila de eventos sem rede (8 eventos, descarte do não crítico mais antigo, reenvio na ordem com `dia_ocorrencia`). Com a fila só de violações, a 9ª violação em diante entra num único registro de resumo (`VIOLACAO_LACRE_RESUMO`, com quantidade e primeira/última ocorrência), persistido na NVS e enviado depois das 8 no reenvio; o resumo preserva somente contagem e extremos temporais, **não cada violação individual**. Só eventos não críticos que não cabem são contados em `perdidos`. A política de agregação deve ser confirmada com o parceiro. O registro local de 16 entradas na NVS (CT21) continua separado. |
| RN10 — leitura zero considerada falha | Implementada: ADC = 0 gera `SENSOR_BATERIA_FALHA` e nenhum `BATERIA_BAIXA` (CT13). No dispositivo físico, o diagnóstico elétrico do divisor ainda depende do CT30 previsto no [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md). |
| RN06 — autorização de retirada por 3 dias | Implementada no `demo` com janela de 3 dias simulados (1 s = 1 dia): a abertura 4,5 s depois da autorização gerou violação (CT07). O prazo de 3 dias é valor de teste, sem confirmação do parceiro; a autorização ainda é um botão de bancada, sem canal da plataforma. |
| RN11 — encerramento exige lacre fechado e NF de retorno | As duas recusas foram verificadas no CT16. No simulador, `NF` no Serial representa o lançamento da NF de retorno e segurar `BTN_CICLO` por 2 s (V1) ou 3 s (V2) solicita o encerramento. No reteste de 23/10/2026, o CT14 confirmou JSON com ciclo inativo e dias zero, reutilização e contador acumulado. A persistência do histórico após corte de energia não foi verificada. |
| RN14 — dispositivo sem comunicação | Não implementada no firmware: não há controle de silêncio do dispositivo nem CT. Depende da plataforma, que recebe as mensagens. |
| RN21 — boot sem ciclo e vínculo por 3 s | Implementada no firmware V2. O `STATUS` de boot informa `ciclo_ativo=false`, e o ciclo 1 só começa com CICLO segurado por 3 s. CT44 aprovado no simulador na rodada de 02 e 03/11/2026; a rodada V2 de 30/10/2026 foi anterior a esse comportamento. |
| RN22 — eventos de falha do GNSS | Implementada no firmware V2 (`GNSS_SEM_FIX` e `GNSS_RECUPERADO`, não críticos). CT45 aprovado no simulador para o motivo `sem_fix` (rodada de 02 e 03/11/2026). No simulador, o chip GPS só alterna entre fix e sem fix, então os motivos `sem_dados` e `sinal_fraco` só podem ser verificados no protótipo físico. |
| RN15 — acesso só com usuário autenticado | Implementada no painel e no banco (#273), verificada no [CT105](#ct105). A API para BI (RF024) ainda não existe. |
| RN25 — encerramento forçado | Implementada no painel e no firmware (`ciclo_encerrar` com `forcado`). Há teste automatizado do painel e do firmware no computador (CT104); sem ensaio com a placa. |
| RN26 — intervalo por proximidade | Implementada no firmware e no painel (#269) e coberta em host pelo CT104. Sem ensaio com a placa registrado e sem medição de consumo. |

### 3.3.3. Requisitos Não Funcionais — ISO/IEC 25010:2011 (sprints 2 a 5)

Um requisito não funcional (RNF) descreve a qualidade com que o sistema cumpre suas funções, e não uma função em si. Aqui, "o sistema" é o conjunto formado pelo dispositivo, pela comunicação e pelo painel. Os RNFs partem das condições reais do projeto: o ciclo semanal de remessa para conserto, a operação sem cobertura nos trajetos e nas oficinas, o alerta de abertura do lacre, a proteção dos dados pela LGPD [40] e a bateria que precisa durar todo o período fora. As oito categorias seguem expressamente o modelo de qualidade de produto da **ISO/IEC 25010:2011** [54], que contém oito características. A edição ISO/IEC 25010:2023 [61] tem nove características e terminologia revista, não adotadas nesta classificação. Cada categoria tem um RNF (RNF01 a RNF08), que se desdobra em RNFs específicos de ID RNF0X.Y, e todo RNF específico traz um critério de aceitação com meta mensurável e um método de verificação.

As ligações de cada RNF com o TAPI [6], o kick-off com a Cerradinho de 16/10/2026 [33] e as personas da seção 3.2.1 são interpretação do grupo e dependem de validação. Geraldo (P1), Clarice (P2) e Izidio (P3) são perfis construídos pelo grupo, não depoimentos individuais. Nas metas, quatro marcações indicam o grau de certeza do número:

- **meta da equipe:** número definido pelo grupo, ainda sem aprovação do parceiro;
- **a medir:** valor a confirmar no primeiro ensaio;
- **limite a validar:** sem número; depende de decisão do parceiro, do Fiscal, de Jurídico ou de TI;
- **referência do parceiro:** valor dito no kick-off [33]; não é medição nem SLA acordado.

Neste texto, "violação" é a abertura do lacre sem autorização vigente (RN05); "TAG" é o nome que o parceiro usa para o dispositivo vinculado ao equipamento (RF003); "fix" é a posição válida fornecida pelo receptor GNSS.

Nas verificações e nas situações, os casos de teste seguem o vocabulário das seções 3.3.4 e 3.4: **planejado** (caso definido, ainda não executado), **CT a definir** (ainda sem caso), **pendente** (parte ainda não comprovada de um CT já executado, como no CT43) e **bloqueado** (CT que depende de algo externo, como o CT09, que espera a confirmação do servidor). **Depende de plataforma** indica o que só se verifica quando painel, API ou transporte existirem, e **provisório** indica o que se aceita hoje enquanto o limite não vem.

#### Categorias e demandas de negócio

Cada linha relaciona uma categoria da ISO/IEC 25010 [54] às demandas do negócio e à rastreabilidade dos RNFs; as fichas abaixo não repetem as demandas.

| Categoria / ID | Demanda do negócio e fonte | Justificativa e rastreabilidade | Lacunas e validações |
|---|---|---|---|
| **Adequação funcional — RNF01** | O TAPI [6] (MVP 2–6) prevê localização válida, vínculo TAG–ciclo–NF, histórico e alertas de prazo e lacre; o kick-off [33] destacou equipamentos esquecidos e retorno físico sem baixa fiscal. | A completude das funções permite a P1 Geraldo acompanhar pendências, a P2 Clarice reconciliar retornos e a P3 Izidio consolidar o histórico. Relação: RF002, RF005, RF006, RF014, RF016, RF017 e RF029. | A cobertura funcional depende de verificação dos fluxos e das regras de encerramento; funcionalidades planejadas não são consideradas implementadas. |
| **Eficiência de desempenho — RNF02** | O TAPI [6] (MVP 4 e 7) prevê status semanal configurável e ensaio de consumo. No kick-off [33], o parceiro indicou **autonomia de até 1 ano** como referência para cobrir cerca de **99% dos períodos fora**, sem fixar meta formal. Para violação do lacre, pediu aviso o mais imediato possível e considerou **10 a 30 minutos aceitáveis** como referência, sem esperar o ciclo semanal [33]. | P1 Geraldo precisa de informação útil antes que a bateria se esgote e de alerta de lacre em tempo oportuno. Tempo de resposta (detecção local versus entrega ao servidor), uso de GNSS, transmissão e repouso determinam latência e consumo. Relação: RF005, RF006, RF008, RF011, RF019, RF027, RN05, RN07 e RN08. | Autonomia mínima, condições de ensaio e limite de latência ponta a ponta **a validar**. Sem cobertura, a ocorrência é armazenada para envio posterior; a faixa de 10–30 min não é garantia offline. Consumo físico exige CT27, e latências exigem ensaio separado de detecção e entrega. |
| **Compatibilidade — RNF03** | O TAPI [6] (MVP 6) requer API para BI. No kick-off [33], foram mencionados **SAP** (remessas, NF e retorno), **Gama Soft** no fiscal e o **BI da diretoria**; o campo complementar da NF foi considerado para levar o número da TAG. | A interoperabilidade entre dados de ciclo, NF e TAG deve permitir a P2 Clarice conferir pendências e a P3 Izidio consumir indicadores sem recadastro. Relação: RF002, RF005, RF017, RF024 e RF029; RN08, RN15 e RN20. | Os limites de publicação e resposta, o formato JSON e os campos mínimos são propostas a homologar; endpoints, versionamento, autorização detalhada e contrato completo da API ainda não foram definidos. Não há integração produtiva comprovada com SAP, Gama Soft ou BI corporativo. |
| **Usabilidade — RNF04** | O TAPI [6] exige consulta de status, localização e alertas; o kick-off [33] descreveu o acompanhamento manual. Os cenários das personas distinguem tarefas de PCM, Fiscal e Logística. | P1 Geraldo precisa priorizar pendências; P2 Clarice, diferenciar retorno físico de baixa fiscal; P3 Izidio, consultar histórico. A interface deve reduzir ambiguidades e erros de interpretação. Relação: RF015, RF017, RF022, RF023 e RF029; RN08 e RN20. | Tempo de execução, acessibilidade e compreensão das tarefas não foram testados com usuários reais; os limiares propostos para usabilidade ainda dependem de validação com o parceiro. |
| **Confiabilidade — RNF05** | O TAPI [6] (MVP 5) prevê armazenar eventos durante períodos sem rede e reenviá-los após a reconexão; o kick-off [33] indicou que os caminhões não têm internet garantida nos trajetos. | A disponibilidade dos registros, a tolerância a falhas de comunicação e a recuperação após desconexão permitem a P1 Geraldo acompanhar ocorrências e a P3 Izidio consultar um histórico íntegro. Relação: RF005, RF006, RF010, RF025 e RN08–RN09. | Capacidade e saturação da fila, perdas, confirmação de entrega e duração offline ainda exigem validação. CT18 e CT22 registram limitações (seção 3.3.4); não há demonstração de entrega fim a fim. |
| **Segurança — RNF06** | O TAPI [6] (MVP 5–6) prevê aviso de lacre e acesso controlado. O kick-off [33] distinguiu abertura autorizada de violação. Identificadores, localização e registros fiscais exigem avaliação segundo a LGPD [40] e orientações da ANPD [41]. | A integridade dos eventos e a confidencialidade dos dados permitem a P1 Geraldo investigar violações, a P2 Clarice confiar nos vínculos e a P3 Izidio consumir dados pertinentes. Relação: RF006, RF007, RF020, RF021, RF023, RF024, RN05 e RN15–RN18. | Lacre físico e cibersegurança são controles distintos. Perfis, retenção, base legal, criptografia e resposta a incidentes ainda exigem definição com TI/Jurídico; os controles de produção não estão comprovados. |
| **Manutenibilidade — RNF07** | O uso repetido do dispositivo, previsto no TAPI [6], exige diagnosticar e corrigir firmware e software ao longo dos ciclos. O [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md) define o **RNF-SUP01**, com ensaios reproduzíveis por versão, configuração e estímulos; a reutilização física prevista no TAPI [6] é contexto operacional. | **Analisabilidade, modificabilidade e testabilidade** (ISO/IEC 25010:2011 [54]) permitem localizar defeitos, alterar regras e repetir testes sem comprometer histórico e vínculos de P1 Geraldo e P3 Izidio. Relação: RF017, RF025, RN01 e RN11. | Diagnósticos, testes de regressão, separação de componentes e critérios de manutenção técnica permanecem em definição. Manutenção externa do ativo não equivale à manutenibilidade do software. |
| **Portabilidade — RNF08** | O TAPI [6] exige comparar alternativas de comunicação; a seção 1.2 usa **Wi-Fi somente no protótipo**, não como premissa nas oficinas. O [planejamento técnico](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md) compara os módulos **Quectel LC76G-PA** e **u-blox MAX-M10S** [23, 24] e define o **RNF-SUP02** para verificar a correspondência entre o simulador e o LC76G-PA físico. | **Adaptabilidade e substituibilidade** (ISO/IEC 25010:2011 [54]) fundamentam trocar o canal de comunicação por alternativa de produção e substituir o módulo GNSS preservando a lógica de aquisição, transmissão e ciclo. É proposta arquitetural para manter a solução adaptável às condições de P1 Geraldo, não mera movimentação física do equipamento. Relação: RF005, RF008, RF009, RF010, RF011 e RN08. | O canal de produção e a equivalência de interfaces GNSS não foram validados. A solução de produção não pressupõe Wi-Fi nos fornecedores, localização precisa em interiores ou rastreamento contínuo em tempo real. |

#### Requisitos não funcionais e critérios de aceitação (RNF01 a RNF08)

A prioridade segue o método MoSCoW em português: **Deve ter** é indispensável ao uso; **Deveria ter** é importante, mas permite operação com limitações; **Poderia ter** é uma melhoria opcional, incorporada se houver capacidade; **Não terá nesta entrega** fica fora do escopo da entrega atual. RNF07.3 usa Poderia ter; nenhuma linha usa Não terá nesta entrega. A prioridade da categoria é a mais alta de seus requisitos específicos.

A tabela resume as oito categorias; as fichas detalham critérios, verificação, prioridade, RFs, RNs e fontes. As demandas e suas relações com as personas estão na tabela de categorias; a seção 3.3.4 relaciona RFs e RNs aos testes. Os critérios do [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md) são incorporados às fichas: RNF07 corresponde a RNF-SUP01 e RNF08.2 a RNF-SUP02. A troca de transporte é adicional a RNF-SUP02. RNF-REST02 corresponde a RNF08.4, RNF08.5 e RNF08.6, que tratam da adaptabilidade ao ambiente físico de operação, sem criar uma nona categoria.

| ID | Categoria (subcaracterística) | Requisito | Prioridade (MoSCoW) | Justificativa da prioridade | Fonte |
|---|---|---|---|---|---|
| RNF01 | Adequação funcional (completude e corretude funcional) | O sistema deve cobrir o ciclo completo de manutenção e registrar a localização e o estado do lacre de modo que correspondam à situação real. | Deve ter | É o núcleo do rastreamento: sem posição e lacre corretos, os demais alertas perdem o sentido. | TAPI [6] (MVP 2 e 5); kick-off [33] |
| RNF02 | Eficiência de desempenho (comportamento no tempo e utilização de recursos) | O sistema deve entregar ao painel o alerta de violação do lacre sem esperar o ciclo semanal e manter o dispositivo em operação durante o período fora com a bateria. | Deve ter | Um aviso tardio ou uma bateria esgotada deixa o equipamento sem acompanhamento durante o período fora. | TAPI [6] (MVP 4 e 7); kick-off [33] |
| RNF03 | Compatibilidade (interoperabilidade) | O sistema deve entregar os dados do ciclo em formato estruturado, por API autenticada, para uso pelos sistemas do parceiro sem recadastro. | Deveria ter | O TAPI [6] pede a API para BI, mas a integração produtiva com os sistemas corporativos está fora do escopo. | TAPI [6] (MVP 6); kick-off [33] |
| RNF04 | Usabilidade (operabilidade) | O sistema deve permitir que um operador sem treino entenda o estado do equipamento no dispositivo e no painel. | Deve ter | Apresentar como atual uma posição que não é atual induz decisão errada; as demais consultas melhoram a leitura, mas as funções operam sem elas. | Personas (seção 3.2.1); kick-off [33] |
| RNF05 | Confiabilidade (tolerância a falhas e recuperabilidade) | O sistema deve continuar operando sem cobertura, guardar as leituras e os eventos e enviá-los depois, na ordem em que ocorreram. | Deve ter | Sem essa tolerância, eventos de lacre se perdem e o alerta não chega. | TAPI [6] (MVP 5); kick-off [33] |
| RNF06 | Segurança (confidencialidade e responsabilização) | O sistema deve liberar o acesso ao painel e à API apenas por perfil, registrar quem trata cada alerta, rejeitar autorizações e dispositivos inválidos e proteger os dados conforme a LGPD. | Deve ter | A LGPD [40] obriga a proteger localização, NF e identificadores, e uma autorização forjada passaria por abertura legítima. | LGPD [40]; ANPD [41]; TAPI [6] (MVP 5 e 6); kick-off [33] |
| RNF07 | Manutenibilidade (analisabilidade, modificabilidade e testabilidade) | O sistema deve permitir diagnóstico reproduzível, com a versão do firmware e a configuração de cada ensaio registradas. | Deveria ter | Sustenta a evolução do firmware entre as sprints sem alterar o ciclo em campo. | TAPI [6]; ISO/IEC 25010 [54]; RNF-SUP01 do planejamento de energia e GNSS |
| RNF08 | Portabilidade (adaptabilidade e substituibilidade) | O sistema deve permitir trocar o canal de comunicação e o módulo GNSS sem reescrever a lógica do ciclo. | Deve ter | A troca de canal e de módulo é importante, mas o ciclo opera sem ela; a fixação, o contato do lacre e a antena (RNF08.4 a RNF08.6) são indispensáveis ao uso físico. | TAPI [6]; módulos LC76G-PA e MAX-M10S [23, 24]; ISO/IEC 25010 [54] |

#### Quadro de aceitação das oito características

O quadro resume critérios, testes e estado de cada característica. A aceitação exige evidência de execução e, onde indicado, validação do parceiro; metas não homologadas não são SLAs pactuados.

| Característica e pergunta norteadora | Critério mensurável de referência | Teste verificável | Estado na Sprint 2 |
|---|---|---|---|
| **RNF01 — Adequação funcional** — A localização e o estado do lacre registrados correspondem à realidade? | **RNF01.1:** 100% das posições aceitas cumprem RN08; **RNF01.2:** 0 estados incorretos em 20 transições controladas. | CT19/CT20, CT52/CT66 (posição); CT18/CT61/CT65 (lacre); conjunto ponta a ponta RNF01.3 ainda requerido. | **Parcial:** há evidências locais, sem precisão GNSS medida nem ciclo completo na plataforma. |
| **RNF02 — Eficiência de desempenho** — O alerta chega a tempo e a bateria dura o período fora? | **RNF02.1:** p95 ≤30 min em 30 violações **com rede** (meta provisória); **RNF02.2:** autonomia calculada ≥365 dias. | CT32 (carimbo de ocorrência × recebimento real) e CT27 (corrente do conjunto e cálculo). | **Não medido:** testes de latência fim a fim e consumo ainda planejados. Com o broker, o CT71 mostra a violação chegando em `evento` e o CT73 mede a queda de energia virando `offline` em cerca de 34 s; nenhum dos dois é latência p95 do alerta. |
| **RNF03 — Compatibilidade** — Os dados servem aos sistemas que o parceiro já usa? | **RNF03.1:** 12/12 ciclos fictícios conformes ao contrato JSON/UTF-8/ISO 8601, sem divergência de vínculos. | CT-F24 com esquema e cliente de teste independente; CT-F02 para campo complementar de NF. | **Planejado:** API e contrato não implementados/homologados. |
| **RNF04 — Usabilidade** — Quem opera entende o estado do equipamento sem treino? | **RNF04.1:** ≥5/6 acertos por perfil (≥83,3%) nas tarefas; **RNF04.2:** 0 posições sem fix rotuladas como atuais. | CT-U01 com 9 participantes; CT43/CT52/CT66 para posicionamento/idade. | **Parcial.** O teste de guerrilha da Sprint 5 incluiu tarefas no painel e a leitura do LCD pela câmera do celular. CT-U01 e suas metas formais seguem pendentes. |
| **RNF05 — Confiabilidade** — O sistema segue funcionando sem cobertura e preserva os registros? | **RNF05.1:** 0 eventos ausentes/duplicados por transição estável; **RNF05.3:** ordem preservada e 0 violações perdidas dentro da fila de 8 eventos. | CT18/CT61/CT65, CT10/CT63/CT64, CT72/CT77 (fila enviada ao broker) e CT09 para ACK de servidor. | **Parcial:** o reenvio ao broker foi observado no MQTT Explorer (CT72, CT77), sem duplicação ou perda na amostra; CT09 bloqueado, porque QoS 0 não dá ACK ao dispositivo. |
| **RNF06 — Segurança** — Só quem deve acessa os dados, e cada ação fica registrada? | **RNF06.1:** 0 acessos sem credencial válida; **RNF06.7:** 0 acessos fora da matriz de permissões e 100% dos permitidos corretos. | CT-F21/CT-F24 (autenticação e autorização); CT-F23 (auditoria). | **Parcial:** o painel tem login e três papéis, e o banco recusa acesso sem credencial ([CT105](#ct105), Sprint 5). Permissão por operação, API para BI e auditoria seguem planejadas; CT86 e CT95 são apenas apoio. |
| **RNF07 — Manutenibilidade** — Dá para diagnosticar, alterar e testar sem refazer o sistema? | **RNF07.1:** 100% dos ensaios com campos de diagnóstico; **RNF07.2:** 0 novas regressões de RN01/RN11. | Revisão de registros CT17/CT24/CT29 e verificação local versionada. | **Parcial:** existem testes e logs, sem auditoria integral da completude. |
| **RNF08 — Portabilidade** — Dá para trocar o canal de comunicação e o módulo GNSS sem reescrever o ciclo? | **RNF08.1:** 0 mudanças nas regras RN07–RN09 e 100% dos cenários aplicáveis aprovados após troca do adaptador. | Comparação de arquivos alterados e repetição de CT02/CT08/CT09/CT10/CT14; CT26/CT28 para LC76G-PA. | **Planejado:** troca de transporte e equivalência do GNSS não comprovadas. |

##### RNF01 — Adequação funcional (completude e corretude funcional)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF01.1 | O sistema deve guardar como última localização válida apenas posições que cumpram a RN08. | 100% das posições gravadas cumprem a RN08 (fix, data e hora do GNSS, HDOP de no máximo 2,0, limite a validar (parceiro)), e nenhuma coleta sem fix vira coordenada: meta da equipe, a medir. Provisório: HDOP de 2,0 da RN08, até o parceiro validar. Distância máxima entre a posição registrada e o ponto de referência de um percurso externo controlado: limite a validar (parceiro). | Comparar os registros com os pontos de referência de um percurso controlado (simulador: CT19, CT20, CT22 e CT43; protótipo físico: CT52 e CT66). | Deve ter | RF005, RF031; RN08, RN22 | TAPI [6] (MVP 2 e 6) |
| RNF01.2 | O sistema deve registrar o estado do lacre (fechado, aberto com autorização ou violado) correspondente à situação física. | Zero transições estáveis registradas com estado trocado em um lote controlado de 20 transições: meta da equipe, a medir. A contagem de perdas e duplicações sem rede fica no RNF05.1. | Comparar o estado registrado com o roteiro de transições aplicado à chave do lacre (simulador: CT05, CT07 e CT18; protótipo físico: CT49, CT50, CT61 e CT69; planejados: CT24 e CT31). | Deve ter | RF006, RF007; RN05, RN06 | TAPI [6] (MVP 5); kick-off [33] |
| RNF01.3 | O sistema deve cobrir o ciclo completo de manutenção externa, da abertura com NF e vínculo da TAG ao encerramento com NF de retorno e lacre fechado, preservando histórico, posição e alertas. | Conjunto de CTs do ciclo completo (abertura com NF e vínculo da TAG, posição, alertas de atraso, permanência e lacre, encerramento com NF de retorno e lacre fechado) com resultado aprovado, e ao menos um ciclo completo executado sem etapa fora do sistema: meta da equipe, a medir. Requisito sem teste aprovado permanece sem aprovação. | Conferir na RTM (seção 3.3.4) o resultado dos CTs ligados aos RFs do ciclo e executar o fluxo completo, incluindo os alertas e a reconciliação do retorno físico com a baixa fiscal. No protótipo físico, CT47 (abrir o ciclo) e CT56, CT57 e CT58 (recusas e encerramento) cobrem parte do fluxo. Depende de plataforma e dos testes de ponta a ponta. | Deve ter | RF002, RF003, RF004, RF005, RF006, RF013, RF014, RF016, RF017, RF029; RN01, RN02, RN04, RN11, RN20, RN21 | TAPI [6]; kick-off [33]; personas (seção 3.2.1) |

- **Situação:** Simulador: CT19 e CT20 aprovados; CT43 parcialmente aprovado (segundos/minutos; horas, dias e restauração pendentes); CT22 reprovado no ambiente (seção 3.4.1), repetido no protótipo físico como CT62, aprovado para uptime e contexto de ciclo/lacre, sem comprovar toda a fila ou última posição; CT18 reprovado na rodada de 02 e 03/11/2026 e aprovado no reteste de 05/11/2026, repetido no protótipo físico como CT65, aprovado com ressalva. Protótipo físico (05/11/2026, ESP32 real, lacre simulado por botão e módulo GNSS NEO-6M, não o LC76G-PA): CT69 aprovado; CT49, CT50, CT52 e CT61 aprovados com ressalva (no CT52, o primeiro fix levou cerca de 9 minutos); CT66 aprovado; a precisão da posição não foi medida. CT24 e CT31 planejados. RNF01.3: dos 10 RFs do ciclo, 4 estão simulados no Wokwi (RF003, RF013, RF014, RF016), 5 parcialmente simulados (RF002, RF004, RF005, RF006, RF017) e 1 planejado (RF029); RF003, RF005, RF006 e RF016 têm ensaios físicos diretamente associados (CT47, CT52, CT50, CT56 a CT58), e a RTM registra também apoio parcial a RF002 (CT47/CT59) e RF017 (CT62), sem aprovação integral desses requisitos; o ciclo completo de ponta a ponta ainda não foi executado (depende de plataforma). Na Sprint 4, o CT92 (aprovado, com evidência parcial) mostrou a posição do ATGM336H-5N no `status` e no dashboard, sem verificação de HDOP (seção 3.4.4).

##### RNF02 — Eficiência de desempenho (comportamento no tempo e utilização de recursos)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF02.1 | O sistema deve entregar o alerta de violação do lacre ao painel sem esperar o ciclo semanal. | Até 30 minutos após a estabilização do contato, no percentil 95 de um lote de 30 estímulos com conexão: meta da equipe, a medir. A faixa de 10 a 30 minutos é referência do parceiro [33], sem meta formal (limite a validar, parceiro). Provisório: aceitar 30 minutos até haver meta formal. | Medir o tempo entre a estabilização do contato e o recebimento no painel (`L_alerta`), com relógios sincronizados (CT32, planejado). O alerta sem conexão fica guardado e não entra nessa conta. | Deve ter | RF006, RF009, RF018; RN05 | Kick-off [33]; TAPI [6] (MVP 5) |
| RNF02.2 | O sistema deve operar durante o período fora com a mesma bateria. | Autonomia estimada de pelo menos 365 dias no perfil de status semanal. Até 1 ano, cobrindo cerca de 99% dos períodos fora, é referência do parceiro [33]; meta formal: limite a validar (parceiro). Provisório: aceitar 365 dias estimados. | Medir a carga na alimentação do conjunto, sem USB em paralelo, e calcular a autonomia (CT27, planejado). A autonomia é estimada; um ensaio curto não comprova um ano de operação. Os intervalos menores da RN26 aumentam o número de despertares durante a viagem; esse gasto não foi medido (CT24 a CT34). | Deve ter | RF011, RF019, RF027; RN07, RN10 | Kick-off [33]; TAPI [6] (MVP 4 e 7) |
| RNF02.3 | O sistema deve limitar o tempo ativo de GNSS e de comunicação em cada coleta. | Espera de fix de até 10 s por coleta (valor atual do firmware); orçamento de GNSS e de rádio por ciclo: limite a validar (parceiro). Provisório: só a espera de 10 s; sem critério de aceite para o orçamento por ciclo. | Medir a duração por estado, as tentativas e as falhas (CT26 e CT28, planejados). | Deveria ter | RF005, RF008, RF011; RN07, RN08 | TAPI [6] (MVP 4); RNF-DES02 do planejamento |
| RNF02.4 | O sistema deve medir separadamente a detecção local do lacre e a chegada da autorização ao dispositivo. | `L_det` (registro local menos estabilização do contato) e `L_aut` (validação no dispositivo menos emissão na plataforma): limite a validar (parceiro); registrar percentil 95, máximo e perdas em 30 estímulos por condição: meta da equipe, a medir. Provisório: sem limite definido, só se registram as medidas. | Relógios sincronizados e ensaios de latência e de autorização (CT32 e CT34, planejados); a medida de `L_aut` exige o canal de autorização implementado. | Deveria ter | RF006, RF007; RN05, RN06 | RNF-DES01 do planejamento; kick-off [33] |

- **Situação:** Nenhuma medição de latência, consumo ou tempo ativo foi feita no protótipo físico: CT26 a CT34 planejados. Os CT46 a CT69 verificam comportamento, não latência nem autonomia. Com o MQTT (CT70 a CT85), o `evento` da violação chegou ao broker na observação do CT71 e o Last Will publicou `offline` cerca de 34 s depois da queda no CT73 (limite de 45 s); sem relógios sincronizados, isso não vale como latência p95 (RNF02.1) nem como `L_alerta`. **Conciliação de metas:** KPI-04 (≤15 min, alvo futuro de aviso ao responsável) e RNF02.1 (p95 ≤30 min, entrega ao painel com conexão) são medidas distintas. Ambas permanecem sem homologação e sem comprovação por ensaio.

##### RNF03 — Compatibilidade (interoperabilidade)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF03.1 | O sistema deve entregar dados do ciclo por API autenticada e documentada para BI, em JSON/UTF-8, com datas ISO 8601 e fuso horário. | 12/12 ciclos de teste conformes ao contrato (esquema, codificação e datas): meta da equipe, a medir. | Validar esquema, codificação e datas em 12 ciclos fictícios, sem duplicações (composição no detalhamento). CT-F24 (planejado). | Deveria ter | RF002, RF005, RF009, RF015, RF017, RF024, RF029; RN08, RN15, RN20 | TAPI [6] (MVP 6); kick-off [33] |
| RNF03.2 | O sistema deve permitir que o número da TAG acompanhe a NF no campo complementar. | Em 12/12 ciclos fictícios, o identificador da TAG permanece idêntico entre o registro de origem, o campo complementar simulado da NF e o ciclo recuperado, com zero truncamentos: **meta da equipe, a medir**. Uso efetivo do campo e formato permitido: **limite a validar (Fiscal)**; sem esse aceite, não há aprovação da integração fiscal. | Conferir a TAG em 12 NFs fictícias com diferentes comprimentos permitidos, comparando valor de entrada, representação no campo complementar e recuperação no ciclo. CT-F02 (planejado); obter aceite do Fiscal antes de tratar o campo como contrato de integração. | Deveria ter | RF002; RN02 | Kick-off [33] |
| RNF03.3 | O sistema deve preservar na API os vínculos e os estados de origem do ciclo. | 100% dos campos do ciclo reconciliados com a origem (lista no detalhamento); desconhecidos retornam null, sem trocar vínculos na reutilização nem confundir retorno físico com encerramento fiscal: meta da equipe, a medir. | Comparar a API com a origem nos 12 ciclos; um cliente BI deve obter os 12 ciclos só pela API, sem tratamento manual. CT-F24 (planejado). | Deveria ter | RF002, RF005, RF009, RF015, RF017, RF024, RF029; RN08, RN15, RN20 | TAPI [6] (MVP 6); kick-off [33] |
| RNF03.4 | O sistema deve tornar visível na API, em até 5 minutos, cada alteração persistida na plataforma. | Cada uma de 5 alterações persistidas visível na API em até 5 minutos: meta da equipe, a medir (tempo também relevante ao RNF02). A publicação começa na persistência na plataforma e não cobre o período offline. | Consultar a API até refletir cada alteração e registrar as latências. CT-F24 (planejado). | Deveria ter | RF002, RF005, RF009, RF015, RF017, RF024, RF029; RN08, RN15, RN20 | TAPI [6] (MVP 6); kick-off [33] |
| RNF03.5 | O sistema deve responder às consultas da API em tempo limitado. | Percentil 95 do tempo de resposta de no máximo 2 s em 30 consultas autenticadas: meta da equipe, a medir (tempo também relevante ao RNF02). | Registrar os tempos das 30 consultas, o status HTTP e os payloads. CT-F24 (planejado). | Deveria ter | RF002, RF005, RF009, RF015, RF017, RF024, RF029; RN08, RN15, RN20 | TAPI [6] (MVP 6); kick-off [33] |

**Detalhamento dos critérios**

- **RNF03.1 — detalhamento:** os 12 ciclos fictícios incluem ciclos abertos e encerrados, retorno sem baixa fiscal, GNSS ausente e reutilização de TAG; validar esquema, codificação, datas e vínculos, sem duplicações. O contrato detalhado, os limites e as condições de carga dependem de homologação com parceiro, TI e Fiscal (limite a validar), e não há integração produtiva comprovada.
- **RNF03.3 — detalhamento:** campos reconciliados com a origem: IDs de ciclo, equipamento e TAG; vínculos com a NF de remessa e de retorno; datas de saída, de retorno físico e de baixa fiscal; estado; última posição válida com data e hora; dias fora; alertas; bateria; lacre.

- **Situação:** contrato, autenticação e esquema da API ainda não definidos; verificações planejadas na RTM; depende de plataforma.

##### RNF04 — Usabilidade (operabilidade)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF04.1 | O sistema deve permitir que os perfis PCM, Fiscal e Logística consultem alertas, posição, retorno físico, pendência fiscal e histórico no painel. | Com 9 participantes representativos (3 por perfil), pelo menos 5 de 6 acertos por perfil (mínimo 83,3%; 15 de 18 no total, distribuídos em ≥5 acertos por perfil): meta da equipe, a medir. | Teste moderado com dados e roteiro padronizados e sem ajuda, 2 tarefas por participante (roteiro no detalhamento). CT-U01 (planejado). | Deveria ter | RF015, RF017, RF022, RF023, RF029; RN08, RN20 | TAPI [6] (MVP 6); kick-off [33]; personas (seção 3.2.1) |
| RNF04.2 | O sistema deve apresentar a posição atual, a histórica e a ausente de forma distinta. | Nenhuma posição sem fix mostrada como atual, e a idade da última posição sempre visível: meta da equipe, a medir. | Comparar o JSON e a tela em coletas com e sem fix (simulador: CT19, CT22 e CT43; protótipo físico: CT52). | Deve ter | RF005, RF015, RF031, RF034; RN08, RN22 | TAPI [6] (MVP 2 e 6); RNF-USAB01 do planejamento |
| RNF04.3 | O sistema deve permitir que cada perfil conclua as tarefas de consulta do painel em tempo curto. | Mediana de conclusão de no máximo 3 minutos por perfil, nas 6 tarefas de cada perfil: meta da equipe, a medir. Trata-se de tarefas compostas de interpretação; o KPI-02 do piloto (consulta simples completa ≤2 min em 90% das buscas) é uma medição distinta, mantida na seção 3.1.3. | Registrar o tempo de cada tarefa no mesmo ensaio do RNF04.1 e calcular a mediana por perfil. CT-U01 (planejado). | Deveria ter | RF015, RF017, RF022, RF023, RF029; RN08, RN20 | TAPI [6] (MVP 6); kick-off [33]; personas (seção 3.2.1) |
| RNF04.4 | O sistema deve distinguir, no painel, o retorno físico do ciclo encerrado. | Zero interpretações de retorno físico sem baixa fiscal como ciclo encerrado: meta da equipe, a medir. | Registrar as interpretações dos participantes na tarefa do perfil Fiscal (retorno físico sem baixa fiscal). CT-U01 (planejado). | Deveria ter | RF015, RF017, RF022, RF023, RF029; RN08, RN20 | TAPI [6] (MVP 6); kick-off [33]; personas (seção 3.2.1) |

**Detalhamento dos critérios**

- **RNF04.1 — detalhamento:** tarefas do ensaio: o PCM localiza um alerta e interpreta a posição e o horário; o Fiscal localiza um retorno físico e reconhece a pendência fiscal; a Logística consulta o histórico e filtra as pendências por ciclo. Registrar tempos, acertos, erros e dificuldades por perfil. As verificações de LCD CT36, CT37 e CT40 a CT42 no simulador e CT46 e CT55 no protótipo físico não substituem este ensaio.

- **Situação:** Simulador: CT36, CT37, CT40, CT41 e CT42 aprovados; CT43 parcialmente aprovado (segundos/minutos; horas, dias e restauração pendentes). Protótipo físico: CT46 (navegação das telas) e CT55 (apagar e acordar o LCD) aprovados, e CT52 (tela "Ultima posicao / ha N s") aprovado com ressalva; o potenciômetro com mau contato foi corrigido antes do CT55. O teste com pessoas ainda não foi feito (CT-U01 planejado); o painel já existe (seção 3.3.6) e, desde a Sprint 5, pede login. Na Sprint 4, os CT92 e CT93 (aprovados, com evidência parcial) acompanharam a posição com a idade; o aviso de posição antiga no dashboard ainda não foi registrado (seção 3.4.4).

##### RNF05 — Confiabilidade (tolerância a falhas e recuperabilidade)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF05.1 | O sistema deve registrar cada mudança estável do lacre uma única vez, sem rede e sem duplicar por ruído. | Zero eventos ausentes ou duplicados por transição estável e zero eventos para pulsos menores que 60 ms (debounce atual) em um lote controlado: meta da equipe, a medir. | Contar eventos ausentes, extras e falsos alertas (simulador: CT18; protótipo físico: CT61 e CT65; planejados: CT24 e CT31). | Deve ter | RF006, RF010; RN05, RN09 | TAPI [6] (MVP 5); RNF-CONF01 do planejamento |
| RNF05.2 | O sistema deve preservar os registros confirmados e a última posição válida após um reinício. | Zero registros já confirmados como gravados perdidos e zero referência de posição inválida aceita em um lote de reinícios: meta da equipe, a medir. | Comparar o conteúdo da memória antes e depois dos reinícios (simulador: CT21 e CT22; protótipo físico: CT62; planejados: CT29, CT33 e CT68). | Deve ter | RF005, RF010, RF017; RN08, RN09, RN11 | TAPI [6] (MVP 5); RNF-CONF02 do planejamento |
| RNF05.3 | O sistema deve reenviar, na ordem em que ocorreram, os eventos guardados sem conexão, preservando as violações do lacre dentro da capacidade da fila. | Zero violações perdidas dentro da capacidade da fila (8 eventos, valor atual do firmware, RN09), toda perda ou resumo informado no reenvio, zero eventos duplicados e ordem preservada: meta da equipe, a medir. Saturação e `D_offline` no detalhamento. | Encher a fila com eventos mistos e só com violações, restaurar a rede, reiniciar durante o reenvio e conferir o recebimento pela plataforma (simulador: CT09 e CT10; protótipo físico: CT63 e CT64, sem confirmação do servidor; protótipo físico com MQTT: CT72 e CT77, com a chegada ao broker conferida no MQTT Explorer; planejados: CT33 e CT67; o CT67 confere o evento na fila sem rede e a fila zerando quando a rede volta, como evidência local, sem comprovar o recebimento pela plataforma). | Deve ter | RF010, RF031; RN09, RN22 | TAPI [6] (MVP 5); kick-off [33]; RNF-CAP01 do planejamento |
| RNF05.4 | O sistema deve tratar cada estímulo estável do lacre ou do temporizador uma única vez, sem reiniciar prazos. | Um tratamento por estímulo estável, sem despertares repetidos pelo mesmo nível mantido, e nenhum prazo reiniciado pelo despertar; tolerância do relógio e pulso mínimo detectável: limite a validar. Provisório: só a regra de um tratamento por estímulo; sem critério de aceite para os dois limites. | Repetir estímulos e suspensões e comparar o estado antes e depois (CT24, CT25 e CT29, planejados), também no ESP32 físico. | Deveria ter | RF006, RF011, RF013, RF014; RN03, RN04, RN07 | RNF-REST01 do planejamento |

**Detalhamento dos critérios**

- **RNF05.3 — detalhamento:** com a fila cheia, sai o evento não crítico mais antigo e as violações são preservadas; da 9ª violação em diante só a quantidade e a primeira e a última ocorrência são guardadas (RN09). Capacidade final: limite a validar (parceiro). Duração máxima sem conexão (`D_offline`): limite a validar (parceiro). Provisório: aceitar a capacidade atual de 8 eventos; sem critério de aceite para a duração sem conexão.

- **Situação:** Simulador: CT21 aprovado; CT18 reprovado no ensaio histórico de 23/10 (4 de 20 transições estáveis perdidas sem rede) e na rodada de 02 e 03/11/2026 (pulsos curtos lidos como abertura) e aprovado no reteste de 05/11/2026, repetido no protótipo físico como CT65, aprovado com ressalva; CT22 reprovado no ambiente, repetido no protótipo físico como CT62, aprovado para uptime e contexto de ciclo/lacre, sem comprovar toda a fila ou última posição; CT09 bloqueado, por falta da confirmação de entrega pelo servidor. Protótipo físico (05/11/2026): CT62 (reinício real, com o contexto restaurado), CT63 (fila e reenvio na ordem) e CT64 (fila cheia, com 8 violações individuais e 2 agregadas) aprovados, e CT61 (76 transições sem duplicação) e CT65 (pulsos de 20 e 40 ms sem evento) aprovados com ressalva, por usarem botão ou jumper no lugar do contato do lacre; no CT63 e no CT64, reenviar significa publicar na Serial, sem confirmação de entrega. CT24, CT25, CT29 e CT68 (corte durante a gravação) planejados; CT33 e CT67 planejados. **Protótipo físico com MQTT (15/11/2026, seção 3.4.3):** CT72 (Wi‑Fi ou broker fora) e CT77 (rede desligada por comando) aprovados, com a fila enviada ao broker na ordem e zerada, conferida no MQTT Explorer; isso comprova a chegada ao broker, não um ACK do dispositivo (QoS 0) nem a ausência de duplicação em volume. CT09 segue bloqueado no simulador. Na Sprint 4, o CT95 (aprovado) mostrou a fila crescendo no dispositivo enquanto o broker recusava a senha errada; o reenvio depois da reconexão não foi acompanhado no broker (seção 3.4.4).

##### RNF06 — Segurança (confidencialidade e responsabilização)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF06.1 | O sistema deve permitir acesso ao painel e à API somente com credencial válida. | Zero acessos sem credencial válida: meta da equipe. Verificada no painel e no banco; a API para BI ainda não existe. | Testar a ausência de credencial e a credencial inválida no painel e diretamente na API. [CT105](#ct105) (executado); CT-F21 e CT-F24 (planejados). | Deve ter | RF021, RF024; RN15 | TAPI [6] (MVP 6); política de privacidade (seção 3.1.6) |
| RNF06.2 | O sistema deve registrar quem trata cada alerta. | 100% dos tratamentos registrados com `usuario_id`, data e hora, decisão e justificativa (RN17 e RN18): meta da equipe, a medir. | Revisar o histórico de tratamento dos alertas. CT-F23 (planejado). | Deve ter | RF021, RF023; RN17, RN18 | TAPI [6] (MVP 6) |
| RNF06.3 | O sistema deve aceitar apenas autorização de retirada do lacre válida, dentro do prazo e não revogada. | Zero comandos de autorização adulterados, de outro dispositivo ou ciclo, expirados ou revogados aceitos, inclusive com o relógio incerto: meta da equipe, a medir. Política sem rede e prazo de 3 dias (RN06): limite a validar (parceiro). Provisório: o prazo de 3 dias é valor de teste. | Enviar comandos válidos e inválidos em lote (CT34, planejado). | Deve ter | RF007; RN06 | Kick-off [33]; TAPI [6] (MVP 5); RNF-SEG01 do planejamento |
| RNF06.4 | O sistema deve rejeitar mensagens de dispositivo não cadastrado ou com credencial inválida. | Zero mensagens de dispositivo não cadastrado ou com credencial inválida alterando um ciclo (RN16): meta da equipe, a medir. | Enviar mensagens de dispositivos não cadastrados e com credencial inválida e conferir os ciclos (CT-F20 (planejado)). | Deve ter | RF020; RN16 | TAPI [6] (MVP 3); RNF-SEG01 do planejamento |
| RNF06.5 | O sistema deve cifrar em trânsito a comunicação entre o dispositivo, a plataforma e o painel. | 100% das conexões usam TLS (a seção 3.1.6.10 prevê TLS como planejado): meta da equipe, a medir. | Inspecionar o tráfego do ensaio e a configuração da plataforma (depende de plataforma; CT-F09, CT-F21 e CT-F24 (planejado)). | Deve ter | RF009, RF021, RF024; RN15 | LGPD [40]; ANPD [41] |
| RNF06.6 | O sistema deve tratar dados pessoais reais somente depois da validação da política de privacidade. | Zero dados reais tratados antes de validar papéis, dados, bases legais, retenção, medidas e canal (aceite da seção 3.1.6). | Conferir o aceite da seção 3.1.6 com TI e Jurídico. | Deve ter | RF021, RF023; RN17, RN18 | LGPD [40]; ANPD [41] |
| RNF06.7 | O sistema deve limitar cada perfil às operações e aos recursos que a sua permissão autoriza. | Zero operações ou dados liberados fora das permissões e 100% dos casos permitidos da matriz de acesso executados com o resultado esperado: meta da equipe, a medir. Matriz perfil × operação × recurso: limite a validar (parceiro) antes do ensaio. | Testar a credencial válida de cada perfil em casos permitidos e negados, no painel e na API (leitura e alteração de recursos restritos); registrar resultado esperado e observado por célula da matriz. CT-F21 e CT-F24 (planejado); depende de plataforma. | Deve ter | RF021, RF024; RN15 | TAPI [6] (MVP 6); política de privacidade (seção 3.1.6) |

- **Situação:** CT34 planejado. A autorização de retirada continua sendo um botão de bancada: os CT49, CT53 e CT57 passaram no protótipo físico, mas verificam o comportamento do botão e não comprovam segurança. O painel existe (seção 3.3.6) e, desde a Sprint 5, exige login com três papéis; o [CT105](#ct105) verificou a recusa sem credencial (RNF06.1), e a matriz de permissões (RNF06.7) não foi ensaiada. Como apoio, o CT86 recusou comandos com JSON incompleto ou chave repetida e, no CT95, o broker recusou a conexão com senha errada (seção 3.4.4); nenhum dos dois comprova um critério do RNF06. Base legal, retenção e criptografia em repouso são limite a validar (Jurídico e TI, seção 3.1.6); o RNF06.5 depende de plataforma.

##### RNF07 — Manutenibilidade (analisabilidade, modificabilidade e testabilidade)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF07.1 | O sistema deve registrar os dados necessários ao diagnóstico reproduzível de cada ensaio. | 100% das execuções registram os campos do diagnóstico (lista no detalhamento), com os campos não aplicáveis indicados explicitamente: meta da equipe, a medir. | Revisar CT17 (simulador) e CT24 e CT29 (planejados), sem expor credenciais nem dados reais. | Deveria ter | Transversal | RNF-SUP01 e RNF-ORG01 do planejamento; ISO/IEC 25010 [54] |
| RNF07.2 | O sistema deve manter as regras do ciclo verificáveis em computador, sem regressões no vínculo, encerramento e histórico. | Verificação local aprovada e zero novas falhas nos testes afetados de RN01 e RN11 em relação à linha de base antes de cada entrega: meta da equipe, a medir. | Executar os testes de regras de src/firmware/include/ e a verificação local; registrar versão, configuração e comparação com a linha de base, inclusive preservação do histórico. | Deveria ter | RF003, RF004, RF016, RF017; RN01, RN11 | ISO/IEC 25010 [54] (testabilidade); RNF-SUP01 do planejamento |
| RNF07.3 | O sistema deve permitir reproduzir um defeito a partir do registro do ensaio. | Um defeito observado em ensaio é reproduzido em **2/2 execuções independentes** com os mesmos estímulos, versão e configuração, sem acesso ao dispositivo físico: meta da equipe, a medir. | CT-Q01 (planejado): usar um registro real anonimizado de defeito, reproduzi-lo duas vezes em ambiente isolado e comparar a condição de falha e a sequência de estados. | Poderia ter | Transversal | RNF-SUP01 do planejamento |
| RNF07.4 | O sistema deve produzir sequências de estados e eventos repetíveis para o mesmo cenário e a mesma configuração. | Zero divergências não justificadas na sequência lógica de estados e eventos ao repetir duas vezes o mesmo cenário e a mesma configuração: meta da equipe, a medir. | CT-Q02 (planejado): repetir duas vezes o mesmo cenário, versão e configuração e comparar estados/eventos, explicitando variações físicas e temporais; guardar os dois logs e o diff. | Deveria ter | Transversal | RNF-SUP01 e RNF-ORG01 do planejamento; ISO/IEC 25010 [54] |

**Detalhamento dos critérios**

- **RNF07.1 — detalhamento:** campos registrados em cada execução: versão, configuração não sensível, estímulos, estados, causa de despertar, eventos com ID quando aplicável, referência e qualidade do relógio, resultado medido e evidência anonimizada. Os logs não expõem credenciais nem dados reais.

- **Situação:** CT17 aprovado no simulador; CT24 e CT29 planejados. Os ensaios físicos CT46 a CT69 registram o SHA-256 do firmware, a data e a Serial; a conferência dos demais campos do diagnóstico depende dos CT24 e CT29, planejados.

##### RNF08 — Portabilidade (adaptabilidade e substituibilidade)

| ID | Requisito | Critério de aceitação (meta mensurável) | Verificação | Prioridade | RF e RN relacionados | Fonte |
|---|---|---|---|---|---|---|
| RNF08.1 | O sistema deve permitir trocar o canal de comunicação sem alterar as regras do ciclo. | A troca do Wi-Fi pelo canal de produção altera apenas o adaptador de comunicação, com zero alterações nas regras RN07–RN09 e 100% dos cenários aplicáveis com resultado esperado: meta da equipe, a medir. | Revisar arquivos alterados e repetir CT02, CT08, CT09 e CT10 (formatação, fila/reenvio e periodicidade), além de CT03, CT04 e CT14 (ciclo); registrar diferenças do canal. Depende de plataforma (seleção e implementação do transporte). | Deveria ter | RF008, RF009, RF010, RF011; RN07, RN08, RN09 | TAPI [6]; planejamento de energia e GNSS |
| RNF08.2 | O sistema deve usar o mesmo driver GNSS e as mesmas decisões de localização no Wokwi e no Quectel LC76G-PA físico, preservando as regras do ciclo. O protótipo atual usa o ATGM336H-5N, e a equivalência entre os dois módulos não foi verificada. | 100% dos cenários do contrato de simulação da seção 5 do planejamento executados, com zero divergências não justificadas nas decisões do driver e zero alterações na RN08: meta da equipe, a medir. | CT26 e CT28 (planejados): comparar o comportamento do driver no Wokwi e no módulo físico (cenários no detalhamento). A simulação não substitui a medição física. | Deveria ter | RF005, RF031; RN08, RN22 | Módulos [23, 24]; RNF-SUP02 e contrato da seção 5 do planejamento |
| RNF08.3 | O sistema deve permitir trocar o módulo GNSS sem alterar as regras do ciclo. | A troca pelo u-blox MAX-M10S fica restrita ao adaptador do módulo, sem mudar o ciclo, e CT19 e CT20 passam com o novo módulo: meta da equipe, a medir. | Revisar os arquivos alterados na troca e repetir CT19 e CT20 com o novo módulo. | Deveria ter | RF005, RF031; RN08, RN22 | Módulos [23, 24]; RNF-SUP02 e contrato da seção 5 do planejamento |
| RNF08.4 | O sistema deve manter a fixação e o invólucro de modo que permitam a operação sem danificar o equipamento nem impedir o reparo. | Em **20 operações controladas** de fixação/remoção/reaplicação e em um ensaio de vibração com condições documentadas, **0 desprendimentos, 0 danos ao equipamento e 0 impedimentos ao reparo**: meta da equipe, a medir. Intensidade, duração e deslocamento admissível: limite a validar (parceiro). | CT31 (planejado): aplicar a fixação, a abertura e reaplicação do lacre e a vibração, e medir o deslocamento. | Deve ter | RF005, RF006, RF019, RF027; RN05, RN08, RN10 | TAPI [6] (MVP 7); RNF-REST02 do planejamento |
| RNF08.5 | O sistema deve manter o contato do lacre funcionando antes e depois da fixação e da vibração. | Em **20 aberturas/fechamentos antes e 20 depois** do ensaio de fixação/vibração, **0 falhas de contato, 0 falsos alertas e 0 violações estáveis não detectadas**: meta da equipe, a medir. O contato definitivo ainda exige ensaio. | CT31 (planejado): medir a latência e contar falhas de contato, violações detectadas e falsos alertas antes e depois. | Deve ter | RF006; RN05 | TAPI [6] (MVP 7); RNF-REST02 do planejamento |
| RNF08.6 | O sistema deve manter a aquisição GNSS com a antena instalada no invólucro. | Ao menos **18/20 aquisições válidas (90%) a céu aberto**, com antena no invólucro e condições controladas: meta inicial da equipe alinhada ao indicador de localização da seção 3.1.3, **não homologada**. Medir também taxa de fix, tempo até fix e erro comparativos com/sem invólucro. Limites finais de erro, tempo e orçamento: **a validar (parceiro)**; não reivindicar aprovação integral antes dessa definição. | CT28 (planejado): ensaiar a antena no invólucro, próxima a metal, a céu aberto e sob cobertura, registrando erro, tempo e taxa de fix. | Deve ter | RF005; RN08 | TAPI [6] (MVP 7); RNF-REST02 do planejamento |

**Detalhamento dos critérios**

- **RNF08.2 — detalhamento:** cenários do contrato: capturas UART; NMEA e checksum; fix válido, inválido e desatualizado; ausência de sinal e interrupção da UART; comandos e respostas PAIR; aquisição; desligamento; backup mantido e perdido; retomada. Declarar as funções não simuladas, os tempos sintéticos e o consumo estimado, e registrar a versão de hardware, firmware e protocolo adquirida.
- **RNF08.4 a RNF08.6 — detalhamento:** correspondem ao RNF-REST02 do planejamento e tratam da adaptabilidade ao ambiente físico de operação, o que justifica a categoria Portabilidade (adaptabilidade, ISO/IEC 25010 [54]); complementam o RNF01 e o RNF05. Temperatura, poeira, vibração, força de fixação, duração, número de repetições, deslocamento admissível e limites GNSS: a validar antes do ensaio; sem eles, registrar as medições e manter o RNF sem aprovação. Registrar condições, duração, configuração e fotos anonimizadas.

- **Situação:** Canal de produção e equivalência de interfaces GNSS não validados; CT26 e CT28 planejados; adaptação do simulador ainda não feita. Os ensaios físicos de GNSS (CT52 e CT66) usaram o NEO-6M, e não o LC76G-PA, e não verificam a equivalência com o simulador nem a troca de módulo. Na Sprint 4, o CT92 e o CT93 usaram o ATGM336H-5N, com evidência parcial (seção 3.4.4), também sem comparar os módulos. Canal de comunicação de produção: limite a validar (parceiro), porque o Wi-Fi não é premissa nas oficinas. CT28 e CT31 planejados; limites físicos e GNSS: limite a validar (parceiro). Não atribuir classificação de proteção nem certificação sem os ensaios correspondentes.

Ensaios de resistência à água, previstos no TAPI [6], ficam como trabalho futuro.

### 3.3.4. Matriz de Rastreabilidade (RTM) (sprints 1 a 5)

A Matriz de Rastreabilidade (RTM) relaciona os requisitos funcionais (RF), as regras de negócio (RN) e os requisitos não funcionais (RNF) aos casos de teste e às evidências de verificação. Ela permite identificar a cobertura de cada requisito e acompanhar as pendências de validação.

**Resumo de cobertura — conferido em 04/12/2026.** Dos 37 RFs da seção 3.3.1, 12 estão classificados como **Simulado no Wokwi**, 9 como **Parcialmente simulado** e 16 como **Planejado** (os dois últimos, RF036 e RF037, da cerca virtual, estão implementados no painel e em fase de testes; o RF021 tem a parte de login implementada no painel, conferida no CT105) (RF008 e RF009 passaram a Parcialmente simulado com a evidência física do MQTT). Essa contagem descreve o status de simulação, não aceitação integral nem validação física. A seção 3.4.2 registra 22 cenários físicos executados e 2 planejados; a seção 3.4.3 acrescenta 12 cenários MQTT executados (CT70–CT78, CT83, CT84 e CT85). Os casos do protótipo físico online (CT81 e os casos definidos de CT86 a CT99), os CT100 e CT101, em simulação no painel, têm o resultado na seção 3.4.4, e o CT104, em host, na seção 3.4.5; nenhum deles entra nessas contagens; a situação de cada um está nas tabelas abaixo. Os limites estão na [cobertura física](#rtm-cobertura-fisica).

**Cobertura das regras.** Há asserções diretas sobre partes de 15 RNs (RN01, RN03–RN11, RN21 e RN22 em simulador ou protótipo, RN25 e RN26 em host, pelo CT104, e RN15 no painel e no banco, pelo CT105). As outras 11 — **RN02, RN12–RN14, RN16–RN20, RN23 e RN24** — não têm cenário executado que teste diretamente sua regra principal: RN02 tem apoio de cadastro da NF, mas falta abertura com todos os campos; RN20 tem apoio de recusas de encerramento, mas falta distinguir retorno físico de baixa fiscal. RN12/RN13 dependem de cálculo e parametrização fiscal; RN14, de monitor de silêncio na plataforma, ainda não implementado; RN16–RN18, de autorização, cadastro e tratamento; RN19, de antecedência preventiva; RN23, da cerca virtual, que tem apenas os CT100 e CT101, em simulação no painel, sem ensaio de campo formal; RN24, do lacre aberto na oficina sem NF, implementada no painel, sem caso de teste executado. A RN25, do encerramento forçado, tem cobertura em host pelo CT104 (painel e comando `forcado` no firmware); o ensaio com a placa física segue pendente. A RN26, do intervalo por proximidade, tem cobertura em host pelo CT104; o ensaio na placa e a medição de consumo seguem pendentes. Os cenários CT-F02, CT-F12, CT-F17, CT-F18, CT-F20, CT-F21, CT-F23–CT-F26, CT-F28 e CT-F29 permanecem [planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). RN08 tem cobertura parcial de retenção/validade: o limite de HDOP ≤2,0 e a data/hora absoluta não são aplicados pelo firmware atual.

**Critério de agregação.** Uma associação CT→RF/RN indica alcance, não aprovação automática. Só se considera um critério integralmente aprovado quando todas as suas asserções obrigatórias passam no ambiente e na versão declarados; falha mantém o caso reprovado, e asserção não executada mantém a cobertura parcial ou planejada. Resultados históricos permanecem vinculados à rodada original; um reteste aprova apenas as asserções reexecutadas. Evidência de Serial ou retenção local não comprova painel, transporte ou entrega ao servidor.

**Evidências do simulador:** a tabela funcional mantém as referências históricas; a tabela de execução V2 abaixo acrescenta os prints e logs da rodada de 02–03/11/2026. O [inventário V1/V2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ISSUE-74-RTM.md) reúne configuração, limites e arquivos complementares. Uma aprovação se limita ao cenário e ao ambiente executados; não comprova o requisito inteiro nem valida o hardware. CT09 permanece bloqueado; CT18 teve reprovações históricas, mas passou nas contagens no reteste de 05/11/2026; CT22 segue **REPROVADO (parcial: uptime)** na execução V1, com retenção observada descrita por asserção abaixo. CT62 e CT65 são novos ensaios físicos, com limites próprios. Fonte das tabelas de evidência: elaboração do grupo a partir dos registros da seção 3.4.1.

**Contrato da bateria simulada.** A RN10 e as evidências CT13/CT51 permanecem vigentes: ADC zero representa falha do sensor, não 0% saudável. O diagnóstico elétrico deve ser repetido com o divisor da bateria real antes de concluir sobre circuito aberto no hardware final.

| Persona | RF    | RN   | Caso de Teste | Evidência        |
|---------|-------|------|---------------|------------------|
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF001 | Não se aplica — o cadastro do equipamento não tem restrição própria; as restrições começam na abertura do ciclo (RN02) | CT-F01 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF002 | RN02, RN21 | CT39 (NF da remessa); CT-F02 (planejado: abertura completa); CT47 (físico), CT59 (físico); CT83 (físico, MQTT) | [CT39](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39NfRegistrada.png) — APROVADO no simulador: registro, exibição e recusas da NF da remessa; CT-F02 não executado, incluindo fornecedor, responsável e prazo; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. [CT83](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct83Nf3Botoes.mp4) — APROVADO: NF da remessa e de retorno por comando, sem integração fiscal (seção 3.4.3). |
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF003 | RN01, RN21 | CT14, CT44; CT-F03 (planejado); CT47 (físico), CT62 (físico) | [CT14 corrigido](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoReutilizado.png) — APROVADO: reutilização no ciclo 2; CT44 — APROVADO no simulador: boot com `ciclo_ativo=false` e vínculo por 3 s ([iniciado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44Iniciado.png), [log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44-vinculo.serial.txt); rodada de 02 e 03/11/2026); CT-F03 não executado; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. |
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF004 | RN01 | CT15 histórico (V1/V2); CT15-HOST (#113); CT-F03 (planejado) | [CT15 histórico](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct15.png): no V2, **PARCIAL**, sem recusa por entrada acessível à época. **CT15-HOST aprovado** (demo e weekly): [`VINCULAR` por `readCommands()`](../src/firmware/main.cpp), [teste de integração host](../src/firmware/tests/firmware_link_command_tests.cpp) e [verificação local](../src/scripts/verify-host.sh); `VINCULO_RECUSADO` com `motivo=ciclo_ativo`, preservando ID, NF, estado e encerramento pelo botão. [Cenário Wokwi atualizado](../src/firmware/tests/wokwi-ci/ct14-16-encerramento.yaml), mas não executado após a correção. **CT-F03 ainda planejado** para concorrência na plataforma com dois dispositivos. |
| P1 Geraldo — P1-C4 Falha | RF005 | RN08, RN22, RN23; HDOP ≤2,0 e data/hora absoluta não implementados nem cobertos | CT19, CT20, CT22, CT43 (parcial); CT52 (físico), CT66 (físico), CT67 (planejado); CT92, CT93 (físico online) | [CT19](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct19.png) e [CT20](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct20.png) — APROVADOS no simulador; [CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22.png) — **REPROVADO (parcial: uptime)**: referência e NVS retidas, mas `uptime_ms` não reiniciou ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt)); CT43 — APROVADO em segundos e minutos para a idade da última posição no LCD, com horas, dias e restauração pendentes ([minutos](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43Minutos.png), [log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43-posicao.serial.txt); rodada de 02 e 03/11/2026); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT92 — APROVADO, com evidência parcial, em 01/12/2026: posição e idade no `status` e no dashboard, sem verificação de HDOP; o que falta fica planejado para a placa v19; CT93 — APROVADO, com evidência parcial, em 02 e 03/12/2026: última posição mantida com a idade após a perda do sinal; a volta do sinal só foi registrada no LCD; o que falta fica planejado para a placa v19 (seção 3.4.4). |
| P1 Geraldo — P1-C3 Lacre aberto | RF006 | RN05 | CT05, CT07, CT18, CT38; CT50 (físico), CT61 (físico), CT65 (físico), CT69 (físico); CT81, CT89, CT94, CT98 (físico online); CT88 (planejado); CT71, CT75 (físico, MQTT) | [CT05](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05Evento.png), [CT07](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct07.png); [CT18](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct18Original.png) — **REPROVADO**: quatro de 20 transições estáveis de 200 ms perdidas sem rede ([log original](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT18-original.serial.txt)); repetido no V2 também REPROVADO, com pulsos curtos lidos como abertura sem rede ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18.serial.txt); rodada de 02 e 03/11/2026); [CT38](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Violacao.png) — APROVADO no simulador: alarme local na violação; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. CT18 APROVADO nas contagens no reteste de 05/11/2026 ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18-reteste.serial.txt)), sem apagar as reprovações históricas. Protótipo físico online: CT81 — APROVADO em 03/12/2026: retirar o fio do anel gerou `VIOLACAO_LACRE` e recolocar gerou `LACRE_FECHADO`; CT89 — APROVADO em 03/12/2026: abertura do anel com ciclo ativo, com alerta no dashboard; CT98 — APROVADO em 03/12/2026, com abertura simulada por MQTT: o dashboard mostrou o lacre violado numa nova sessão; CT88 — PLANEJADO PARA A PLACA V19, não executado na versão final (seção 3.4.4). [CT71](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct71Violacao3Botoes.mp4) e [CT75](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct75Lacre3Botoes.mp4) — APROVADOS: violação e fechamento do lacre simulados por comando, não por contato físico (seção 3.4.3). |
| P1 Geraldo — P1-C3 Lacre aberto | RF007 | RN06 | CT06, CT07, CT11, CT38, CT42; CT49 (físico), CT53 (físico), CT57 (físico); CT88 (planejado); CT85 (físico, MQTT) | [CT06](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06Retirada.png), [CT11](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11.png); [CT38](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38RetiradaAutorizada.png) e [CT42](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42Reaplicado.png) — APROVADOS no simulador: retirada autorizada sem alarme e mensagem de lacre reaplicado; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT88 — PLANEJADO PARA A PLACA V19, não executado na versão final (seção 3.4.4). CT85 — APROVADO: autorização de retirada por comando, sem abrir o lacre dentro e fora da janela (seção 3.4.3). |
| P2 Clarice — P2-C4 Falha (associação direta) | RF008 | RN a definir — política de reconexão Wi-Fi | CT08, CT09; CT70, CT72, CT77 (físico, MQTT); CT-F08 (planejado); CT94, CT95 (físico online); CT96 (planejado) | [CT08](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct08.png), [CT09](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09.png) (BLOQUEADO para confirmação do servidor); CT-F08 não executado. CT08/CT09 são apoio sobre fila e rede simulada, sem comprovação de conexão ou reconexão Wi-Fi real. Conexão ao Wi-Fi e ao broker e retomada depois da queda: CT70, CT72 e CT77 (físico, seção 3.4.3), sem medir o tempo de reconexão. Protótipo físico online: CT94 — APROVADO em 03/12/2026: sete eventos guardados sem Wi-Fi e recebidos pelo broker na ordem depois da reconexão; CT95 — APROVADO em 04/12/2026: senha errada recusada pelo broker e eventos guardados na fila; o reenvio depois da reconexão não foi acompanhado no broker neste ensaio; CT96 — PLANEJADO PARA A PLACA V19, não executado na versão final (seção 3.4.4). |
| P1 Geraldo — P1-C2 Acompanhamento | RF009 | RN05 (envio imediato da violação); RN a definir — contrato de publicação e confirmação MQTT | CT01, CT02; CT70, CT71, CT73, CT74, CT75, CT76, CT77, CT78, CT83, CT84, CT85, CT86 (físico, MQTT); CT-F09 (planejado); CT81, CT87, CT89, CT92, CT93, CT95, CT98 (físico online); CT88, CT96 (planejados); CT90, CT91 (não executados no físico) | [CT01](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01.png), [CT02](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02.png) — diagnóstico e saída Serial observados; publicação MQTT não comprovada no simulador; no protótipo físico, a publicação em `status`, `evento`, `online` e `cmd/resposta` foi observada no MQTT Explorer (seção 3.4.3), com QoS 0 e sem ACK; CT-F09 não executado. Protótipo físico online: CT81 — APROVADO em 03/12/2026: retirar o fio do anel gerou `VIOLACAO_LACRE` e recolocar gerou `LACRE_FECHADO`; CT87 — APROVADO, com adaptação, em 30/11/2026: encerramento pelo dashboard recusado com `lacre_aberto` e aceito com o anel fechado; CT89 — APROVADO em 03/12/2026: abertura do anel com ciclo ativo, com alerta no dashboard; CT92 — APROVADO, com evidência parcial, em 01/12/2026: posição e idade no `status` e no dashboard, sem verificação de HDOP; o que falta fica planejado para a placa v19; CT93 — APROVADO, com evidência parcial, em 02 e 03/12/2026: última posição mantida com a idade após a perda do sinal; a volta do sinal só foi registrada no LCD; o que falta fica planejado para a placa v19; CT95 — APROVADO em 04/12/2026: senha errada recusada pelo broker e eventos guardados na fila; o reenvio depois da reconexão não foi acompanhado no broker; CT98 — APROVADO em 03/12/2026, com abertura simulada por MQTT: o dashboard mostrou o lacre violado numa nova sessão; CT88 — PLANEJADO PARA A PLACA V19, não executado na versão final; CT96 — PLANEJADO PARA A PLACA V19, não executado na versão final; CT90 e CT91 — NÃO EXECUTADOS no protótipo físico (seção 3.4.4). |
| P2 Clarice — P2-C4 Falha | RF010 | RN09, RN22 | CT08, CT09, CT10, CT21, CT22, CT42; CT63 (físico), CT64 (físico), CT65 (físico), CT72 (físico, MQTT), CT77 (físico, MQTT), CT67 (planejado), CT68 (planejado); CT94, CT95 (físico online); CT96 (planejado) | [CT08](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct08.png), [CT09](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09.png) (BLOQUEADO para confirmação do servidor), [CT10](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10.png); [CT21](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct21.png) — APROVADO no limite de 16 diagnósticos NVS ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT21.serial.txt)); [CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22.png) — **REPROVADO (parcial: uptime)** no critério de reinício de `uptime_ms`, com retenção das filas verificada ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt)); [CT42](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42SemSinal.png) — APROVADO no simulador: mensagens "Sem sinal / na fila" e "Sinal ok / enviados" (reenvio simulado); no CT08 a tela "Sem sinal" não foi executada, e a captura mostra a mesma tela do CT05; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT94 — APROVADO em 03/12/2026: sete eventos guardados sem Wi-Fi e recebidos pelo broker na ordem depois da reconexão; CT95 — APROVADO em 04/12/2026: senha errada recusada pelo broker e eventos guardados na fila; o reenvio depois da reconexão não foi acompanhado no broker neste ensaio; CT96 — PLANEJADO PARA A PLACA V19, não executado na versão final (seção 3.4.4). |
| P1 Geraldo — P1-C2 Acompanhamento | RF011 | RN07 | CT02 | [CT02](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02.png) |
| P1 Geraldo — P1-C2 Acompanhamento; P2 Clarice — P2-C3 Prazo legal; P3 Izidio — P3-C2 ICMS por safra | RF012 | RN12, RN13 | CT03, CT04; CT-F12 (planejado) | [CT03](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03.png), [CT04](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04.png); CT-F12 não executado. CT03/CT04 usam relógio acelerado e não comprovam cálculo a partir da emissão da NF. |
| P1 Geraldo — P1-C2 Acompanhamento; P3 Izidio — P3-C2 ICMS por safra | RF013 | RN04, RN19 | CT03, CT37 | [CT03](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03.png); [CT37](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37Atraso.png) — APROVADO no simulador: "ATRASO: N dias" no LCD |
| P1 Geraldo — P1-C2 Acompanhamento; P3 Izidio — P3-C2 ICMS por safra | RF014 | RN03, RN04 | CT04 | [CT04](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04.png); CT04 com limiar 10 e com 150 APROVADO no V2 ([limiar 150](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar150V2.png), [log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct04-limiar150.serial.txt); rodada de 02 e 03/11/2026) |
| P1 Geraldo — P1-C2 Acompanhamento; P1-C4 Falha | RF015 | RN08, RN15; HDOP ≤2,0 e data/hora absoluta não implementados nem cobertos | CT19, CT20, CT22; CT-F15 (planejado); CT92, CT98, CT99 (físico online, apoio) | [CT19](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct19.png) e [CT20](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct20.png) — APROVADOS no simulador; [CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22.png) — **REPROVADO (parcial: uptime)**: referência e NVS retidas, mas `uptime_ms` não reiniciou ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt)); CT-F15 não executado. As capturas de GNSS não comprovam a listagem de equipamentos no painel. Protótipo físico online: CT92 — APROVADO, com evidência parcial, em 01/12/2026: posição e idade no `status` e no dashboard, sem verificação de HDOP; o que falta fica planejado para a placa v19; CT98 — APROVADO em 03/12/2026, com abertura simulada por MQTT: o dashboard mostrou o lacre violado numa nova sessão; CT99 — APROVADO, com evidência parcial, no reteste de 25/11/2026: última telemetria preservada sem acesso ao broker; o aviso geral só foi conferido em teste automatizado (seção 3.4.4). |
| P2 Clarice — P2-C2 Encerramento do ciclo; P3 Izidio — P3-C3 Falha | RF016 | RN11, RN20, RN25 | CT14, CT16; CT56 (físico), CT57 (físico), CT58 (físico), CT87 (físico, MQTT); CT83, CT84 (físico, MQTT); [CT104](#ct104) (host) | [CT14 corrigido](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14Corrigido.png) — APROVADO com dois encerramentos, ciclo inativo e dias zero ([log do reteste de 23/10](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT14-2026-10-23.serial.txt)); CT16 APROVADO nas recusas por [lacre aberto](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoLacreAberto.png) e [NF ausente](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoNfAusente.png); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. [CT83](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct83Nf3Botoes.mp4) — APROVADO, e CT84 — APROVADO, com ressalva: encerramento por comando e pelo dashboard (seção 3.4.3). CT104 cobre a exceção RN25 no painel e no firmware em host, sem ensaio com a placa. |
| P2 Clarice — P2-C2 Encerramento do ciclo; P3 Izidio — P3-C1 Histórico para o BI | RF017 | RN11, RN12 | CT14; CT-F17 (planejado); CT62 (físico), CT68 (planejado) | [CT14 corrigido](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14Corrigido.png) — APROVADO: [reutilização no ciclo 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoReutilizado.png) e contador de encerramentos 1/2 ([log do reteste de 23/10](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT14-2026-10-23.serial.txt)); histórico após corte físico de energia ainda pendente; CT-F17 não executado; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. |
| P1 Geraldo — P1-C2 Acompanhamento; P2 Clarice — P2-C1 Retorno sem aviso | RF018 | RN18 | CT-F18 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C2 Acompanhamento (associação indireta) | RF019 | RN10 | CT12, CT13, CT23; CT51 (físico), CT60 (físico); CT90, CT91 (não executados no físico) | [CT12](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12.png), [CT13](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct13Isolado.png); [CT23](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23.png) — APROVADO com percentuais sintéticos 0/50/100%, uma falha do sensor em zero e nenhum alerta falso de bateria baixa ([log CT17/CT23](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT17-CT23.serial.txt)); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. CT12/CT13/CT23 repetidos e aprovados em 04–05/11/2026 ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23-reteste.serial.txt)); sem ensaio de autonomia. Protótipo físico online: CT90 e CT91 — NÃO EXECUTADOS no protótipo físico (seção 3.4.4). |
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF020 | RN16 | CT-F20 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C2 Acompanhamento (associação transversal) | RF021 | RN15 | CT105 | Aprovado para a recusa sem credencial válida no painel e no banco (seção 3.4.5). |
| P1 Geraldo — P1-C2 Acompanhamento (associação transversal) | RF021 | RN15, RN17, RN18 | CT-F21 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C2 Acompanhamento; P3 Izidio — P3-C2 ICMS por safra | RF022 | RN15 (acesso autenticado ao painel); sem regra de negócio adicional para renderização dos gráficos | CT-F22 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C2 Acompanhamento; P1 Geraldo — P1-C3 Lacre aberto | RF023 | RN15, RN17, RN18 | CT-F23 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P3 Izidio — P3-C1 Histórico para o BI | RF024 | RN15 | CT-F24 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C4 Falha | RF025 | RN14 | CT-F25 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P2 Clarice — P2-C3 Prazo legal | RF026 | RN13 | CT-F26 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C2 Acompanhamento | RF027 | RN10 | CT12, CT13, CT23; CT60 (físico); CT90, CT91 (não executados no físico) | [CT12](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12.png), [CT13](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct13Isolado.png); [CT23](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23.png) — APROVADO com percentuais sintéticos 0/50/100%, uma falha do sensor em zero e nenhum alerta falso de bateria baixa ([log CT17/CT23](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT17-CT23.serial.txt)); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. CT12/CT13/CT23 repetidos e aprovados em 04–05/11/2026 ([log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23-reteste.serial.txt)); sem ensaio de autonomia. Protótipo físico online: CT90 e CT91 — NÃO EXECUTADOS no protótipo físico (seção 3.4.4). |
| P1 Geraldo — P1-C2 Prazo preventivo | RF028 | RN19 | CT-F28 (planejado) | Planejado: alerta pré-vencimento ainda não implementado, validar com parceiro |
| P2 Clarice — P2-C2 Retorno físico pendente | RF029 | RN20, RN11 | CT-F29 (planejado) | Planejado: separar recebimento físico, conferência, baixa NF e encerramento |
| P1 Geraldo — P1-C2 Acompanhamento | RF030 | RN a definir — faixas e destinatários do escalonamento; tratamento do alerta segue a RN18 | CT-F30 (planejado) | Não executado; cenário e dependências no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados). |
| P1 Geraldo — P1-C4 Falha | RF031 | RN22, RN08, RN09; HDOP ≤2,0 e data/hora absoluta não implementados nem cobertos | CT45; CT66 (físico), CT67 (planejado); CT93 (físico online) | CT45 — APROVADO no simulador para o motivo `sem_fix`, com os dois eventos não críticos na fila e reenviados na ordem; `sem_dados` não exercitado nessa rodada (coberto depois pelo CT66 físico); `sinal_fraco` sem teste ([fila](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct45Fila.png), [log sem rede](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct45-gnss.serial.txt); rodada de 02 e 03/11/2026); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT93 — APROVADO, com evidência parcial, em 02 e 03/12/2026: última posição mantida com a idade após a perda do sinal; a volta do sinal só foi registrada no LCD; o que falta fica planejado para a placa v19 (seção 3.4.4). |
| P1 Geraldo — P1-C3 Lacre aberto | RF032 | RN05 | CT38; CT50 (físico), CT69 (físico); CT81, CT89 (físico online); CT88, CT96 (planejados); CT71 (físico, MQTT) | [Violação](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Violacao.png), [fechado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Fechado.png), [limite de 30 s](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Limite30s.png) e [retirada autorizada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38RetiradaAutorizada.png) — APROVADO no simulador, com quatro vídeos, entre eles o [vídeo do LED](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-led.mkv); cadência elétrica do buzzer não medida; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT81 — APROVADO em 03/12/2026: retirar o fio do anel gerou `VIOLACAO_LACRE` e recolocar gerou `LACRE_FECHADO`; CT89 — APROVADO em 03/12/2026: abertura do anel com ciclo ativo, com alerta no dashboard; CT88 — PLANEJADO PARA A PLACA V19, não executado na versão final; CT96 — PLANEJADO PARA A PLACA V19, não executado na versão final (seção 3.4.4). [CT71](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct71Violacao3Botoes.mp4) — APROVADO: mensagem no LCD e buzzer na violação por comando (seção 3.4.3). |
| P1 Geraldo — P1-C1 Saída com TAG e lacre | RF033 | RN02 | CT39; CT59 (físico); CT83 (físico, MQTT) | [CT39](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39NfRegistrada.png) — APROVADO no simulador: NF registrada e exibida, 15 caracteres aceitos, recusas por caractere inválido, comprimento e falta de ciclo ([6 capturas](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39SemCiclo.png)); ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. [CT83](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct83Nf3Botoes.mp4) — APROVADO: NF da remessa por comando exibida no LCD e número inválido recusado (seção 3.4.3). |
| P1 Geraldo — P1-C2 Acompanhamento | RF034 | Não se aplica — comportamento de interface definido no RF; metas de usabilidade nos RNFs | CT36, CT37, CT40; CT46 (físico), CT52 (físico), CT54 (físico), CT55 (físico); CT97 (físico online); CT90 (não executado no físico); CT74, CT78 (físico, MQTT) | [CT36](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Nf.png), [CT37](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37AntesPrazo.png) e [CT40](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40Apagado.png) — APROVADOS no simulador: navegação circular, prazo no LCD e apagamento com despertar; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. CT40 repetido e aprovado em 05/11/2026: [apagado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40ApagadoReteste.png), [primeiro avançar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroAvancarReteste.png), [segundo avançar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoAvancarReteste.png), [primeiro voltar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroVoltarReteste.png), [segundo voltar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoVoltarReteste.png). CT97 — APROVADO, com ressalva, em 03/12/2026: [vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.mp4) com as telas do LCD comparadas ao dashboard. Protótipo físico online: CT90 — NÃO EXECUTADO no protótipo físico (seção 3.4.4). [CT74](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct74Comandos3Botoes.mp4) e [CT78](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct78Desligado3Botoes.mp4) — APROVADOS: troca de telas por comando e recusa com o dispositivo desligado (seção 3.4.3). |
| P1 Geraldo — P1-C3 Lacre aberto | RF035 | RN21 (início) e RN11 (encerramento); feedback e duração das mensagens definidos no RF | CT41, CT42; CT47 (físico), CT48 (físico), CT49 (físico), CT50 (físico), CT53 (físico), CT56 (físico), CT57 (físico), CT58 (físico), CT69 (físico); CT87 (físico online) | [CT41](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemAutorizar.png) e [CT42](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42AposViolacao.png) — APROVADOS no simulador: contagem dos 3 s, soltura antecipada e mensagens temporárias; ver [evidências físicas e limites](#rtm-cobertura-fisica) abaixo. Protótipo físico online: CT87 — APROVADO, com adaptação, em 30/11/2026: encerramento pelo dashboard recusado com `lacre_aberto` e aceito com o anel fechado (seção 3.4.4). |
| P1 Geraldo — P1-C2 Acompanhamento | RF036 | RN23, RN26 | CT100 (simulação em painel); CT104 (host) | CT100 aprovado em simulação. [CT104](#ct104) cobre em host posição sem fix atual, confirmação da saída e intervalo por proximidade. A [observação de 07/12](#cerca-virtual-em-campo) registrou duas transições automáticas com o protótipo em protoboard. A validação formal de campo dos limiares da RN23 segue pendente. |
| P1 Geraldo — P1-C3 Lacre aberto | RF037 | RN23, RN24; apoio RN05 | CT101 (simulação em painel); testes do firmware em host | O CT101 registrou o envio do comando ao sair sem NF. Os [testes em host](#prototipo-final-testes) cobrem o descarte de alarme repetido. O acionamento físico do buzzer pelo comando e o cenário de oficina da RN24 seguem sem ensaio formal. |


**Casos de teste transversais:** [CT17](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17.png) (APROVADO no simulador, [log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT17-CT23.serial.txt)) e CT35 ([desligado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35Desligado.png), [religado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35.png)) verificam aspectos transversais e, por isso, não são atribuídos a um RF ou a uma RN específicos nesta matriz.

Os resultados dos CT17–CT23 correspondem às execuções de 23/10/2026 descritas na seção 3.4.1, com capturas, logs, configuração e limitações. As aprovações são funcionais no simulador; CT22 permanece reprovado, CT18 foi aprovado no reteste de 05/11/2026, e CT09 depende da confirmação de entrega pelo servidor, que o simulador não tem; no protótipo físico, a chegada ao broker foi observada nos CT72 e CT77.

A proposta de RNFs, a máquina de estados de energia (com os modos de economia do ESP32 [21]) e os CT24–CT34 estão no [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md), que compara o LC76G-PA escolhido com o u-blox MAX-M10S [23, 24], para revisão nas próximas sprints.


**Legenda de prova:** `Físico` comprova somente o cenário de bancada e suas limitações, `Simulado` comprova comportamento no Wokwi, `Host` valida funções isoladas, `Planejado` carece de implementação e `Bloqueado` carece de infraestrutura/ACK externo. A existência de JSON na Serial não comprova MQTT, dashboard, autenticação ou notificação.

**Regras de associação:** CT08–09 tratam **chave de rede simulada**, não teste de Wi-Fi RF008; CT19–20 validam amostragem GNSS, não listagem de dashboard RF015; CT14 valida encerramento/reuso simulado, não consulta ao histórico persistente completo RF017; CT03–04 exercitam relógio acelerado, não a data fiscal da NF RF012. Esses requisitos seguem planejados em sua totalidade. [Matriz de cobertura detalhada e CTs planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md).

#### Resultados por asserção: CT18 e CT22

Os sufixos abaixo identificam asserções dos casos existentes, não novas execuções. CT18.a/CT18.b foram reexecutadas em 05/11/2026; CT22.a–CT22.c descrevem a mesma rodada histórica de 23/10/2026.

| Asserção / rodada | RF e RN relacionados | Resultado observado | Evidência e limite |
|---|---|---|---|
| CT18.a — transições estáveis, reteste 05/11 | RF006 / RN05 | APROVADO nas contagens: 20 transições por condição | [Log do reteste](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18-reteste.serial.txt); não mede latência externa nem contato definitivo. |
| CT18.b — pulsos de 20/40 ms, reteste 05/11 | RF006 / RN05 | APROVADO nas contagens: nenhum evento nesses pulsos | Mesmo [log](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18-reteste.serial.txt); as reprovações de 23/10 e 02–03/11 permanecem históricas. |
| CT22.a — reinício do uptime, V1 | RF005, RF010, RF015 / RN08, RN09 | REPROVADO: `uptime_ms` continuou crescente após reset | [Log CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt); caso global **REPROVADO (parcial: uptime)**. |
| CT22.b — retenção das filas, V1 | RF010 / RN09 | Retenção observada: `q0..q2` e `p0..p3` reapareceram sem alterações | Mesmo [log CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt); não prova todos os cortes durante gravação nem ACK. |
| CT22.c — retenção da referência, V1 | RF005; apoio RF015 / RN08 | Retenção observada: referência A preservada e B comparado com A (150,11 m) | Mesmo [log CT22](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt); sem fix, idade histórica nula. Não comprova painel, data/hora absoluta ou HDOP. |

#### Evidências da repetição no Wokwi V2

Esta tabela oferece a visão inversa CT→RF/RN e complementa a coluna Evidência da RTM, sem substituir resultados V1. As associações incluem apoio parcial, com os limites da tabela funcional; não significam cobertura integral. Ausência de print individual não significa ausência de execução quando há log; ausência de reteste mantém apenas o resultado histórico. Os CT36–CT45 acima pertencem ao Wokwi V2, na seção 3.4.1.

| CT | RF associado | RN associada | Situação V2 (02–03/11/2026) | Evidência disponível | Limite de cobertura |
| --- | --- | --- | --- | --- | --- |
| CT01 | RF009 | — | APROVADO (simulador) | [ct01V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01V2.png); [v2-ct01-ct03.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct01-ct03.serial.txt) | Boot sem ciclo: STATUS e NF não informada; envio à plataforma não verificado. |
| CT02 | RF009, RF011 | RN07 | APROVADO (simulador) | [v2-ct01-ct03.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct01-ct03.serial.txt) | STATUS_SEMANAL nos dias 7 e 14 após vínculo; sem PNG V2 individual. |
| CT03 | RF012, RF013 | RN04, RN12, RN13 | APROVADO (simulador) | [ct03V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03V2.png); [v2-ct01-ct03.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct01-ct03.serial.txt) | ALERTA_ATRASO único no dia 6; LCD mostra atraso. |
| CT04 | RF012, RF014 | RN03, RN04, RN12, RN13 | APROVADO (limiares 10 e 150) | [ct04Limiar10V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar10V2.png), [ct04Limiar150V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar150V2.png); [v2-ct04-limiar10.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct04-limiar10.serial.txt), [v2-ct04-limiar150.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct04-limiar150.serial.txt) | ALERTA_PERMANENCIA único em cada limiar na Serial; o LCD não indica a permanência. |
| CT05 | RF006 | RN05 | APROVADO (detecção local) | [ct05V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05V2.png); [v2-ct05-ct07.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct05-ct07.serial.txt) | Violação e fechamento locais; plataforma não validada. |
| CT06 | RF007 | RN06 | APROVADO (simulador) | [ct06V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06V2.png); [v2-ct05-ct07.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct05-ct07.serial.txt) | Retirada autorizada e lacre reaplicado no simulador. |
| CT07 | RF006, RF007 | RN05, RN06 | APROVADO (simulador) | [v2-ct05-ct07.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct05-ct07.serial.txt) | Autorização expirada produz violação; sem PNG V2 próprio. |
| CT08 | RF008, RF010 | RN09, RN22 | PARCIAL (fila aprovada; tela não executada) | [v2-ct08-ct09.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct08-ct09.serial.txt) | Fila sem rede comprovada; tela "Sem sinal" não executada e sem captura. |
| CT09 | RF008, RF010 | RN09, RN22 | BLOQUEADO (ACK do servidor; no V2 não há broker) | [ct09V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09V2.png); [v2-ct08-ct09.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct08-ct09.serial.txt) | Reenvio e fila zero na Serial; entrega/ACK no servidor não comprovados. Revisão: a `cmd/resposta` confirma cada comando recebido, não a entrega de eventos; a chegada de eventos ao broker é verificada por observação nos CT72 e CT77 (protótipo físico). Um ACK de entrega ao dispositivo exige QoS 1 ou resposta própria, o que o contrato atual não prevê (RN a definir). |
| CT10 | RF010 | RN09, RN22 | APROVADO (fila simulada) | [v2-ct10a.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct10a.serial.txt), [v2-ct10b.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct10b.serial.txt) | Descarte de não críticos, preservação de violação e resumo de quatro; sem PNG V2. |
| CT11 | RF007 | RN06 | APROVADO (estímulos manuais) | [ct11V2Contagem.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11V2Contagem.png); [v2-ct11.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct11.serial.txt) | Gestos curtos e um longo; não foram aplicados pulsos automáticos de 20 ms. |
| CT12 | RF019, RF027 | RN10 | APROVADO (simulador) | [v2-ct12-ct13-ct23.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23.serial.txt) | Histerese com entrada sintética; sem medição da bateria física. |
| CT13 | RF019, RF027 | RN10 | APROVADO (diagnóstico simulado) | [v2-ct12-ct13-ct23.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23.serial.txt) | ADC zero gera falha; não testa divisor real. |
| CT14 | RF003, RF016, RF017 | RN01, RN11, RN12, RN21 | APROVADO (simulador) | [ct14V2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14V2.png); [v2-ct14-ct16.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct14-ct16.serial.txt) | Encerramento e abertura do ciclo 2 no V2; manter reteste V1 de 23/10. |
| CT15 | RF004 | RN01 | PARCIAL (histórico Wokwi V2) | [v2-ct14-ct16.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct14-ct16.serial.txt) | Rodada anterior à #113: sem segundo ciclo, mas sem `VINCULO_RECUSADO`. Preservado como evidência histórica; reteste Wokwi do cenário atualizado pendente. |
| CT15-HOST (#113) | RF003, RF004, RF016, RF017 | RN01, RN11 | **APROVADO (host, demo + weekly; não Wokwi)** | [Teste automatizado](../src/firmware/tests/firmware_link_command_tests.cpp) · [roteiro host](../src/scripts/verify-host.sh) | Por `Serial.inject()` → `readCommands()` → `requestLink()`, a tentativa `VINCULAR` com ciclo ativo emite uma recusa e preserva ID, NF remessa/retorno, dias e contexto; sem ciclo inicia vínculo, e o botão de 3 s conserva encerramento/recusas. Não testa o backend, a placa física ou Wokwi após a correção. |
| CT16 | RF016 | RN11 | APROVADO (duas recusas) | [v2-ct14-ct16.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct14-ct16.serial.txt) | NF ausente e lacre aberto impedem encerramento; sem PNG V2 próprio. |
| CT17 | Transversal | — | APROVADO (interface simulada) | [ct17V2Tela2.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela2.png), [ct17V2Tela3.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela3.png), [ct17V2Tela4.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela4.png), [ct17V2Tela5.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela5.png); [v2-ct17-ct35.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct17-ct35.serial.txt) | Navegação circular no LCD; evidência transversal. |
| CT18 | RF006 | RN05 | REPROVADO (abertura falsa sem rede) | [v2-ct18.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18.serial.txt) | Pulsos de 20/40 ms lidos como abertura; falsa VIOLACAO_LACRE, sem latência instrumentada. |
| CT19 | RF005, RF015 | RN08, RN22 | NÃO REEXECUTADO NO V2 | Sem evidência V2; consultar a execução V1 na tabela funcional. | Manter somente resultado V1 (23/10); sem alegar evidência V2. |
| CT20 | RF005, RF015 | RN08, RN22 | NÃO REEXECUTADO NO V2 | Sem evidência V2; consultar a execução V1 na tabela funcional. | Manter somente resultado V1 (23/10); sem alegar evidência V2. |
| CT21 | RF010 | RN09, RN22 | NÃO REEXECUTADO NO V2 | Sem evidência V2; consultar a execução V1 na tabela funcional. | Manter somente resultado V1 (23/10); sem alegar evidência V2. |
| CT22 | RF005, RF010, RF015 | RN08, RN09, RN22 | NÃO REEXECUTADO NO V2 | Sem evidência V2; consultar a execução V1 na tabela funcional. | CT22 segue REPROVADO no V1; não houve reteste V2. |
| CT23 | RF019, RF027 | RN10 | APROVADO (entrada sintética) | [v2-ct12-ct13-ct23.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23.serial.txt) | Entrada sintética 0/50/100%; não calibra bateria física. |
| CT35 | Transversal | — | PARCIAL (religamento; silêncio pendente) | [ct35V2Desligado.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Desligado.png), [ct35V2Religado.png](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Religado.png); [v2-ct17-ct35.serial.txt](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct17-ct35.serial.txt) | Desligamento/religamento observados; silêncio durante intervalo sem captura Serial. |

#### Rastreabilidade dos requisitos não funcionais

Os IDs remetem às fichas da seção 3.3.3. Cada vínculo indica verificação parcial ou planejada, não aprovação do RNF inteiro. **Conferência de regra de acesso:** RN15 é transversal às consultas/tratamentos do painel RF015/RF022/RF023, além dos RF021/RF024 que implementam autenticação. O RF034 pertence ao LCD local e **não** está submetido à RN15; seus CTs não comprovam login no painel, que foi conferido à parte no [CT105](#ct105). No RF015, os CT19/20/22 avaliam posição (RN08), **não** autenticação (RN15): a regra de acesso é dependência transversal da futura listagem, a testar pelo CT-F21/CT-F15. Os CT-F e CT-U01 estão descritos no [plano de testes planejados](outros/3-desenvolvimento-resultados/validacao-e-limites-sprint1.md#cenarios-planejados); CT24–CT34 estão no [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md) e CT-Q01/CT-Q02 constam do mesmo plano de testes planejados. Capturas e logs dos testes executados estão nas tabelas acima; os ensaios planejados ainda não possuem evidência de execução.

| RNF / característica | RF relacionados | RN relacionadas | Verificação por requisito específico | Evidência disponível | Situação e lacuna |
|---|---|---|---|---|---|
| RNF01 — Adequação funcional | RF002, RF003, RF004, RF005, RF006, RF007, RF013, RF014, RF016, RF017, RF029, RF031 | RN01, RN02, RN04, RN05, RN06, RN08, RN11, RN20, RN21, RN22 | RNF01.1: CT19, CT20, CT22, CT43; RNF01.2: CT05, CT07, CT18, CT24, CT31; RNF01.3: CT02–CT07, CT14–CT16, CT37–CT39, CT44 e CT-F01, CT-F02, CT-F03, CT-F08, CT-F09, CT-F12, CT-F15, CT-F17, CT-F18, CT-F29; apoio físico: CT47–CT50, CT52, CT53, CT56–CT59, CT61, CT65, CT66, CT69; CT67 planejado; apoio físico online: CT92 | Registros Wokwi das tabelas acima; CT24, CT31 e CT-F não executados; ensaios físicos e limites na tabela abaixo; CT92 com evidência parcial (seção 3.4.4) | Parcial: CT18 aprovado nas contagens em 05/11, preservadas reprovações anteriores; CT22 histórico reprovado. A bancada cobre funções locais, sem todos os RFs do ciclo previstos em RNF01.3 nem ciclo completo na plataforma; precisão GNSS e contato definitivo pendentes. |
| RNF02 — Eficiência de desempenho | RF005, RF006, RF007, RF008, RF009, RF011, RF018, RF019, RF027 | RN05, RN06, RN07, RN08, RN10 | RNF02.1: CT32; RNF02.2: CT27; RNF02.3: CT26, CT28; RNF02.4: CT32, CT34 | Ensaios planejados, sem medição física de carga ou recebimento na plataforma; CT71 e CT73 (3.4.3) mostram o evento e o `offline` no broker, sem medida de latência | Não verificado: 365 dias e p95 de 30 minutos são referências provisórias; orçamento por ciclo, L_det e L_aut dependem de limites a validar. Serial e intervalo simulado não comprovam essas metas. |
| RNF03 — Compatibilidade | RF002, RF005, RF009, RF015, RF017, RF024, RF029 | RN02, RN08, RN15, RN20 | RNF03.1, RNF03.3, RNF03.4 e RNF03.5: CT-F24, com CT-F02, CT-F15, CT-F17 e CT-F29 como apoio; RNF03.2: CT-F02 e conferência da TAG no campo complementar de NF fictícia | Nenhum ensaio de API executado | Planejado: CT-F24 deve seguir o lote e os critérios de RNF03.1 e RNF03.3–RNF03.5 (12 ciclos, 5 alterações e 30 consultas), sem tratar o cenário genérico como aprovação. Campo complementar da NF depende do Fiscal; contrato e limites da API dependem de homologação. |
| RNF04 — Usabilidade | RF005, RF015, RF017, RF022, RF023, RF029, RF031, RF034 | RN08, RN20, RN22 | RNF04.1, RNF04.3 e RNF04.4: CT-U01, com CT-F15, CT-F17, CT-F22, CT-F23 e CT-F29 como apoio funcional; RNF04.2: CT19, CT22, CT43; apoio físico a RNF04.2: CT52, CT66; CT67 planejado; apoio físico online a RNF04.2: CT92, CT93 | CT19 aprovado no simulador; CT22 reprovado no ambiente; CT43 parcial em segundos/minutos. CT36, CT37 e CT40–CT42 comprovam somente comportamento do LCD; CT52/CT66 físicos com limites abaixo, interface CT46/CT55 apenas funcional. CT92 e CT93 com evidência parcial (seção 3.4.4) | Parcial: o ensaio moderado de 9 participantes/18 tarefas não foi executado. O KPI-02 anterior é indicador de piloto e não substitui os critérios específicos de RNF04.1, RNF04.3 e RNF04.4. Não há aprovação de acessibilidade ou compreensão por usuários. |
| RNF05 — Confiabilidade | RF005, RF006, RF010, RF011, RF013, RF014, RF017, RF031 | RN03, RN04, RN05, RN07, RN08, RN09, RN11, RN22 | RNF05.1: CT18, CT24, CT31; RNF05.2: CT21, CT22, CT29, CT33; RNF05.3: CT09, CT10, CT33; RNF05.4: CT24, CT25, CT29; RNF05.1: CT61, CT65; RNF05.2: CT62 e CT68 (planejado); RNF05.3: CT63, CT64, CT72, CT77 e CT67 (planejado); apoio físico online a RNF05.3: CT95 | CT18 reprovado nas rodadas anteriores e aprovado nas contagens em 05/11; CT65 físico aprovado com ressalva. CT22 histórico reprovado; CT62 aprova reinício de uptime e restauração de ciclo/lacre. CT63/CT64 aprovam fila e reenvio na Serial; CT72/CT77 aprovam o envio da fila ao broker; CT09 BLOQUEADO por ACK. CT95 aprovado, sem acompanhar o reenvio no broker (seção 3.4.4) | Cobertura parcial: persistência de toda a fila e posição, recebimento sem duplicações na plataforma e suspensão ainda não comprovados. CT24–CT34 e CT67/CT68 permanecem planejados. |
| RNF06 — Segurança | RF007, RF009, RF020, RF021, RF023, RF024 | RN06, RN15, RN16, RN17, RN18 | RNF06.1 e RNF06.7: CT-F21 e CT-F24; RNF06.2: CT-F23; RNF06.3: CT34; RNF06.4: CT-F20; RNF06.5: inspeção de tráfego/configuração nos CT-F09, CT-F21 e CT-F24; RNF06.6: aceite documental da política da seção 3.1.6; apoio físico: CT86 e CT95 (apoio ao RNF06.4) | CT105 aprovado para o RNF06.1 no painel e no banco (seção 3.4.5); CT86 e CT95 aprovados como apoio (seção 3.4.4); CT06/CT07/CT11 só verificam autorização local, sem canal autenticado | Não verificado: matriz de acesso, autorização por canal autenticado, inspeção de TLS e aceite TI/Jurídico. Botão local e lacre físico não comprovam cibersegurança. |
| RNF07 — Manutenibilidade | RF003, RF004, RF016, RF017; aspectos transversais | RN01, RN11; aspectos transversais | RNF07.1: CT17, CT24, CT29; RNF07.4: CT-Q02 (repetição de cenário por versão/configuração, planejado); RNF07.2: testes de regras, CT15-HOST (#113) e verificação local; RNF07.3: CT-Q01 (reprodução de defeito a partir do registro, planejado) | [Roteiro host](../src/scripts/verify-host.sh), [CT15-HOST](../src/firmware/tests/firmware_link_command_tests.cpp), [verificação Windows](../src/scripts/verify.ps1) e logs CT17 disponíveis; CT24/CT29 não executados | Parcial como insumo: CT15-HOST exercita um caso de regressão de RN01/RN11, mas não comprova a meta de 100% dos registros completos, duas repetições sem divergência nem reprodução de um defeito. CT-Q01/Q02 permanecem planejados. |
| RNF08 — Portabilidade | RF005, RF006, RF008, RF009, RF010, RF011, RF019, RF027, RF031 | RN05, RN07, RN08, RN09, RN10, RN22 | RNF08.1: repetir CT02, CT03, CT04, CT08, CT09, CT10, CT14 após troca de transporte; RNF08.2: CT26, CT28; RNF08.3: repetir CT19/CT20 após troca pelo MAX-M10S; RNF08.4 e RNF08.5: CT31; RNF08.6: CT28 (planejados) | Simulador e bancada com NEO-6M e, na Sprint 4, o ATGM336H-5N no CT92 e no CT93 (seção 3.4.4), sem comparativo de transporte nem equivalência entre os dois módulos | Não verificado: exige transporte de produção escolhido, comparação do driver com o ATGM336H-5N e contrato de simulação. Resultados anteriores à troca não comprovam substituibilidade. Os RNF08.4–RNF08.6 são requisitos físicos complementares de adaptação ao ambiente, não evidência de portabilidade do software. |
| RNF-REST02 — referência técnica de RNF08.4, RNF08.5 e RNF08.6 | RF005, RF006, RF019, RF027 | RN05, RN08, RN10 | CT28 (antena/invólucro), CT31 (fixação/lacre) | Ensaios físicos planejados, sem evidência | Pendente: condições e limites físicos/GNSS a validar antes do ensaio; não implica certificação; restrições físicas desdobradas em RNF08.4–RNF08.6 na seção 3.3.3. |

#### Protótipo físico com MQTT (CT70 a CT88)

Os CT70 a CT78 e CT83 a CT85 estão na seção 3.4.3 e usam o protótipo de 3 botões ligado ao EMQX Cloud; o CT81 e os CT86 a CT88 estão na seção 3.4.4. Cada um aparece ligado a RF e RN; a aprovação vale para o cenário descrito, não para o RF inteiro. Estado em 04/12/2026, com a situação do CT88 e do CT96 atualizada na versão final (seção 3.4.5). Fonte: registros do grupo (seções 3.4.3 e 3.4.4).

| CT | RF relacionado | RN relacionada | RNF / alcance | Situação | Limite de cobertura |
|---|---|---|---|---|---|
| CT70 | RF008, RF009 | RN a definir — contrato MQTT e política de reconexão | Apoio RNF05.3; RNF06.5 (TLS) não inspecionado | APROVADO | Conexão ao Wi-Fi e ao broker em cerca de 7 s; `online` e `status` retidos; reconexão repetida não medida |
| CT71 | RF006, RF009, RF032 | RN05 | Apoio RNF02.1 (sem latência medida) | APROVADO | Violação por comando `lacre`, não por contato físico; `evento` e `status` conferidos no MQTT Explorer |
| CT72 | RF008, RF010 | RN09 | RNF05.3 | APROVADO | Fila enviada ao broker na ordem; QoS 0, sem ACK; amostra pequena |
| CT73 | RF009 | RN a definir — silêncio do dispositivo (RN14 depende da plataforma) | Apoio RNF05 | APROVADO | Last Will `offline` em cerca de 34 s (limite de 45 s); não é alerta de silêncio do painel |
| CT74 | RF009, RF034 | RN a definir — contrato MQTT | — | APROVADO | `avancar` e `voltar` por comando; resposta em `cmd/resposta` |
| CT75 | RF006, RF009 | RN05 | — | APROVADO | Lacre aberto e fechado por comando, com `evento` e `status` |
| CT76 | RF009 | RN a definir — contrato MQTT | — | APROVADO | Recusas com motivo (`acao_desconhecida`, `lacre_ja_aberto`, `lacre_ja_fechado`, `json_vazio`) |
| CT77 | RF008, RF009, RF010 | RN09 | RNF05.3 | APROVADO | Rede desligada por comando por tempo definido; fila enviada ao fim; sem ACK |
| CT78 | RF009, RF034 | RN a definir — contrato MQTT | — | APROVADO | `desligar`, `ligar` e recusa `dispositivo_desligado`; sem medir consumo |
| CT81 | RF006, RF009, RF032 | RN05 | — | APROVADO | Lacre como anel no GPIO27: retirar o fio gera `VIOLACAO_LACRE` e recolocar gera `LACRE_FECHADO`; debounce e recusa do comando `lacre` só em teste host (seção 3.4.4) |
| CT83 | RF002, RF009, RF016, RF033 | RN02, RN11, RN21 | — | APROVADO | `remessa`, `nf_retorno` e `ciclo_encerrar` por comando; NF sem integração fiscal |
| CT84 | RF009, RF016 | RN11 | — | APROVADO, com ressalva | Pelo dashboard e no ESP32 físico: abertura do ciclo, NF da remessa, recusa sem NF de retorno, NF de retorno e encerramento; a recusa e o encerramento conferidos no ensaio, sem captura própria |
| CT85 | RF007, RF009 | RN06 | — | APROVADO | `autorizar` com `ok:true`, `janela_dias` e `valida_ate_ms`, `AUTORIZACAO_REGISTRADA` e `status` indeterminado; não cobre a abertura do lacre dentro e fora da janela (CT88) |
| CT86 | RF009 | — | RNF06 | APROVADO | JSON incompleto e chave `acao` repetida recusados com `json_invalido`, sem alterar ciclo nem autorização (seção 3.4.4) |
| CT87 | RF016, RF035 | RN11 | — | APROVADO (com adaptação) | Encerramento recusado com `lacre_aberto` e aceito após fechar o anel do lacre (GPIO27), pedido pelo dashboard; sem botão CICLO nos protótipos (seção 3.4.4) |
| CT88 | RF006, RF007, RF032 | RN05, RN06 | — | PLANEJADO PARA A PLACA V19 | Retirada autorizada dentro da janela e violação depois do vencimento, com LCD e buzzer; não executado na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5 |

#### Protótipo físico online (CT89 a CT102)

Os casos abaixo são os da seção 3.4.4 e cobrem o protótipo físico ligado ao broker e ao dashboard. A coluna Situação mostra quais já foram executados; o resultado e a evidência de cada um estão na seção 3.4.4. O CT71, o CT81 e os CT86 a CT88 aparecem na tabela anterior.

| CT | RF relacionado | RN relacionada | RNF / alcance | Situação | Cenário previsto |
|---|---|---|---|---|---|
| CT89 | RF006, RF009, RF032 | RN05 | Apoio RNF02.1 (sem latência medida) | APROVADO | Abertura do anel sem autorização, com ciclo ativo: LCD, buzzer, `VIOLACAO_LACRE` e alerta no dashboard (seção 3.4.4) |
| CT90 | RF009, RF019, RF027, RF034 | RN10 | Apoio RNF01 | NÃO EXECUTADO (físico) | Pack 2S e divisor no GPIO34 abaixo de 20%: `BATERIA_BAIXA` no broker e alerta no dashboard e no LCD; faltam medição, calibração, captura conjunta e vídeo da execução real |
| CT91 | RF009, RF019, RF027 | RN10 | Adequação funcional | NÃO EXECUTADO (físico) | Bateria oscilando entre 20% e 25%: um único alerta, com rearme acima de 25%; faltam pack, multímetro, calibração, captura conjunta e vídeo |
| CT92 | RF005, RF009, RF015 | RN08 | RNF01.1, RNF04.2 | APROVADO (evidência parcial) | GNSS com fix, com o módulo ATGM336H-5N: posição e idade no `status` e no dashboard. Planejados para a placa v19: registro do LCD e do dashboard e verificação do HDOP |
| CT93 | RF005, RF009, RF031 | RN08, RN22 | RNF04.2 | APROVADO (evidência parcial) | Perda do fix: `GNSS_SEM_FIX` único e última posição mostrada como antiga. Planejados para a placa v19: tipo `GNSS_SEM_FIX` legível, volta no `status` com `GNSS_RECUPERADO` e aviso no dashboard |
| CT94 | RF006, RF008, RF010 | RN05, RN09 | RNF05.3 | APROVADO | Queda do Wi-Fi durante uma violação: eventos guardados na fila e reenviados na ordem (seção 3.4.4) |
| CT95 | RF008, RF009, RF010 | RN09 | Apoio RNF06.4 | APROVADO | Senha do broker incorreta: conexão recusada, aviso no LCD e fila preservada (seção 3.4.4) |
| CT96 | RF008, RF009, RF010, RF032 | RN05, RN09 | — | PLANEJADO PARA A PLACA V19 | LCD e buzzer acompanham conexão, perda do broker e violação mostradas no dashboard; não executado na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5 |
| CT97 | RF034 | — | Apoio à interface | APROVADO, com ressalva | AVANÇAR e VOLTAR: cada tela mostra o mesmo valor do dashboard |
| CT98 | RF006, RF009, RF015 | RN05 | — | APROVADO | Dashboard exibiu **Violado** na nova sessão e uma nova assinatura recebeu o `status` com `RETAIN=1`. Ensaio com ESP32 real e abertura simulada por MQTT. |
| CT99 | RF015 | — | Apoio RNF04.2 | APROVADO (evidência parcial) | O reteste registrou a preservação da telemetria. O teste automatizado com broker simulado verificou o aviso e a remoção da indicação de desatualização após um `status` novo. |
| CT100 | RF036 | RN23 | — | APROVADO EM SIMULAÇÃO (sem ensaio de campo) | Cerca virtual: dois ativos saem juntos da usina (Inteli) rumo à oficina (Poli USP), um com NF e outro sem NF, em trajeto simulado pelo painel; o ativo sem NF gera aviso de alta prioridade |
| CT101 | RF037 | RN23 | — | APROVADO EM SIMULAÇÃO (sem ensaio de campo) | Saída sem NF: o painel envia o comando `alarme` e mostra "ALARME tocando no dispositivo (10 s)"; o buzzer da placa não foi observado nesse trecho |
| CT102 | RF006, RF007, RF009, RF010, RF019, RF027, RF032, RF034 | RN05, RN06, RN09, RN10 | Apoio RNF01 e RNF02.1 | APROVADO EM HOST. ENSAIO FÍSICO COMO TRABALHO FUTURO | Montagem integrada com dois botões, lacre, divisor da bateria, LCD, buzzer e reenvio por MQTT, sem os LEDs dispensados. |

#### Protótipo final (CT104)

O CT104 reúne os testes automatizados do que a Sprint 5 acrescentou ao painel e ao firmware (#243), e o CT105 confere o acesso com login (#273).

| CT | RF relacionado | RN relacionada | RNF / alcance | Situação | Cenário previsto |
|---|---|---|---|---|---|
| CT104 | RF016, RF036, RF011 | RN11, RN23, RN25, RN26 | — | APROVADO EM HOST (painel; firmware em teste de host) | Testes automatizados da Sprint 5: encerramento forçado (painel e comando `forcado` no firmware), posição sem fix atual ignorada pela cerca, confirmação ao registrar saída com o ativo ainda na usina, remoção de oficina com as cercas, tela de identificação do LCD e intervalo por proximidade das cercas (comando `cercas`) |
| CT105 | RF021 | RN15 | RNF06.1 | APROVADO (painel e banco) | Acesso sem credencial válida: rotas do painel sem sessão, usuário inexistente, leitura e gravação pela API sem sessão e com token falsificado |

<a name="rtm-cobertura-fisica"></a>

#### Cobertura do protótipo físico

A seção 3.4.2 registra 22 testes executados (CT46–CT66 e CT69) e dois planejados (CT67 e CT68). A tabela relaciona todos eles aos requisitos; a aprovação é do cenário descrito, não de todo RF ou RNF. Os procedimentos, binários e condições de bancada permanecem na seção 3.4.2. Fonte: registros do grupo de 05/11/2026. Vídeos e logs documentam a execução; fotos do LCD tiradas separadamente são ilustrativas.

Para conferir a cadeia entrada–estado–saída exigida no protótipo offline, consultar CT49 (retirada autorizada, LED apagado), CT51 (ADC zero, mensagem de falha) e CT69 (abertura sem autorização, LED pulsando; fechamento, LED apagado). Os três têm pré-condição, procedimento e pós-condição na seção 3.4.2. No CT51, manter o LED apagado é um critério esperado; o log comprova a falha analógica, enquanto a cobertura visual deve ser conferida no vídeo. Os CT56, CT57, CT59, CT64 e CT66 ampliam os cenários de falha.

| CT | RF relacionado | RN relacionada | RNF / alcance | Situação na seção 3.4.2 | Evidência de execução | Limite de cobertura |
|---|---|---|---|---|---|---|
| CT46 | RF034 | — | Apoio à interface; RNF04.1 não ensaiado | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46Navegacao.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46-navegacao.serial.txt) | Navegação local; não é teste com usuários. |
| CT47 | RF003, RF035; apoio RF002 | RN01, RN21 | RNF01.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47AbrirCiclo.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47-abrir-ciclo.serial.txt) | Vínculo por botão, sem cadastro completo na plataforma. |
| CT48 | RF035 | RN21; contexto RN06 | RNF01.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48ToqueCurto.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48-toque-curto.serial.txt) | Soltura antes de 3 s; não valida autenticação. |
| CT49 | RF007, RF035 | RN06 | RNF01.2 | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaAutorizada.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49-retirada-autorizada.serial.txt) | Sem ciclo ativo; CT57 complementa a retirada com ciclo. |
| CT50 | RF006, RF032, RF035 | RN05 | RNF01.2 | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50Violacao.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50-violacao.serial.txt) | Sem ciclo ativo; CT69 complementa. Buzzer ouvido, sem duração medida. |
| CT51 | RF019 | RN10 | Apoio funcional; RNF02.2 não ensaiado | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51FalhaSensor.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51-falha-sensor.serial.txt) | Jumper manual com oscilações: 8 falhas e 3 alertas em várias tentativas. Não é bateria real. |
| CT52 | RF005, RF034 | RN08 | RNF01.1, RNF04.2 | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52GnssFix.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52-gnss-com-fix.serial.txt) | NEO-6M a céu aberto; fix inicial em cerca de 9 min e reinício entre fix e coletas. Precisão e equivalência ao LC76G-PA não medidas. |
| CT53 | RF007, RF035 | RN06 | Apoio RNF01.2 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53Ct57AutorizacaoRecusa.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53-autorizacao.serial.txt) | Registro local da autorização, sem abertura e sem canal autenticado. |
| CT54 | RF034; transversal | — | Apoio à interface; sem medição de energia | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct54OnOff.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct54-on-off.serial.txt) | Desligamento lógico com silêncio Serial; complementa CT35 sem alterar a rodada histórica. |
| CT55 | RF034 | — | Apoio à interface; RNF04.1 não ensaiado | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct55LcdApagaAcorda.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct55-lcd-apaga-acorda.serial.txt) | Apagamento em cerca de 15 s e despertar; consumo não medido. |
| CT56 | RF016, RF035 | RN11 | RNF01.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct56RecusaSemNf.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct56-recusa-sem-nf.serial.txt) | Recusa sem NF; não valida integração fiscal. |
| CT57 | RF016, RF007, RF035 | RN11, RN06 | RNF01.2, RNF01.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53Ct57AutorizacaoRecusa.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct57-recusa-lacre-aberto.serial.txt) | Retirada autorizada e reaplicação com ciclo ativo; recusa de encerramento com lacre aberto. |
| CT58 | RF016, RF035 | RN11 | RNF01.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct58EncerrarCiclo.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct58-encerrar-ciclo.serial.txt) | Comando NF simula o lançamento fiscal; não comprova histórico integral. |
| CT59 | RF033; apoio RF002 | RN02 | RNF01.3 | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct59NfInvalida.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct59-nf-invalida.serial.txt) | Serial comprova recusa de caractere inválido; vídeo só mostra a tela final. |
| CT60 | RF019, RF027 | RN10 | Apoio funcional; RNF02.2 não ensaiado | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct60LimiaresBateria.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct60-limiares-bateria.serial.txt) | Histerese com potenciômetro; sem bateria real, calibração ou autonomia. |
| CT61 | RF006 | RN05 | RNF01.2, RNF05.1 | APROVADO, com ressalva | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct61ContatoLacre.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct61-contato-lacre.serial.txt) | 76 transições com botão; uma linha corrompida contada por tempo/alternância. Até 105 ms é tempo interno, não L_det externo. |
| CT62 | Apoio RF003, RF017 | RN01, RN11 | RNF05.2 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct62ReinicioReal.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct62-reinicio-real.serial.txt) | Restaura ciclo/lacre e reinicia uptime; não comprova fila completa, última posição nem histórico integral. |
| CT63 | RF010 | RN09 | RNF05.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct63FilaReenvio.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct63-fila-reenvio.serial.txt) | Reenvio ordenado na Serial, sem ACK de servidor; CT09 continua bloqueado. |
| CT64 | RF010 | RN09 | RNF05.3 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct64FilaCheia.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct64-fila-cheia.serial.txt) | Oito violações individuais e duas agregadas; sem dez payloads individuais nem ACK. |
| CT65 | RF006; apoio RF010 | RN05, RN09 | RNF01.2, RNF05.1 | APROVADO, com ressalva | [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct65-pulsos-lacre.serial.txt) | Jumper e firmware de teste: 20 transições por condição, zero eventos nos pulsos 20/40 ms; sem contato definitivo, vídeo ou latência externa. |
| CT66 | RF031; apoio RF005 | RN22, RN08 | Apoio RNF01.1, RNF04.2 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct66GnssSemDados.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct66-gnss-sem-dados.serial.txt) | Perda de dados e recuperação; sinal_fraco e perda de fix sem rede não validados. |
| CT67 | RF005, RF010, RF031 | RN08, RN09, RN22 | RNF01.1, RNF04.2, RNF05.3 | PLANEJADO — NÃO EXECUTADO | Sem evidência de execução; roteiro na seção 3.4.2. | PLANEJADO, NÃO EXECUTADO; sem fix e sem rede. Não substitui todos os cenários CT26. |
| CT68 | RF010; apoio RF017 | RN09, RN11 | RNF05.2 | PLANEJADO — NÃO EXECUTADO | Sem evidência de execução; roteiro na seção 3.4.2. | PLANEJADO, NÃO EXECUTADO; corte durante gravação, condicionado à repetibilidade. Não substitui CT29. |
| CT69 | RF006, RF032, RF035 | RN05 | RNF01.2 | APROVADO | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69ViolacaoFechamento.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69-violacao-fechamento.serial.txt) | Ciclo ativo; LED com período de 1 s e parada ao fechar. Som ouvido, duração/frequência não medidas. |

Os CT24–CT34 continuam planejados. A aprovação do CT62 não reclassifica retroativamente o CT22 nem comprova todas as condições do CT29; CT65 não valida fixação definitiva; CT63/CT64 não resolvem o ACK do CT09. O NEO-6M da bancada não demonstra a equivalência ao LC76G-PA exigida por RNF08.2.

### 3.3.5. Arquitetura da Solução (sprint 3)

#### Visão geral

A arquitetura do protótipo da Sprint 3 organiza o GuaráTracking em três partes: **dispositivo**, responsável pela aquisição e pelas decisões locais; **rede**, que liga o ESP32 ao broker por Wi-Fi e IP; e **plataforma**, onde o broker MQTT distribui mensagens ao painel, enquanto serviço de aplicação, persistência e histórico permanecem previstos. O ESP32 mantém a lógica do lacre, do ciclo e da interface local mesmo sem acesso à plataforma. O protótipo publica status e eventos e assina comandos MQTT; o painel React pode operar em demonstração com MSW ou, parcialmente, em MQTT por WebSocket. A rodada física da issue #131 registra cenários do painel, sem evidenciar serviço, banco, autenticação ou persistência.

A Figura 1 representa o hardware de bancada e as integrações da seção 3.4.3. Os blocos verdes indicam recursos implementados; os cinza identificam alimentação, diagnóstico e entradas de teste; os âmbar tracejados indicam recursos planejados. Os CT70–CT78 e CT83 registram o caminho ESP32 → EMQX Cloud por TLS/8883, incluindo evento, comando e reenvio após perda de Wi-Fi. A issue #131 acrescenta evidência parcial do painel por WebSocket (CT84/CT85); sua tela de demonstração usa MSW e não equivale a uma integração persistida. Processamento de negócio no servidor, banco de dados, autenticação do usuário e histórico persistente da plataforma permanecem previstos. *Situação na Sprint 3.* O banco compartilhado e o login do painel entraram na Sprint 5 ([seção 3.3.7](#337-arquitetura-refinada-da-solução-sprint-5), blocos 18 e 19).

![Arquitetura do protótipo da Sprint 3: ESP32, GNSS, LCD e buzzer, comunicação Wi-Fi e MQTT com o painel e serviços de persistência previstos](../assets/3-desenvolvimento-resultados/3.3.5-arquitetura-solucao/arquiteturaSprint3.svg)

*Figura 1 — Arquitetura do protótipo GuaráTracking da Sprint 3. Linhas contínuas representam ligações de hardware, MQTT e o caminho parcial do painel; linhas tracejadas representam integrações previstas. Fonte: elaboração do grupo, com base no firmware, na configuração e nas montagens da seção 3.4.3. Os IDs indicam requisitos apoiados pela arquitetura, sem comprovar seu atendimento integral.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.3.5-arquitetura-solucao/arquiteturaSprint3.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.3.5-arquitetura-solucao/arquiteturaSprint3.mmd).

**Vídeo da arquitetura:** [assistir no Google Drive](https://drive.google.com/file/d/1o7DMobg5slM26jW1unEiCeWyBaeCpksg/view?usp=drivesdk) · [cópia versionada no repositório](../assets/3-desenvolvimento-resultados/3.3.5-arquitetura-solucao/arquiteturaSprint3Narrada.mp4). Produzido no HyperFrames, o vídeo apresenta a solução em 16 capítulos, detalhando pinagem, cadências do microcontrolador, sensores, display e atuadores, ligações físicas e sem fio, persistência local, fluxos MQTT bidirecionais e suporte causal aos requisitos funcionais e não funcionais. Evidências reais do protótipo, do broker e do dashboard distinguem recursos comprovados de integrações futuras.

#### Componentes e conexões

O protótipo de três botões usa um ESP32-DevKitC V4 de 38 pinos, também representado no seu diagrama Wokwi. A montagem alternada utiliza outra distribuição de GPIOs. Os sinais são definidos em `src/firmware/include/config.h` e sobrescritos por ambiente no `platformio.ini`. O firmware usa TinyGPSPlus para o GNSS, LiquidCrystal_I2C para o LCD, Preferences para a memória não volátil (NVS) e PubSubClient para MQTT. A tabela distingue as duas montagens atuais; os parâmetros não representam medições de latência ou consumo. A pinagem antiga da seção 3.4.2 permanece apenas como referência dos ensaios históricos.

| Elemento e situação | Função e informação | Interface e ligação | Parâmetros e limites |
|---|---|---|---|
| ESP32 — existente | Processar posição, lacre, bateria simulada, ciclo, comandos locais, LCD e alarmes; guardar contexto e eventos. | GPIO, ADC1, UART2, I2C e NVS; Wi-Fi em modo estação. | O laço principal atende as entradas enquanto ligado logicamente; o lacre também captura bordas por interrupção. Coleta GNSS e status têm temporizadores distintos, detalhados abaixo. |
| GPS GY-GPS6MV2 com NEO-6M e antena — existente na bancada | Receber posição GPS: latitude/longitude em graus decimais, data/hora e indicadores de recepção/fix. | UART2, NMEA, 9.600 bit/s, 8N1; TX do módulo → RX do ESP32/GPIO36; RX do módulo ← TX/GPIO17. | O firmware aceita posição com coordenadas válidas, idade de até 3 s e contagem válida de satélites maior que zero. A idade da última posição é apresentada no LCD; a precisão física ainda não foi medida. |
| Lacre — simulado | Representar abertura/fechamento; classificar retirada autorizada, violação e reaplicação. | No protótipo de três botões, comando MQTT `lacre`. Na montagem alternada, GPIO27 como entrada digital com pull-up interno e contato ligado ao GND. | Debounce de 60 ms na entrada física. A simulação não valida a fixação nem o contato definitivo do lacre. |
| Potenciômetro de 10 kΩ — simulação de bateria (só na bancada e no simulador; removido do projeto na Sprint 4 por falta de uso) | Produzir percentual sintético e permitir testar bateria baixa e limites da entrada. | Extremidades em 3,3 V e GND; cursor → GPIO34/ADC1; leitura de 12 bits (0–4.095). | Verificação a cada 200 ms, com média de 16 leituras. Limiares configurados: alerta abaixo de 20% e rearme acima de 25%, ainda sujeitos a validação; ADC zero gera falha conforme RN10. Não mede carga ou autonomia de bateria real. |
| LCD 16×2 — existente | Mostrar NF, prazo/dias fora, idade da última posição, bateria, lacre e conexão MQTT/fila; apresentar confirmações e contagem dos gestos. | I2C, endereço `0x27`; SDA/GPIO21. SCL/GPIO22 no protótipo de três botões e GPIO23 na montagem alternada; barramento a 50 kHz. | Seis telas com navegação circular. A tela de posição mostra disponibilidade/idade, sem coordenadas. Apaga visor e luz de fundo após 15 s sem interação; o primeiro toque apenas desperta o visor. |
| Botões AVANÇAR e VOLTAR — existentes | Consultar a tela seguinte ou anterior, sem alterar o ciclo. | AVANÇAR/GPIO25; VOLTAR/GPIO4 no protótipo de três botões e GPIO32 na montagem alternada. Entradas com pull-up e fechamento ao GND. | Debounce de 50 ms. A interface distingue navegação de comandos de alteração. |
| Controles CICLO e AUTORIZAR | Iniciar/tentar encerrar ciclo e registrar autorização de retirada do lacre. | No protótipo de três botões, comandos MQTT. Na montagem alternada, botões CICLO/GPIO5 e AUTORIZAR/GPIO15, com pull-up e fechamento ao GND. | Os botões exigem 3 s pressionados; soltar antes cancela a ação. A janela de autorização usa 3 dias do relógio do ciclo como valor de teste, pendente de validação. Esses controles não comprovam autenticação do usuário. |
| Controles REDE e ON/OFF — simulação de bancada | Alternar disponibilidade de rede simulada e ligar/desligar logicamente as tarefas do protótipo. | No protótipo de três botões, REDE por comando MQTT e ON/OFF por botão no GPIO19. Na montagem alternada, REDE/GPIO16 e ON/OFF/GPIO19. | ON/OFF exige 3 s no botão. A rede simulada não desliga o rádio Wi-Fi. ON/OFF não corta a alimentação USB nem equivale a deep sleep. |
| Buzzer — existente | Emitir alarme sonoro de violação; é uma saída informacional, sem acionar equipamento externo. | PWM pelo periférico LEDC: GPIO13 no protótipo de três botões e GPIO12 na montagem alternada; retorno ao GND. O resistor de 100 Ω do buzzer foi retirado na Sprint 3. | Frequência configurada de 2.700 Hz; alternância de 500 ms ligado/500 ms desligado, por até 30 s ou até o lacre fechar. O limite de 30 s permanece pendente de validação; não representa medição nesta entrega. |
| NVS — existente | Manter contexto de ciclo/lacre/NF, referência de posição, fila de eventos e registros de diagnóstico. | Memória flash interna, acessada por Preferences. | Fila de negócio de 8 eventos, separada dos 16 registros de diagnóstico. Capacidades, descarte e limites de restauração são descritos no fluxo. |
| Alimentação e diagnóstico — existentes | Energizar a bancada e permitir observar registros JSON e estado de execução. | USB do computador; UART0/Serial a 115.200 bit/s. GND comum entre placa e periféricos. | Na montagem documentada, 5 V alimentam placa, LCD e breakout GPS; 3,3 V alimentam o potenciômetro. Essa alimentação do breakout não especifica a tensão do componente NEO-6M isolado. Não ligar uma célula diretamente ao GPIO34. |

A [folha de dados oficial do NEO-6](https://content.u-blox.com/sites/default/files/products/documents/NEO-6_DataSheet_%28GPS.G6-HW-09005%29.pdf), seções 1.12 e 1.15, fundamenta o uso de NMEA sobre UART e a configuração de 9.600 bit/s. Data/hora e qualidade de recepção disponíveis no receptor não significam que o protótipo já persista todos esses campos. O código atual não aplica o limite de HDOP nem a validação de data/hora exigidos pela RN08; essa diferença permanece como pendência de RF005/RNF01.1. O uso do GPIO34/ADC1 evita a disputa do ADC2 com o Wi-Fi, descrita na [documentação oficial do ADC do ESP32](https://docs.espressif.com/projects/esp-idf/en/v4.2.1/esp32/api-reference/peripherals/adc.html). As demais ligações foram conferidas em `src/firmware/include/config.h`, `platformio.ini` e no diagrama de três botões da seção 3.4.3. O LED vermelho e seu resistor de 220 Ω foram retirados na Sprint 3; a violação é indicada pelo LCD e pelo buzzer.

#### Fluxo de funcionamento

**Inicialização e escalas de tempo.** Ao iniciar, o ESP32 configura os periféricos, tenta restaurar o contexto e a referência de posição na NVS e inicia a conexão Wi-Fi. Sem contexto anterior válido, inicia sem ciclo ativo. O GNSS é lido continuamente pelo laço principal, enquanto a rotina de coleta fecha amostras na inicialização e, depois, conforme o intervalo configurado. O status periódico é gerado pelo relógio do ciclo, separadamente da amostra GNSS.

| Tarefa | `demo` e `bancada` | `weekly` | Implicação |
|---|---|---|---|
| Coleta GNSS | Na inicialização e intervalo de 30 s após a coleta anterior. | Na inicialização e intervalo de 7 dias após a coleta anterior. | Em cada solicitação, usa fix recente ou aguarda até 10 s; o tempo de espera pode ampliar o intervalo observado. |
| Relógio do ciclo | 1 s real representa 1 dia do ciclo. | 1 dia corresponde a 24 h de execução. | O ensaio acelerado não mede passagem de dias reais nem comprova cálculo pela data de emissão da NF. |
| Status periódico | A cada 7 dias simulados, cerca de 7 s de execução com ciclo ativo. | A cada 7 dias do ciclo ativo. | Não deve ser confundido com a coleta GNSS de 30 s na demonstração. |
| Lacre e bateria | Lacre por transição; bateria verificada a cada 200 ms. | Mesma lógica local. | A violação é processada sem esperar o status semanal; o recebimento remoto deve ser verificado separadamente. |
| Retentativa Wi-Fi | A cada 30 s enquanto desconectado, no código atual. | Mesma configuração. | A existência da chamada de reconexão não comprova recuperação física nem entrega MQTT. |

**Aquisição, ciclo e apresentação.** Uma coleta válida estabelece ou atualiza a referência; coletas seguintes podem calcular deslocamento entre posições válidas. Sem fix recente, o registro indica ausência de posição atual e preserva a referência anterior, sem substituí-la por coordenadas zero. A referência restaurada após reinício é histórica e tem idade desconhecida; o LCD mostra “salva, sem idade”. O relógio atual usa tempo de execução e contexto salvo; não reconstitui o tempo transcorrido com a alimentação removida. Assim, a data/hora fiscal da NF e o horário absoluto do evento ainda exigem integração e validação.

As regras locais emitem eventos de atraso, permanência, bateria baixa e lacre. A autorização registra uma janela de teste; uma abertura dentro dessa janela gera retirada autorizada e a reaplicação não gera violação. Abertura sem autorização gera evento, mostra a violação no LCD e aciona o buzzer, independentemente da disponibilidade simulada de rede. O encerramento exige ciclo ativo, lacre fechado e indicação de NF de retorno. No protótipo de três botões, lacre, autorização e ciclo são comandados por MQTT; na montagem alternada, também existem controles físicos. A posição GNSS ainda não é enviada pelo firmware ao painel, e o histórico persistente da plataforma permanece previsto.

**Persistência e operação sem conexão.** Existem dois armazenamentos distintos. O diagnóstico GNSS e de transições usa até 16 registros (`q0` a `q15`); ao esgotar esse espaço, preserva os anteriores e imprime os novos apenas na Serial. Ele não é uma fila de telemetria com entrega remota. Já a fila de negócio usa 8 posições (`p0` a `p7`) para eventos gerados sem conexão disponível ou cuja publicação falhou. Quando cheia, descarta o evento não crítico mais antigo para admitir o próximo; se todas as posições forem críticas, rejeita novos não críticos e agrega as violações excedentes em um resumo com quantidade e instantes da primeira/última ocorrência. O resumo não preserva o detalhe individual de cada violação excedente.

Com MQTT habilitado, o reenvio exige rede simulada disponível e conexão ao broker. O firmware publica os eventos preservados na ordem e depois o resumo, removendo cada evento quando a publicação retorna sucesso. O uso de QoS 0 não confirma persistência em servidor nem recebimento no painel. Sem MQTT configurado, o caminho de teste utiliza a Serial. A persistência envolve várias chaves NVS e não é transacional; corte durante a gravação pode produzir restauração parcial. Os ensaios e suas ressalvas constam das seções 3.3.4, 3.4.2 e 3.4.3.

**Caminho online e evolução prevista.** O ESP32 publica status e eventos e assina o tópico de comandos por Wi-Fi/MQTT. O broker é o EMQX Cloud com TLS, com EMQX local como alternativa de bancada. O painel oferece modo de demonstração com MSW e modo MQTT por WebSocket; a issue #131 registra evidência parcial desse último nos cenários CT84/CT85. Os tópicos, comandos, respostas e limites estão descritos na seção 3.4.3. A última posição GNSS ainda não é publicada pelo firmware no MQTT. Serviço de aplicação, banco de dados, autenticação, permissões por perfil e histórico persistente da plataforma permanecem previstos. *Situação na Sprint 3.* O banco compartilhado e o login do painel entraram na Sprint 5 ([seção 3.3.7](#337-arquitetura-refinada-da-solução-sprint-5), blocos 18 e 19).

No sentido inverso, o painel publica comandos no broker, e o ESP32 os recebe e responde no tópico `cmd/resposta`. No protótipo de três botões, esse caminho também simula lacre e rede. A autorização de retirada exercita uma regra de bancada, sem comprovar identidade ou permissão do usuário. A evolução com serviço de aplicação deverá validar esses aspectos antes de encaminhar ações ao dispositivo. A [especificação MQTT da OASIS](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/mqtt-v3.1.1.html), seções 3.3, 3.4 e 3.8, fundamenta publicação, confirmação e assinatura; a confirmação do protocolo, quando usada, não demonstra por si só gravação no banco nem atualização do painel. Esses pontos exigem verificação separada, inclusive em reconexões e reenvios.

#### Suporte aos requisitos

As tabelas relacionam mecanismos arquiteturais aos requisitos das seções 3.3.1 e 3.3.3. **Suporte** significa que existe uma responsabilidade atribuída ao componente; a situação de atendimento continua sendo a registrada na RTM. Recursos planejados não passam a implementados pela presença no diagrama.

| Requisitos funcionais | Mecanismo e justificativa | Limitação atual |
|---|---|---|
| RF001–RF004, RF016–RF017, RF020, RF029 | O serviço e o armazenamento previstos manterão cadastro, vínculo único, estados de retorno e histórico entre reutilizações. O ESP32 já mantém contexto e recusas locais de vínculo/encerramento. | Cadastro completo, concorrência na plataforma, credenciais por dispositivo, distinção fiscal do retorno e consulta ao histórico integral ainda dependem da plataforma. |
| RF005, RF031 | GPS, validação local e referência NVS permitem distinguir fix novo, referência histórica e indisponibilidade; eventos registram perda/recuperação de posição. | Precisão em percurso, critério completo da RN08, data/hora e integração remota ainda não comprovados integralmente. |
| RF006–RF007, RF032 | Simulação do lacre, janela de autorização, LCD e buzzer permitem registrar e sinalizar transições localmente. A entrada física da montagem alternada usa debounce. | No protótipo de três botões, o estímulo de lacre vem por MQTT. Contato definitivo e autorização remota segura ainda exigem implementação/ensaios; os controles de bancada não comprovam identidade. |
| RF008–RF010 | Wi-Fi, publicação/assinatura MQTT e fila local separam conexão, transporte e armazenamento temporário. Os CT70–CT72 registram TLS, evento e reenvio após perda de Wi-Fi. | A fila considera a conexão ao broker quando MQTT está habilitado. Publicação com QoS 0 não confirma persistência remota nem recebimento pelo painel. |
| RF011–RF014, RF019, RF027 | Temporizadores, regras de prazo/permanência e ADC permitem exercitar status periódico, atraso e bateria baixa localmente. | Data de emissão da NF como origem dos dias fora e bateria real pendentes; intervalo ajustável em configuração não comprova configuração remota. |
| RF015, RF021–RF023, RF033–RF035 | LCD e botões permitem consulta local; comandos MQTT permitem registrar NF e operar o ciclo. O painel tem modo de demonstração MSW e caminho MQTT/WebSocket parcialmente registrado por CT84/CT85 da issue #131. | Dados simulados e dados do protótipo devem permanecer distinguíveis. Não há garantia de backend, autenticação ou histórico persistente; o CT93 registrou a última posição no `status` MQTT durante a perda do fix. A confirmação de exibição da recuperação no painel permanece parcial. |
| RF018, RF024–RF026, RF028, RF030 | A evolução do serviço prevê API autenticada para BI, notificações e regras de ausência de comunicação, vencimento, antecipação e escalonamento. | São extensões além da integração básica da Sprint 3; canais, parâmetros fiscais e escalonamento ainda dependem de definição/validação. |

| Requisito não funcional | Mecanismo arquitetural e justificativa | Evidência necessária e limite |
|---|---|---|
| RNF01 — Adequação funcional | Validação de posição, estados do lacre e regras locais de ciclo evitam tratar ausência de fix como posição atual e permitem aplicar as condições de abertura/encerramento. | Ensaiar RN08 completa e ciclo de ponta a ponta; os cenários locais não comprovam todas as funções da plataforma. |
| RNF02 — Eficiência de desempenho | Processamento do lacre por evento evita aguardar a semana; temporizadores limitam espera por fix e apagamento do LCD reduz seu tempo aceso. O modo normal de bancada mantém os periféricos ativos; o ambiente de economia usa deep sleep após o ciclo. | Medir latência até o painel, carga e consumo. O limite provisório de p95 ≤30 min para alerta com conexão e a autonomia estimada de 365 dias da seção 3.3.3 são metas, não resultados. O modo de economia não foi validado fisicamente nem teve consumo medido nesta entrega. |
| RNF03 — Compatibilidade | MQTT desacopla produtores e consumidores; serviço/API previstos permitirão consulta estruturada dos ciclos por BI sem acoplar a ferramenta ao hardware. | Tópicos e mensagens do protótipo estão descritos na seção 3.4.3. API, datas, autenticação e preservação de vínculos no servidor ainda precisam ser implementados e ensaiados. |
| RNF04 — Usabilidade | LCD com seis telas, idade da posição, conexão MQTT/fila, mensagens e gestos de confirmação oferece consulta local; o painel permite consultar os dados recebidos. | Executar os ensaios com usuários e verificar estados atuais/históricos/ausentes. Funcionamento do LCD e troca de mensagens não validam compreensão ou operação do painel. |
| RNF05 — Confiabilidade | NVS, contexto restaurável e fila por criticidade permitem recuperar parte do estado e preservar eventos durante a indisponibilidade simulada. | Validar falha real da conexão, corte durante gravação e entrega remota. Limite de 8 eventos, resumo de violações, descarte não crítico e gravação não transacional impedem afirmar histórico integral ou entrega garantida. |
| RNF06 — Segurança | O transporte com EMQX Cloud utiliza TLS e credenciais. O painel autentica o usuário e separa três papéis (#273); serviço de aplicação, permissões por operação no servidor e auditoria compartilhada permanecem previstos. | A alternativa local de bancada não utiliza TLS nem autenticação. Comandos MQTT e botões não comprovam identidade do operador. Validar autorização, rejeição de credenciais, auditoria e política de privacidade antes do uso de dados reais. |
| RNF07 — Manutenibilidade | Regras locais separadas em cabeçalhos, configuração central e diagnóstico Serial permitem testar lógica em computador e reproduzir cenários no Wokwi/bancada. | Manter versão, configuração e registros de ensaio; os testes isolados não substituem a integração. Logs e evidências devem seguir os critérios de reprodução da seção 3.3.3. |
| RNF08 — Portabilidade | A separação de regras de ciclo, leitura GNSS e futuro transporte permite concentrar trocas de módulo/canal nos adaptadores, sem deslocar a lógica de negócio ao dashboard. | A substituição de transporte/GNSS ainda exige implementação e regressão; montagem, contato, antena e invólucro exigem ensaios físicos próprios. A estrutura atual não comprova essas trocas. |

#### Limitações e evolução

O Wi-Fi representa uma rede controlada para integração do protótipo; não se pressupõe acesso à rede corporativa nem cobertura nas oficinas. O canal de comunicação para uso externo permanece em avaliação. O NEO-6M é o módulo de bancada; o Quectel LC76G-PA previsto na BOM e eventual modem celular não integram o circuito aqui descrito. Alimentação USB, potenciômetro, simulação do lacre e ON/OFF lógico não comprovam autonomia, sensor definitivo ou suspensão de baixo consumo. Também permanece necessária a validação elétrica dos periféricos e dos níveis de sinal na evolução da montagem.

A evolução online deverá acrescentar serviço de aplicação e persistência, validar o canal de comandos e distinguir confirmação de transporte de confirmação de aplicação. O recebimento remoto de coordenadas precisa ser ligado à coleta GNSS: os registros locais de posição e os eventos de negócio seguem caminhos distintos. Depois, a plataforma deverá incorporar API/BI, notificações, cadastro completo, conciliação fiscal e histórico de reutilização. Essas dependências não alteram os estados de atendimento já registrados nas seções 3.3.1 a 3.3.4.


### 3.3.6. Arquitetura do Protótipo (sprint 4)

#### Vídeo da arquitetura

**Vídeo da arquitetura do protótipo:** [assistir no Google Drive](https://drive.google.com/file/d/1U0KPZiJWaGTVzc__ZTQPJ_00xFM1yzFx/view?usp=sharing). Produzido no HyperFrames com narração gerada no ElevenLabs, o vídeo percorre o diagrama da Figura 3.3.6-1 em 14 cenas, cobrindo as camadas e a legenda, o ESP32 e a flash NVS, o GNSS, o lacre, a bateria, os botões, o LCD e o buzzer, a placa v17, as ligações sem fio e os tópicos MQTT. Fecha com os fluxos de violação do lacre e de comando do painel e com o que já está verificado e o que ainda depende de ensaio.

#### Visão de tecnologia do RM-ODP

A Figura 3.3.6-1 detalha a arquitetura da seção 3.3.5 com base nos ensaios online da montagem física de três botões. O ponto de vista de tecnologia associa as funções dessa arquitetura a componentes e interfaces concretos. O ESP32 adquire sinais, aplica as regras do ciclo e mantém o estado local. O EMQX distribui telemetria e comandos, e o painel web apresenta os dados ao operador e recebe suas ações. [[65, seção 9]](#ref-65) · [Diagrama da Sprint 3](../assets/3-desenvolvimento-resultados/3.3.5-arquitetura-solucao/arquiteturaSprint3.svg) · [Montagem física](../src/firmware/prototipo_3botoes/LIGACOES.md).

**Escopo da versão da placa.** A arquitetura desta seção, a Figura 3.3.6-1 e o esquemático da Figura 3.3.6-3 correspondem à **placa v17**, a usinada e montada na Sprint 4. A **v18** (divisor da bateria na própria placa, sem o J5 e com o J12) é um adiantamento da Sprint 5: aparece neste texto apenas onde indicado. O protótipo final também usa a v17. A seção 3.3.7 apresenta o projeto da v19 e os próximos passos. O bloco 15 da Figura 3.3.6-1 representa o divisor da bateria como foi projetado para o protótipo, ainda não montado na placa; a montagem entra com a v18 (R2, R3, C3 e J12), na Sprint 5, e por isso a v18 não altera o diagrama.

**Cerca virtual fora da figura.** A cerca virtual do painel (decisão da etapa do ativo pela posição do GNSS, central de avisos e comando `alarme` para o buzzer) não consta na Figura 3.3.6-1 porque o código já está integrado ao painel, mas a funcionalidade ainda está em fase de testes de campo. A figura mostra apenas o que já foi verificado na bancada. Depois da aprovação e do ensaio, a cerca entra na arquitetura refinada da seção 3.3.7 (Sprint 5), junto com o serviço que guarda as cercas e os avisos.

![Diagrama do protótipo online em quatro caixas: usuário (operador e pessoa na bancada), front end (painel web e MQTT Explorer), backend (EMQX Cloud e ponto de acesso Wi-Fi) e módulo IoT (ESP32, placa do grupo, GNSS, botões, LCD, buzzer, NVS, anel do lacre, bateria 18650 2S com divisor e Monitor Serial), com legenda dos tipos de conexão e de bloco](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/arquiteturaSprint4.svg)

*Figura 3.3.6-1 — Arquitetura tecnológica da montagem de três botões, organizada em quatro camadas: usuário, front end, backend e módulo IoT. A legenda da figura identifica os tipos de conexão e de bloco. As setas contínuas indicam ligações cabeadas, acesso à memória interna ou transporte na rede IP, conforme o rótulo. O traço azul indica o enlace Wi-Fi. Os blocos e traços âmbar indicam as duas formas de informar o lacre ao ESP32: o comando MQTT simulado e o anel de fio no conector J7 da placa do grupo. O bloco 15 mostra a bateria: ela alimenta a placa pelo BMS e pela chave geral, e a tensão do pack chega ao ESP32 pelo divisor no GPIO34 (divisor projetado, ainda não montado na placa). A seta entre o GNSS e o ESP32 é desenhada com duas pontas por simplificação: na placa só o TX do módulo está ligado, ao GPIO36, e o RX do módulo fica sem ligação. As setas roxas, mais grossas, indicam a interação das pessoas com o painel e com a interface local. Elaboração do grupo com base na Figura 1 da seção 3.3.5, na montagem física, na placa do grupo e no firmware.*

[Abrir o diagrama em SVG](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/arquiteturaSprint4.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/arquiteturaSprint4.mmd).

#### Componentes e interfaces

Os identificadores da Tabela 3.3.6-1 correspondem aos blocos da figura. A tabela cobre todos os componentes da montagem listados na seção 1.1 do manual e os serviços usados em operação. As ferramentas usadas apenas para preparar o protótipo não aparecem na figura porque não participam do funcionamento: VS Code com PlatformIO, Git, Node.js, driver USB e Wokwi. Os valores de tempo são parâmetros de configuração do firmware. [Configuração do firmware](../src/firmware/include/config.h) · [Ambientes PlatformIO](../platformio.ini) · [Pinagem da placa ESP32](https://docs.espressif.com/projects/esp-idf/en/v5.1.2/esp32/hw-reference/esp32/get-started-devkitc.html) · [Componentes do painel](../src/frontend/package.json).

**Tabela 3.3.6-1 — Componentes, funções e ligações da arquitetura.**

| Bloco | Componente e tipo | Função e especificações | Ligação e situação |
|---|---|---|---|
| 01 | Antena GPS cerâmica · recepção | Capta os sinais GPS L1 e BeiDou B1 usados pelo receptor para determinar posição. | Recepção sem fio dos satélites e ligação física de RF ao módulo 02. Antena provisória instalada na bancada. |
| 02 | Módulo ATGM336H-5N (Zhongke Microelectronics) · receptor de posição | Receptor GPS e BeiDou. Fornece mensagens NMEA 0183 com latitude e longitude, data e hora e indicadores de fix e satélites. O firmware registra as coordenadas em graus decimais com seis casas. | UART2 cabeada a 9.600 bit/s, 8N1, que é a configuração de fábrica do módulo. TX do receptor → RX/GPIO36 do ESP32. Na protoboard, RX do receptor ← TX/GPIO17 do ESP32; na placa do grupo, o RX do receptor fica sem ligação, porque o firmware só lê o módulo. O chip opera de 2,7 a 3,6 V. A tensão aceita pela placa do módulo recebido deve ser conferida antes de ligá-lo em 5 V. GND comum. |
| 03 | Três botões · entradas digitais | AVANÇAR e VOLTAR, chaves push button R13-507 vermelhas de 2 terminais, navegam no LCD. ON/OFF, botão tátil de 6 × 6 mm, alterna o funcionamento lógico após 3 s pressionado. O firmware filtra o repique dos contatos com debounce de 50 ms. | AVANÇAR no GPIO25, VOLTAR no GPIO4 e ON/OFF no GPIO19. Cada botão fecha seu pino ao GND. O pull-up interno mantém o nível alto em repouso. Na placa do grupo, os três ficam soldados em SW1 a SW3. A alimentação continua ligada quando o protótipo é desligado logicamente. |
| 04 | ESP32 DevKitC V4 com ESP32-WROOM-32 · microcontrolador | Executa o firmware em C++ com Arduino e PlatformIO. Lê NMEA e botões no laço principal em operação normal, fecha amostras GNSS, avalia lacre e ciclo, atualiza o LCD e o alarme e troca mensagens MQTT. Usa TinyGPSPlus 1.0.3, LiquidCrystal_I2C 1.1.4 e PubSubClient 2.8. | Integra UART, GPIO, I²C, PWM e flash. O rádio integrado usa Wi-Fi de 2,4 GHz em modo estação. |
| 05 | Flash NVS com Preferences · armazenamento local | Persiste contexto do ciclo e do lacre, referência de posição e fila de até oito eventos de negócio. Mantém até 16 registros de diagnóstico em área própria. | Leitura e gravação na flash interna. O firmware recupera o contexto salvo ao reiniciar. |
| 06 | LCD de caracteres 16×2 com adaptador I²C · display | Exibe seis telas com NF de remessa, prazo e dias fora, idade ou disponibilidade da última posição, bateria, lacre e conexão MQTT com fila. Também mostra mensagens de confirmação e violação. | SDA no GPIO21 e SCL no GPIO22, endereço `0x27`, 50 kHz, 5 V e GND comum. Apaga após 15 s de inatividade. O primeiro toque de navegação desperta o visor. |
| 07 | Buzzer · atuador sonoro | Sinaliza violação do lacre com tom de 2.700 Hz, alternando 500 ms ligado e 500 ms desligado por até 30 s, ou até cessar a condição de alarme. | Saída PWM do periférico LEDC no GPIO13, com retorno ao GND. Também toca por 1 a 30 s quando o painel envia o comando `alarme` em `cmd`. A atuação se limita ao alarme local. |
| 08 | Placa do grupo v17, projetada no KiCad · montagem e alimentação | Placa de uma face, de 96,1 × 74,1 mm, que recebe o ESP32 e os três botões e substitui as duas protoboards e os jumpers da montagem descrita na seção 1.1 do manual. Liga os módulos por conectores: J3 ao LCD (5 V, GND, GPIO21 e GPIO22), J4 ao GNSS (3,3 V, GND e TX do módulo no GPIO36), J5, removido na Sprint 4 (era o potenciômetro de teste da bateria, no GPIO34), J6 ao buzzer (GPIO13) e J7 ao lacre (GPIO27, com 1 kΩ e 100 nF). Prevê alimentação por duas células 18650 em série, proteção BMS 2S, chave geral e regulador LM2596 ajustado em 5,0 V. | Usinada, soldada e conferida pino a pino com multímetro. O J5 fica vazio e sem solda. O bloco 15 descreve o divisor projetado. O GNSS ligado ao J4 ainda não foi ensaiado. O cabo USB do ESP32 não deve ser ligado junto com as baterias, porque a placa não separa as duas fontes. Na montagem em protoboard do manual, o cabo USB é a única alimentação. [Projeto da placa](../src/firmware/placa_do_grupo/README.md). |
| 09 | Monitor Serial em computador · diagnóstico | Exibe registros JSON, amostras GNSS, detalhes da conexão e a indicação de atividade do ESP32, configurada para sair a cada 2 s em operação normal. | UART0 a 115.200 bit/s via conversor USB–serial da placa e cabo USB. Recurso de bancada. |
| 10 | Ponto de acesso Wi-Fi de 2,4 GHz · conectividade | Dá ao ESP32 acesso à rede IP com internet durante os ensaios. | Enlace sem fio entre ESP32 e ponto de acesso. A internet conduz a sessão MQTT/TLS até o EMQX Cloud. |
| 11 | EMQX Cloud Serverless · broker MQTT | Recebe publicações e encaminha as mensagens aos clientes conforme suas assinaturas. Mantém as últimas mensagens de `status` e `online` disponíveis para novos assinantes e publica `offline` em `online` pelo Last Will em caso de perda anormal da sessão. | MQTT sobre TLS na porta 8883 para o ESP32. MQTT sobre WebSocket seguro (WSS) na porta 8084 para o navegador. |
| 12 | Painel web GuaráTracking · interface do usuário | Aplicação React 19 em TypeScript, com Vite e MQTT.js. Assina `status`, `evento`, `online` e `cmd/resposta` para apresentar conexão, bateria, lacre, fila, eventos e a última posição válida. Lê `latitude`, `longitude` e `gnss_idade_s` do `status` (o nome `idade_s` existe só na resposta do comando `posicao`, em `cmd/resposta`) e mostra a coordenada com a idade, no detalhe do equipamento e no mapa. Envia ações como abrir ciclo e registrar NF em `cmd` e mostra a confirmação ou recusa do firmware. | O navegador conecta diretamente ao broker por WSS no modo MQTT. O modo de demonstração usa dados simulados. |
| 13 | MQTT Explorer · cliente de teste | Inspeciona mensagens MQTT e publica comandos de bancada. No CT71, envia a abertura simulada do lacre. | MQTT/TLS na porta 8883. No firmware padrão (`bancada-3botoes`), o comando `lacre` chega pelo broker, sem contato físico ligado ao ESP32. |
| 14 | Anel de fio do lacre · sensor digital | Representa o lacre físico na bancada: um laço de fio entre o GPIO27 e o GND. Anel inteiro mantém o pino em nível baixo (lacre fechado); retirar ou romper o fio leva o pino ao nível alto (abertura). O firmware filtra o sinal com debounce de 60 ms e decide entre violação e retirada autorizada (RN05 e RN06). | Entrada do GPIO27 com pull-up interno, ligada pelo J7 da placa do grupo, com R1 de 1 kΩ e C1 de 100 nF. A entrada é habilitada nos ambientes com lacre físico, como `bancada-3botoes-anel`. Nesses ambientes, o comando MQTT `lacre` é recusado com `lacre_fisico`. Usado nos ensaios do lacre da seção 3.4.4. O sensor magnético previsto para campo ainda não foi montado. Detalhes em [Lacre e alarme](#lacre-e-alarme). |
| 15 | Bateria 18650 2S com divisor de tensão · alimentação e sensor analógico | Duas células 18650 em série (7,4 V nominais, 8,4 V carregadas) alimentam a placa. O ESP32 converte a tensão do pack em porcentagem (7,0 V = 0% e 8,4 V = 100%, escala provisória), mostra no LCD, publica `bateria_pct` no `status` e gera `BATERIA_BAIXA` abaixo de 20%, com rearme acima de 25% (RN10). | Pack → BMS 2S → J8 → SW4 → LM2596 (5,0 V). Depois da SW4, o divisor de 100 kΩ e 33 kΩ leva cerca de 0,248 da tensão do pack ao GPIO34 (ADC1, 12 bits, atenuação de 11 dB, média de 16 amostras). Lido no firmware `bancada-3botoes-bateria-real`. A calibração dos pontos de 7,0 V e 8,4 V e o CT91 ainda dependem de medição com multímetro. |

O ATGM336H-5N entrega o fluxo serial enquanto está alimentado. O módulo foi ensaiado com o firmware do grupo no CT92 e no CT93 (seção 3.4.4); os ensaios físicos anteriores (CT52 e CT66) usaram o NEO-6M, que não enviou dados na bancada da Sprint 4. Em operação normal, o ESP32 solicita a primeira amostra na inicialização e agenda a próxima 30 s após a coleta anterior na bancada, ou sete dias no ambiente `weekly`. Cada solicitação pode aguardar até 10 s por um fix com coordenadas válidas, idade de até 3 s e pelo menos um satélite informado. Se a coleta falhar, a referência anterior permanece disponível quando existe. As seis casas decimais descrevem o formato do registro. A precisão em campo ainda precisa ser medida. [Manual do ATGM336H-5N](https://atta.szlcsc.com/upload/public/pdf/source/20161226/1482720799860.pdf) · [Firmware](../src/firmware/main.cpp).

#### Alimentação e leitura da bateria

O bloco 15 da Figura 3.3.6-1 representa o divisor projetado, que ainda não está montado na placa do grupo (a v18 e a v19 o trazem na própria placa), e é lido pelo firmware `bancada-3botoes-bateria-real`. Ele usa duas células 18650 em série, com máximo de 8,4 V e escala provisória de 7,0 V a 8,4 V no firmware de ensaio. O limite inferior efetivo do sistema deve ser fixado por ensaio entre **6,5 V e 7,0 V**: com 6,0 V na entrada, o LM2596 não tem margem suficiente para garantir 5,0 V sob carga. Proteção, carga e regulação são funções independentes: o **BMS 2S** protege cada célula contra condições anormais; o **IP2326**, quando instalado e configurado para 2S, aplica o perfil de recarga; e o **LM2596** reduz a tensão do pack para 5,0 V. O caminho de descarga previsto é `2 × 18650 → BMS 2S → SW4 → LM2596 → J10/5 V`. O carregador fica no caminho de recarga do pack protegido e não substitui o BMS nem o regulador.

A tensão do pack não pode ser ligada diretamente ao GPIO34. O divisor provisório usa **100 kΩ** entre o nó protegido **posterior à SW4 e anterior ao LM2596** e o GPIO34 (`R_s`) e **33 kΩ** entre o GPIO34 e GND (`R_i`). Ligá-lo antes da SW4 faria o divisor drenar o pack e poderia retroalimentar o GPIO34 com a placa desligada; uma alternativa futura é comutá-lo somente durante a leitura. A relação calculada é:

$$
V_{GPIO34}=V_{pack}\frac{R_i}{R_s+R_i}
=V_{pack}\frac{33}{100+33}
\approx 0{,}24812\,V_{pack}
$$

$$
V_{pack}=V_{GPIO34}\frac{R_s+R_i}{R_i}
\approx 4{,}0303\,V_{GPIO34}
$$

**Tabela 3.3.6-2 — Faixa calculada do divisor provisório da bateria.**

| Estado usado no planejamento | Tensão do pack | Tensão calculada no GPIO34 | Situação |
|---|---:|---:|---|
| Ponto inferior de ensaio | 6,5 V | 1,613 V | Pode não sustentar 5,0 V sob carga; serve para determinar o limite efetivo. |
| Limite operacional provisório | 7,0 V | 1,737 V | Deve ser confirmado sob carga, incluindo as quedas no BMS e no regulador. |
| Tensão nominal do pack 2S | 7,4 V | 1,836 V | Cálculo nominal; não é medição nem porcentagem de carga. |
| Duas células a 4,2 V | 8,4 V | 2,084 V | Abaixo de 3,3 V e dos limites documentados para 11 dB nas APIs adotadas. |
| Pior caso dos resistores de 1% | 8,4 V | 2,116 V | Usa `R_s = 99 kΩ` e `R_i = 33,33 kΩ`; fica abaixo de 2,45 V e conserva margem de 1,184 V até 3,3 V. |

O GPIO34 é o canal 6 do ADC1, compatível com o uso simultâneo do Wi-Fi. A API Arduino do ESP32 entrega por padrão **12 bits**, isto é, 4.096 códigos de 0 a 4.095. O ambiente `bancada-3botoes-bateria-real` configura explicitamente a atenuação de 11 dB, lê a tensão calibrada em milivolts, aplica média de 16 amostras e desfaz a relação do divisor. Há duas faixas oficiais que precisam ser distinguidas: a API Arduino-ESP32 documenta aproximadamente **0,15 V a 3,10 V**, enquanto a documentação do ESP-IDF 4.x recomenda aproximadamente **0,15 V a 2,45 V** para o ESP32. O pior caso calculado, 2,116 V, cabe nas duas. Considerando 3,10 V apenas como escala nominal da API Arduino, a quantização teórica é `3,10 / 4.095 ≈ 0,757 mV` no pino, equivalente a cerca de `3,05 mV` no pack após desfazer a relação do divisor. Quantização não é exatidão: referência interna, atenuação, não linearidade, tolerância dos resistores, impedância da fonte e ruído exigem calibração e comparação com multímetro. [API oficial do ADC no Arduino-ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html) · [ADC no ESP-IDF 4.4](https://docs.espressif.com/projects/esp-idf/en/v4.4/esp32/api-reference/peripherals/adc.html) · [Calibração oficial do ADC](https://docs.espressif.com/projects/esp-idf/en/v4.4/esp32/api-reference/peripherals/adc.html#adc-calibration).

Com 133 kΩ totais, o divisor consome cerca de **49 µA a 6,5 V** e **63 µA a 8,4 V** enquanto SW4 está fechada. Isso corresponde, por cálculo, a aproximadamente 0,43–0,55 Ah por ano, antes das demais cargas. A impedância de Thévenin vista pelo ADC é `100 kΩ || 33 kΩ ≈ 24,8 kΩ`; com 100 nF entre GPIO34 e GND, a constante de tempo calculada é aproximadamente 2,48 ms. Portanto, o divisor ainda não está aprovado para a meta de autonomia nem para a precisão do ADC. O CT91 deve comparar o circuito **sem capacitor** e **com aproximadamente 100 nF**, registrando ruído, erro contra o multímetro, tempo de acomodação e resposta a degraus; o resultado decidirá se o capacitor entra no circuito e qual espera precede a amostragem.

Os valores acima são **calculados e planejados**, não medidos. A validação física deve registrar, para 6,5 V, 7,0 V, 7,4 V e 8,4 V, a tensão do pack, a saída do divisor, a saída do regulador sob carga, o valor obtido pelo ADC e a leitura do LCD/`status`; também deve verificar polaridade, tolerâncias e tensão máxima antes de conectar o GPIO34. A conversão linear provisória usa 7,0 V como 0% e 8,4 V como 100% somente para permitir o ensaio dos limiares; ela não representa a curva real de estado de carga. No perfil real, 0 mV indica pack ausente, divisor interrompido ou sinal preso ao GND: o firmware emite `SENSOR_BATERIA_FALHA`, publica `bateria_pct: null` e `bateria_sensor_ok: false`, nunca 0% saudável. A montagem usual de três botões continua com a entrada desabilitada e publica a leitura como indisponível. O ambiente de bateria real é opt-in e só pode ser usado depois da conferência com multímetro.

#### Ligações sem fio

A Tabela 3.3.6-3 reúne os enlaces sem fio da Figura 3.3.6-1. Para cada um, a tabela indica o protocolo, a porta e a proteção aplicada. As demais ligações do dispositivo são cabeadas e estão descritas na Tabela 3.3.6-1.

**Tabela 3.3.6-3 — Ligações sem fio, protocolos, portas e segurança.**

| Enlace | Protocolo | Porta | Segurança |
|---|---|---|---|
| ESP32 (04) ↔ ponto de acesso (10) | Wi-Fi IEEE 802.11 b/g/n em 2,4 GHz, com o ESP32 em modo estação | Não se aplica (camada de enlace) | Rede protegida por senha. O nome da rede e a senha ficam em um arquivo de parâmetros privados do firmware, fora do repositório. O ESP32 não abre ponto de acesso próprio. |
| ESP32 (04) ↔ EMQX Cloud (11) | MQTT 3.1.1 sobre TLS, transportado pela internet a partir do ponto de acesso | TCP 8883 | O canal é cifrado por TLS. O ESP32 verifica o certificado do broker por uma autoridade certificadora embutida e sincroniza o relógio por NTP para validar a data do certificado. O broker exige usuário e senha. |
| Painel web (12) ↔ EMQX Cloud (11) | MQTT sobre WebSocket seguro (WSS), aberto pelo navegador com MQTT.js | TCP 8084 | O canal é cifrado por TLS e o navegador valida o certificado do broker. O painel envia usuário e senha ao conectar. Essas credenciais ficam acessíveis no navegador, por isso a versão em campo precisa de um serviço intermediário ou de credenciais temporárias com permissão mínima. |
| MQTT Explorer (13) ↔ EMQX Cloud (11) | MQTT sobre TLS | TCP 8883 | Mesma proteção do enlace do ESP32: TLS e usuário e senha. É usado apenas na bancada, para inspeção e testes. |
| Satélites GPS → antena (01) | Sinal de rádio GPS L1 em 1.575,42 MHz, somente recepção | Não se aplica | O sinal civil não é autenticado. A posição é tratada como dado informado pelo receptor e só é aceita com fix válido, conforme os critérios descritos acima. |

Para desenvolvimento local existe uma alternativa sem TLS, com EMQX em Docker na porta 1883 e o painel em WebSocket na porta 8083. Ela é usada apenas com dados fictícios e não faz parte da arquitetura dos ensaios online. [Requisitos de conectividade](manual-de-instrucoes.md#12-requisitos-de-conectividade) · [Guia de portas do EMQX Cloud Serverless](https://docs.emqx.com/en/cloud/latest/deployments/port_guide_serverless.html) · [Integração do painel](../src/frontend/README.md).

#### Interface local: LCD e botões

Na bancada, a pessoa que acompanha o equipamento consulta e opera o dispositivo sem computador, por um LCD 16×2 e três botões ligados ao ESP32. O LCD apresenta o estado que o firmware calcula; os botões são as entradas booleanas da interface. AVANÇAR e VOLTAR apenas navegam pelas telas e nunca alteram o ciclo. ON/OFF liga ou desliga logicamente o dispositivo e, por isso, exige 3 s pressionado: soltar antes cancela a ação. O ciclo, a NF e a autorização de retirada são comandados pelo dashboard, por MQTT. A simulação do lacre (`lacre`) e o religamento remoto (`ligar`) não aparecem no formulário do dashboard: são enviados por um cliente MQTT autorizado, como o MQTT Explorer. Os LEDs externos de sinalização foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4): o LCD informa os estados de conexão, bateria e lacre, e o buzzer sinaliza a violação do lacre. A Figura 3.3.6-2 mostra esses blocos e suas ligações com o ESP32.

```mermaid
flowchart LR
  subgraph botoes["Botões (entradas digitais)"]
    av["AVANÇAR · GPIO25<br/>próxima tela"]
    vo["VOLTAR · GPIO4<br/>tela anterior"]
    on["ON/OFF · GPIO19<br/>segurar 3 s: liga ou desliga logicamente"]
  end

  esp["ESP32 DevKitC V4<br/>lê os botões a cada volta do laço<br/>debounce de 50 ms por firmware<br/>monta as telas e escreve no LCD"]

  lcd["LCD 16×2 com módulo I2C<br/>endereço 0x27<br/>6 telas: NF, prazo, posição,<br/>bateria, lacre e conexão MQTT<br/>apaga após 15 s sem uso"]

  av -- "nível baixo ao pressionar<br/>(pull-up interno, contato ao GND)" --> esp
  vo --> esp
  on --> esp
  esp -- "I2C a 50 kHz<br/>SDA GPIO21 · SCL GPIO22<br/>módulo alimentado em 5 V, GND comum" --> lcd
```

*Figura 3.3.6-2 — Blocos da interface local: três botões como entradas digitais do ESP32 e o LCD 16×2 como apresentador de informação, ligado por I2C. Fonte: elaboração do grupo, com base na pinagem do ambiente `bancada-3botoes` do firmware ([`platformio.ini`](../platformio.ini) e [`src/firmware/include/config.h`](../src/firmware/include/config.h)).*

**Bloco do LCD (apresentador de informação)**

| Aspecto | Especificação |
|---|---|
| Tecnologia | LCD de caracteres 16×2 (duas linhas de 16 colunas) com módulo adaptador I2C, controlado pela biblioteca LiquidCrystal_I2C 1.1.4. |
| Ligação | Com fio, pelo barramento I2C: SDA no GPIO21 e SCL no GPIO22 do ESP32. Os 5 V são a alimentação do módulo (pino VCC), que compartilha o GND com a placa. A tensão dos resistores de pull-up de SDA e SCL não foi medida; como os GPIO do ESP32 trabalham em 3,3 V, a validação elétrica dessas duas linhas está pendente. |
| Endereço e velocidade | Endereço `0x27`. O barramento opera a 50 kHz, metade dos 100 kHz usuais: na protoboard, os fios longos corrompiam os caracteres na velocidade padrão, e a velocidade menor tornou a comunicação estável (seção 3.4.2). |
| Informação apresentada | Seis telas em ordem circular: **NF da remessa** (número ou "nao informada"); **Prazo** (dia atual do ciclo sobre o prazo e quanto falta, ou o atraso em dias); **Última posição** (idade do último fix, como "ha 12 min", "sem fix ainda" ou "salva, sem idade" após reinício, sem mostrar coordenadas); **Bateria** (percentual, "normal" ou "BAIXA", e "sensor com falha" quando a leitura é inválida); **Lacre** ("INTEGRO", "AUTORIZADO" ou "VIOLADO"); **Conexão** ("MQTT: conectado" ou "MQTT: sem sinal" e o número de eventos na fila). |
| Mensagens | Depois de cada ação, uma mensagem curta cobre a tela por 2 s, como "Ciclo iniciado", "Autorizacao ok" ou o motivo de uma recusa ("Nao encerrado / lacre aberto"). Enquanto o ON/OFF está pressionado, o visor mostra "Desligar" e a contagem ("segure mais 2 s"). Numa violação, o LCD mostra "VIOLACAO registrada" por 2 s. O buzzer tem temporização própria: continua tocando de forma intermitente (500 ms ligado e 500 ms desligado) até o lacre fechar ou até o limite configurado de 30 s. |
| Economia de energia | Visor e luz de fundo apagam após 15 s sem uso. Com o visor apagado, o primeiro toque em AVANÇAR ou VOLTAR apenas acende o visor, sem trocar de tela, para que o usuário veja onde está antes de navegar (RNF02 e RNF04). Mensagens e comandos recebidos também acendem o visor. |

**Bloco dos botões (entradas digitais)**

| Botão | GPIO | Gesto | Função |
|---|---|---|---|
| AVANÇAR | 25 | toque | Mostra a tela seguinte do LCD. |
| VOLTAR | 4 | toque | Mostra a tela anterior do LCD. |
| ON/OFF | 19 | segurar 3 s | Liga ou desliga logicamente o dispositivo. Desligado, o LCD apaga e as tarefas param, mas a placa continua alimentada pelo USB e ainda recebe comandos MQTT: um cliente MQTT autorizado pode religá-la com o comando `ligar`. |

Os três botões usam o mesmo sinal: o pino fica em nível alto pelo resistor de pull-up interno do ESP32, e o botão, ao ser pressionado, liga o pino ao GND (nível baixo). Por isso nenhum botão fica nos GPIO34 a 39, que não têm pull-up interno; o firmware verifica essa regra na compilação. O ESP32 lê os botões a cada volta do laço principal, e uma mudança só é aceita depois de o nível ficar estável por 50 ms, o que filtra o repique do contato sem capacitor (seção 3.4.3). Nenhum dos três pinos interfere na partida do ESP32.

Os botões e os comandos MQTT do dashboard chegam às mesmas regras do firmware. Assim, o LCD mostra o mesmo estado publicado no broker, seja a mudança feita pelo ON/OFF, seja por um comando MQTT. Os botões não identificam quem os pressionou. O login do painel, acrescentado na Sprint 5 ([seção 3.3.7](#337-arquitetura-refinada-da-solução-sprint-5), bloco 19), identifica quem usa o painel, não quem aperta um botão do dispositivo.

#### Posição GNSS e placa do grupo

**Bloco do GNSS (sensor serial)**

| Aspecto | Especificação |
|---|---|
| Tecnologia | Módulo ATGM336H-5N, receptor GPS e BeiDou da Zhongke Microelectronics, com antena cerâmica. As mensagens NMEA são interpretadas pela biblioteca TinyGPSPlus. A biblioteca lê as mensagens com prefixo GN ou GP, e essa é a primeira conferência na Serial ao ligar o módulo. |
| Ligação | Com fio, pela UART2 a 9.600 bit/s, 8N1. A saída TX do módulo entra no GPIO36 do ESP32. Na placa do grupo, o pino RX do módulo fica sem ligação. |
| Alimentação | Na placa do grupo, 3,3 V fornecidos pelo ESP32 (conector J4), dentro da faixa de 2,7 a 3,6 V do chip, com consumo contínuo inferior a 25 mA e pico de 100 mA. Na montagem em protoboard, a tensão do VCC depende da placa do módulo e deve ser conferida. O funcionamento do módulo na placa do grupo ainda não foi ensaiado. |
| Posição válida | Fix com coordenadas válidas, idade de até 3 s e pelo menos um satélite informado. O limite de HDOP ≤2,0 previsto na RN08 ainda não é aplicado pelo firmware. |
| Coleta | No modo normal, na inicialização e a cada 30 s na demonstração (7 dias no modo semanal), com espera de até 10 s por um fix. No modo economia, em cada janela periódica: a cada 120 s no ambiente de teste, com espera de até 45 s, ou uma vez por dia no ambiente diário, com até 90 s. O GNSS continua alimentado durante o sono do ESP32. |
| Idade da posição | O ESP32 guarda a última posição válida e conta o tempo desde ela. O LCD mostra só a idade. O `status` MQTT publica `latitude`, `longitude` (seis casas decimais) e `gnss_idade_s`. Sem fix desde que o dispositivo ligou, os três campos saem nulos; se houver posição salva na NVS, as coordenadas saem com `gnss_idade_s` nulo, como referência histórica. `gnss_fix` indica se há fix naquele momento. |
| Dashboard | Lê esses campos do `status` e mostra a última posição com a idade, no detalhe do equipamento e no mapa, e avisa quando não há fix. Num `status` retido, a idade aparece como mínima ("há pelo menos"), porque não se sabe quando ele foi publicado. Com o ESP32 físico, a posição e a perda do fix foram conferidas no `status` no CT92 e no CT93 (seção 3.4.4); a tela do dashboard com a posição e o aviso de posição antiga ainda não tem captura. |
| Falhas | A perda da posição gera um único `GNSS_SEM_FIX` (`sem_fix`, `sem_dados` ou `sinal_fraco`) e a volta gera `GNSS_RECUPERADO` (RN22). |
| Precisão | Não medida pelo grupo. O fabricante do receptor informa erro horizontal de 2,5 m (CEP50) e primeiro fix a frio em cerca de 32 s em condições ideais de céu aberto, valores que não valem como medida deste protótipo. |

**Placa do grupo**

A placa de circuito, de uma face e com 96,1 × 74,1 mm, foi projetada no KiCad para substituir as protoboards. Ela já foi usinada, soldada e conferida pino a pino com multímetro; o funcionamento do GNSS ligado a ela ainda não foi ensaiado. A placa recebe o ESP32 DevKitC de 38 pinos e três botões (um tátil de 6 × 6 mm para ON/OFF e duas chaves R13-507 vermelhas, de dois terminais, para AVANÇAR e VOLTAR) e liga por fio os demais módulos, como mostra o esquemático da Figura 3.3.6-3. A alimentação vem de duas células 18650 em série (7,4 V nominais; 7,8 V medidos), que passam pela proteção BMS 2S e pela chave geral até o regulador LM2596, ajustado em 5,0 V. Os 5 V alimentam o ESP32 e o LCD. O carregador IP2326, na versão 2S, fica fora da placa e liga na saída da proteção. O cabo USB do ESP32 não deve ser ligado junto com essa alimentação, porque a placa não separa as duas fontes. A tensão do pack só é lida pelo firmware no ambiente `bancada-3botoes-bateria-real`, com o divisor do bloco 15; no firmware padrão (`bancada-3botoes`) o ADC não é lido. Os valores do divisor são calculados e ainda não foram medidos na placa.

| Conector | Ligação |
|---|---|
| J3 | LCD I2C: GND, 5 V, SDA (GPIO21) e SCL (GPIO22) |
| J4 | GNSS: 3,3 V, sem ligação, TX do módulo (GPIO36) e GND |
| J5 | Removido na Sprint 4, por falta de uso. Era o potenciômetro da bateria simulada (GND, GPIO34 e 3,3 V) e ficou vazio e sem solda na v17 usinada. Na v18, adiantamento da Sprint 5, este conector não existe. O J12, só da v18, recebe por fio o positivo depois da SW4 para o divisor da bateria (R2, R3 e C3) |
| J6 | Buzzer: GPIO13 e GND |
| J7 | Lacre: GPIO27, com resistor de 1 kΩ e capacitor de 100 nF |
| J8, SW4, J9, J10 | Bateria protegida, chave geral, entrada e saída do regulador |
| J11 | Reserva opcional para um módulo 4G, não usado pelo firmware, com o capacitor C2 de 1000 µF e 16 V |
| SW1, SW2, SW3 | Botão ON/OFF (GPIO19) e chaves avançar (GPIO25) e voltar (GPIO4) |

**Bateria e lacre nesta montagem.** O conector J7 existe na placa e recebe o anel do lacre quando ele é usado. O J5, do potenciômetro, existe só na v17 e ficou vazio; a v18, adiantamento da Sprint 5, não o tem e traz o divisor da bateria no lugar:

- **Bateria.** No circuito projetado, o divisor de 100 kΩ e 33 kΩ do bloco 15 leva a tensão das células 18650 ao GPIO34. O ambiente `bancada-3botoes-bateria-real` lê esse sinal quando o divisor está instalado. No firmware padrão (`bancada-3botoes`), o ADC não é lido: o LCD mostra "Bateria / sem sensor", o `status` publica `bateria_pct` nulo e o painel mostra "Sem leitura". O potenciômetro foi removido do projeto na Sprint 4, por não ter mais uso; os casos de teste que o usaram (CT12, CT13, CT23, CT51, CT55 e CT60) continuam válidos como registro da bancada e do simulador. Na v17 o divisor de 100 kΩ e 33 kΩ não está na placa; ele ligaria por fio no ensaio CT91, que não foi executado. Na v18 ele já está na placa (R2 de 100 kΩ, R3 de 33 kΩ e C3 de 100 nF), e só o positivo depois da SW4 vem por um fio do J9 pino 1 ao J12, sem usar o 3,3 V. Sem esse fio, ou para ligar algo ao GPIO34, use `-e bancada-3botoes` ou o ambiente do ensaio, porque o `demo` e os demais ambientes também leem o pino.
- **Lacre.** No firmware padrão, o lacre é simulado pelo comando MQTT `lacre` (bloco 13). Com o ambiente `bancada-3botoes-anel`, o J7 recebe o anel de fio do bloco 14, e o ESP32 passa a ler o lacre pelo GPIO27. O resistor de 1 kΩ e o capacitor de 100 nF do J7 formam um filtro contra ruído no fio, e o firmware ainda aplica debounce de 60 ms. O bloco do lacre e o do buzzer estão descritos em [Lacre e alarme](#lacre-e-alarme). Nos ambientes de economia, a entrada do lacre fica desativada.

![Esquemático da placa do grupo: ESP32 DevKitC no centro, conectores do LCD, GNSS, potenciômetro, buzzer e lacre à esquerda, botões e módulo 4G opcional à direita e a cadeia de alimentação no topo](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/esquematicoPlacaV17.svg)

*Figura 3.3.6-3 — Esquemático da placa do grupo, versão 17. Pinos com o mesmo nome de rede estão ligados entre si; o X marca pino sem ligação. Fonte: elaboração do grupo a partir do projeto da placa no KiCad.*

#### Lacre e alarme

O lacre e o buzzer formam o caminho da principal regra de negócio do protótipo. Abrir o lacre sem autorização vigente é uma violação (RN05): o ESP32 aciona o alarme no próprio equipamento e publica o evento no broker, e o dashboard abre um alerta crítico. Com a retirada autorizada pelo PCM dentro da janela, a abertura é registrada sem alarme (RN06). Os dois blocos aparecem como 07 e 14 na Figura 3.3.6-1.

**Bloco do lacre (sensor digital)**

| Aspecto | Especificação |
|---|---|
| Tecnologia | Anel de fio: um laço condutor fechado entre o GPIO27 e o GND, que representa o lacre preso ao equipamento. É a montagem de ensaio. O sensor de campo e a fixação no equipamento ainda não foram definidos nem ensaiados. |
| Ligação | Com fio. Na placa do grupo, o anel entra pelo conector J7, com o resistor R1 de 1 kΩ em série com o GPIO27 e o capacitor C1 de 100 nF como filtro (Figura 3.3.6-3). |
| Sinal | Entrada digital com o pull-up interno do ESP32. Anel inteiro: nível baixo, lacre fechado. Anel rompido ou retirado: nível alto, lacre aberto. Um fio partido ou um conector solto também são lidos como abertura, o que evita que a falha do próprio sensor esconda uma violação. |
| Filtro | A borda do sinal é capturada por interrupção, e a mudança só é aceita depois de o nível ficar estável por 60 ms (debounce por firmware). |
| Regra | Sem autorização vigente, a abertura gera `VIOLACAO_LACRE` com `critico: true` e o `status` retido passa a `lacre: violado`; ao fechar, sai `LACRE_FECHADO` e o `status` volta a `integro`. Com autorização vigente, a abertura gera `RETIRADA_AUTORIZADA`, sem alarme, e o fechamento gera `LACRE_REAPLICADO`. A autorização vale 3 dias do relógio do ciclo e é consumida na primeira abertura. No ambiente de demonstração, 1 dia dura 1 s, então a janela é de 3 s. O prazo de 3 dias segue pendente de validação com o parceiro. |
| Comando `lacre` | Com o anel, o comando MQTT `lacre` é recusado com `lacre_fisico`, porque o estado vem só do anel. Nos demais ambientes de bancada, o lacre é simulado por esse comando, como no CT71. |
| Ambiente | O anel é lido no ambiente `bancada-3botoes-anel`. Nos ambientes de economia, a entrada do lacre está desligada. |

**Bloco do buzzer (atuador de alerta)**

| Aspecto | Especificação |
|---|---|
| Tecnologia | Buzzer de 12 mm acionado por PWM do periférico LEDC, a 2.700 Hz, frequência de ressonância medida na bancada. |
| Ligação | Com fio, do GPIO13 ao GND, sem resistor desde a Sprint 3. Na placa do grupo, é o conector J6. |
| Acionamento | Só na violação: bipe intermitente de 500 ms ligado e 500 ms desligado até o lacre fechar ou até 30 s. O limite de 30 s está pendente de validação. Na retirada autorizada, o buzzer não toca. |
| Limite observado | No CT87 (seção 3.4.4), a primeira violação acionou o detector de queda de tensão e reiniciou o ESP32; o contexto voltou da NVS. A causa, na alimentação ou na corrente do buzzer ligado direto ao GPIO, ainda precisa ser investigada. |

Junto com o buzzer, o LCD mostra "VIOLACAO registrada" na violação e "Retirada autorizada" na retirada (seção [Interface local](#interface-local-lcd-e-botões)). [Regras do lacre no firmware](../src/firmware/include/seal_rules.h) · [Configuração do lacre e do buzzer](../src/firmware/include/config.h).

#### Comunicação MQTT e exemplos

O ESP32 estabelece a sessão MQTT/TLS sobre Wi-Fi e verifica o certificado do broker. O painel usa MQTT.js por WSS porque opera no navegador. Ambos usam o mesmo identificador do dispositivo nos tópicos com o prefixo `guaratracking/<device_id>/`. O broker valida as credenciais de seus clientes MQTT. A identificação e a autorização do operador no painel ainda dependem da plataforma. [Guia do EMQX Cloud Serverless](https://docs.emqx.com/en/cloud/latest/deployments/port_guide_serverless.html) · [Integração do painel](../src/frontend/src/services/mqtt.ts).

| Tópico | Publicação e consumo | Tratamento no modo normal |
|---|---|---|
| `status` | ESP32 → broker → painel | JSON retido com lacre, bateria, ciclo, NF, dias fora, indicador de fix, última posição válida (`latitude`, `longitude` e `gnss_idade_s`) e fila. Sai na conexão, a cada 60 s e após mudança relevante, respeitando intervalo mínimo de 1 s entre atualizações antecipadas. |
| `evento` | ESP32 → broker → painel | JSON de uma ocorrência, como `CICLO_INICIADO` ou `VIOLACAO_LACRE`, entregue aos assinantes conectados. |
| `online` | ESP32 ou broker → painel | Texto retido. O ESP32 publica `online` ao conectar. Em queda anormal da sessão, o broker publica `offline` pelo Last Will configurado com QoS 1. |
| `cmd` | Painel ou cliente de teste → broker → ESP32 | JSON de solicitação com `id`, `acao` e argumentos quando necessários. |
| `cmd/resposta` | ESP32 → broker → clientes assinantes | JSON com o mesmo `id`, o campo `ok` e, em caso de recusa, o erro. O painel associa esse resultado ao comando correspondente. |

As publicações de rotina usam QoS 0. No modo normal, comandos, eventos e respostas são publicados sem retenção. Se a conexão falha, o ESP32 guarda os eventos pendentes na fila da NVS e tenta reenviá-los em ordem ao reconectar. A capacidade é limitada. O aceite de publicação pelo cliente MQTT sinaliza o envio local. A mensagem `cmd/resposta` informa o resultado da ação no firmware. A confirmação de entrega ao painel e a persistência remota exigem mecanismos adicionais. [CT72 — Fila sem rede](#evidencias-ct72) · [CT73 — Queda de energia e Last Will](#evidencias-ct73).

Os exemplos usam identificadores fictícios e mostram os campos relevantes de cada mensagem.

1. **Abrir ciclo (CT84).** O painel publica `{"id":"c1","acao":"ciclo_iniciar"}` em `cmd`. Com o dispositivo pronto e sem ciclo ativo, o ESP32 abre o ciclo e publica `CICLO_INICIADO` em `evento`. O novo `status` traz `"ciclo_ativo": true` e a mensagem em `cmd/resposta` traz `{"id":"c1","acao":"ciclo_iniciar","ok":true}`. Quando recebe a resposta com o mesmo `id`, o painel exibe “Executado pelo ESP32”. [Captura do CT84](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131CmdAbrirCiclo.png).
2. **Simular violação do lacre (CT71).** Com o lacre em estado fechado e sem autorização vigente, o MQTT Explorer publica `{"id":"l1","acao":"lacre","valor":"aberto"}` em `cmd`. O ESP32 sinaliza a violação no LCD e no buzzer. O broker distribui `VIOLACAO_LACRE` com `"critico": true` em `evento`, `"lacre": "violado"` no novo `status` retido e `{"id":"l1","acao":"lacre","ok":true}` em `cmd/resposta`. Neste ensaio, as mensagens foram conferidas no MQTT Explorer. [Evidências do CT71](#evidencias-ct71).

#### Fluxo de um comando

A Figura 3.3.6-4 mostra o caminho de um comando enviado pelo painel. O painel cria um identificador único (`id`), publica o JSON em `cmd` sem retenção e passa a aguardar a resposta por 10 s. O ESP32 valida o JSON, a ação e o estado do ciclo antes de agir. Quando aceita o comando, aplica a mesma regra usada pelos botões, salva o contexto na NVS e mostra a mensagem no LCD. Em seguida publica, nesta ordem, o evento da ação em `evento`, o resultado em `cmd/resposta` e um novo `status` retido. O novo `status` respeita o intervalo mínimo de 1 s entre publicações. Na recusa, o ESP32 não altera o estado e, salvo no encerramento recusado, publica apenas `cmd/resposta` com `"ok": false` e o código do erro. O painel liga cada resposta ao comando pelo `id` e mostra o resultado no registro do comando. Se a resposta não chega no prazo, o comando fica como “Sem resposta”. Nesse caso, o operador confere `status` e `evento` antes de repetir, pois o ESP32 pode ter executado a ação sem que a resposta chegasse ao painel. [Adaptador MQTT do painel](../src/frontend/src/services/mqtt.ts) · [Tratamento dos comandos no firmware](../src/firmware/main.cpp) · [Contrato dos tópicos](outros/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/protocolo-mqtt-dashboard.md).

![Diagrama de sequência de um comando: o painel publica em cmd, o broker entrega ao ESP32, que responde com evento, cmd/resposta e status quando aceita, apenas com cmd/resposta quando recusa, e o painel marca sem resposta após 10 s](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/fluxoComando.svg)

*Figura 3.3.6-4 — Fluxo de um comando entre o painel, o broker e o ESP32, com os três desfechos possíveis: aceito, recusado e sem resposta. Elaboração do grupo com base no firmware e no adaptador MQTT do painel.*

[Abrir o diagrama em SVG](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/fluxoComando.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.3.6-arquitetura-prototipo/fluxoComando.mmd).

A Tabela 3.3.6-4 relaciona as ações do formulário do painel ao campo `acao` publicado em `cmd`, ao evento gerado quando o comando é aceito e às recusas mais comuns. Qualquer ação também é recusada com `json_invalido` quando o JSON está malformado e com `dispositivo_desligado` quando o dispositivo foi desligado pelo botão ON/OFF.

**Tabela 3.3.6-4 — Ações do painel, mensagens publicadas e recusas.**

| Ação no painel | `acao` em `cmd` | Evento quando aceita | Recusas em `cmd/resposta` |
|---|---|---|---|
| Abrir ciclo | `ciclo_iniciar` | `CICLO_INICIADO` | `ciclo_ativo`, quando já existe um ciclo aberto. |
| Registrar NF de remessa | `remessa`, com a NF em `valor` | Nenhum. A NF aparece no próximo `status` periódico, em até 60 s. | `sem_ciclo_ativo`; `nf_invalida`, quando a NF está vazia, passa de 15 caracteres ou usa símbolos fora de letras, dígitos, `-`, `.` e `/`. |
| Autorizar retirada | `autorizar` | `AUTORIZACAO_REGISTRADA`, com a janela de 3 dias | Nenhuma recusa própria. |
| Registrar NF de retorno | `nf_retorno` | `NF_RETORNO_LANCADA` | `sem_ciclo_ativo`; `nf_ja_lancada`, quando a NF de retorno já foi registrada no ciclo. |
| Encerrar ciclo | `ciclo_encerrar` | `CICLO_ENCERRADO` | `sem_ciclo_ativo`; `encerramento_recusado`, com o motivo `lacre_aberto` ou `nf_retorno_ausente`. Neste caso o ESP32 também publica o evento `ENCERRAMENTO_RECUSADO`. |

#### Alcance da montagem

O que já foi verificado e o que ainda está planejado aparecem separados abaixo. [Manual de componentes](manual-de-instrucoes.md#11-componentes-externos) · [Projeto da placa](../src/firmware/placa_do_grupo/README.md) · [Adaptador MQTT do painel](../src/frontend/src/services/mqtt.ts).

- **Verificado.** Comandos do painel ao ESP32 físico (CT84), violação simulada por MQTT (CT71), encerramento recusado e aceito com o anel do lacre no GPIO27 (CT87), fila sem rede (CT72), Last Will (CT73), posição com fix e perda do fix no `status` com o ATGM336H-5N (CT92 e CT93, com evidência parcial) e senha do broker incorreta (CT95). A placa do grupo foi conferida pino a pino com multímetro.
- **Implementado, sem ensaio físico.** O `status` publica a última posição válida com a idade, e o painel a mostra no detalhe e no mapa; o firmware também aceita `posicao` por MQTT para responder com a posição atual, histórica ou ausente. A exibição no painel da posição vinda do ATGM336H-5N ainda não tem captura (CT92 e CT93). A leitura da bateria real pelo divisor no GPIO34 está projetada e o ambiente do firmware existe, mas o divisor ainda não foi montado; faltam a montagem, a calibração com multímetro e a execução gravada do CT91. Também falta ensaiar o funcionamento completo do protótipo sobre a placa, com o GNSS no J4.
- **Planejado.** Sensor de lacre definitivo, separação entre USB e baterias na placa e transporte para uso em campo.

O modo de economia é uma configuração adicional do firmware. O ESP32 acorda por temporizador, abre uma janela de aquisição e rede, tenta publicar estado e eventos e volta ao deep sleep. Há um perfil de teste com intervalo de 120 s e um perfil diário. A configuração atual mantém o receptor GNSS alimentado durante o sono do ESP32. A validação física e a medição de autonomia seguem pendentes. [Configuração do modo de economia](../platformio.ini) · [Montagem de três botões](../src/firmware/prototipo_3botoes/README.md).

### 3.3.7. Arquitetura Refinada da Solução (sprint 5)

![Ilustração em estilo solarpunk do cenário da solução: o case do GuaráTracking preso a uma motobomba numa usina de bioenergia no cerrado, a torre Wi-Fi, a nuvem do broker sobre um pequeno data center, a oficina com o painel, o pavilhão do banco de dados e um segundo escritório, ligados por linhas tracejadas vermelhas numeradas de 1 a 8 e agrupadas em módulo IoT, rede, aplicação e dados](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/cenarioSolarpunkArquitetura.jpg)

*Ilustração conceitual do cenário de uso, gerada com IA (ElevenLabs) e anotada pelo grupo: os números seguem o caminho da mensagem das Figuras 3.3.7-1 e 3.3.7-2, agrupados em módulo IoT, rede, aplicação e dados. Os detalhes técnicos estão nas figuras a seguir.*

#### Visão geral

A arquitetura refinada do GuaráTracking foi projetada para a **placa v19**. Ela incorpora o divisor da bateria introduzido na v18, elimina o conector J5 e aumenta o espaçamento entre os furos do lacre no J7. A integração da v19 é trabalho futuro. O protótipo final usa a **placa v17**, soldada e montada no case de MDF, como mostra a [foto do protótipo](#prototipo-final-figuras).

A Figura 3.3.7-1 resume o caminho da telemetria do dispositivo até o painel e o caminho de volta dos comandos. A Figura 3.3.7-2 detalha as interfaces entre os blocos. A primeira figura ilustra o percurso da mensagem com o desenho da v18. A segunda detalha a arquitetura planejada para a v19 e identifica a v17 usada no protótipo. Os blocos 01 a 15 mantêm a numeração da seção 3.3.6, e a Tabela 3.3.7-1 descreve os blocos acrescentados (16 a 22) e as atualizações dos blocos 08 e 12.

![Ilustração em traço técnico da arquitetura refinada: o case do GuaráTracking sobre a motobomba, o ponto de acesso Wi-Fi, o EMQX Cloud, dois computadores com o painel, o banco Supabase e o login, ligados por linhas tracejadas, com o caminho da mensagem em vermelho numerado de 1 a 8](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/arquiteturaRefinadaVisaoGeral.jpg)

*Figura 3.3.7-1 — Ilustração do caminho da mensagem na arquitetura refinada. O grupo usou o desenho KiCad da v18, versão intermediária do projeto da v19, e capturas do painel. O protótipo montado com a v17 aparece na Figura 3.4.5-1.*

1. **GPS → ESP32.** O ATGM336H-5N envia frases NMEA pela UART2, a 9.600 bps. No perfil de bancada de três botões, o ESP32 tenta obter um fix a cada 30 s. A última posição válida fica na NVS, e o estado do lacre vem da entrada GPIO27 no perfil com anel.
2. **Wi-Fi.** O `status` em JSON sai pela antena do case até o ponto de acesso, em 2,4 GHz.
3. **EMQX Cloud.** MQTT sobre TLS, porta 8883, no tópico `guaratracking/<device_id>/status`.
4. **Painel.** Assina o mesmo tópico por WebSocket seguro (porta 8084) e publica os comandos em `cmd`.
5. **Cerca virtual.** Decide a etapa do ativo pela posição (RN23) e gera os avisos por persona.
6. **Supabase.** Grava ativos, cercas, avisos e oficinas por HTTPS, com Realtime.
7. **Outros computadores.** Outra persona vê a mesma mudança pelo broker e pelo Realtime.
8. **Alarme.** Se o lacre abre na oficina sem NF de remessa (RN24), o painel publica `alarme`, o ESP32 toca o buzzer por até 30 s e confirma em `cmd/resposta`.

#### Diagrama de blocos

![Diagrama de blocos da arquitetura refinada em quatro grupos: módulo IoT (GPS com antena, anel do lacre, bateria com BMS e LM2596, botões, ESP32, LCD, buzzer, flash NVS, protótipo com a v17 e projeto futuro da v19), rede (ponto de acesso Wi-Fi e EMQX Cloud), aplicação (painel, cerca virtual, central de avisos, gestão do ativo, outro computador e MQTT Explorer) e dados (Supabase e o login), com as ligações rotuladas por interface e porta e o caminho da mensagem numerado de 1 a 8](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/arquiteturaRefinada.svg)

*Figura 3.3.7-2 — Diagrama de blocos da arquitetura refinada. Cada bloco traz o número, a categoria (sensor, microcontrolador, display, atuador, broker, interface, banco) e a função; cada ligação traz a interface ou o protocolo e a porta. Traço contínuo: ligação com fio ou interna; tracejado: sem fio ou pela internet; vermelho: o caminho da mensagem, na ordem de 1 a 8, explicada no quadro na base da figura. O bloco tracejado da v19 identifica uma evolução futura que ainda requer montagem e ensaios. O MQTT Explorer, também tracejado, é uma ferramenta de diagnóstico. Fonte: [arquiteturaRefinada.svg](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/arquiteturaRefinada.svg), gerada por [arquiteturaRefinada.py](../src/scripts/arquiteturaRefinada.py); versão textual em Mermaid: [arquiteturaSprint5.mmd](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/arquiteturaSprint5.mmd).*

#### O que mudou nesta sprint

As mudanças aparecem abaixo, com a imagem correspondente quando há, no mesmo traço da Figura 3.3.7-1.

##### Placa v17 utilizada e evolução projetada para a v19

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/placaV18Explodida.jpg" alt="Placa v18 em vista explodida: PCB, soquetes do ESP32, DevKitC e os módulos externos ligados por fios" width="820"></p>

*Figura 3.3.7-3 — Placa v18 em vista explodida, com o ESP32 e os módulos externos. A v19 mantém este arranjo de módulos.*

A **v17** foi usinada, soldada e conferida pino a pino na Sprint 4. Na Sprint 5, o grupo montou essa placa no case. A **v18** introduziu o divisor na placa (R2 de 100 kΩ, R3 de 33 kΩ, C3 e pad J12) e retirou o J5. O projeto da **v19** manteve essas mudanças e afastou os furos do J7 para facilitar a soldagem do anel do lacre. As placas v18 e v19 foram usinadas. A soldagem, a integração no case e os ensaios da v19 são trabalho futuro.

##### O caminho do GPS na placa

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/caminhoGpsEsp32.jpg" alt="Lado do cobre da placa v18 com a trilha real do pino 3 do J4 até o GPIO36 destacada em vermelho" width="720"></p>

*Figura 3.3.7-4 — Trilha do TX do GNSS, do pino 3 do J4 ao GPIO36 do ESP32, destacada no arquivo KiCad da v18.*

##### Energia e leitura da bateria

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/energiaBateriaLm2596.jpg" alt="Caminho da energia das duas células 18650 pelo BMS, pela chave e pelo LM2596 até a entrada de 5 V da placa" width="820"></p>

*Figura 3.3.7-5 — Da bateria à placa: 2 × 18650, BMS 2S, chave SW4, LM2596 (5,0 V) e J10.*

As duas células 18650 em série passam pelo BMS 2S e pela chave SW4 e chegam ao LM2596, que entrega 5,0 V à placa pelo J10. Esse circuito alimenta a v17 na montagem final. A medição da tensão do pack é uma melhoria prevista na v19: o divisor de 100 kΩ e 33 kΩ leva o sinal ao GPIO34 (ADC1) no circuito projetado. O ambiente `bancada-3botoes-bateria-real` converte esse sinal em porcentagem. A situação dos ensaios está na [seção 3.4.5](#prototipo-final-testes).

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/placaV19Cobre.png" alt="Prévia do cobre da placa v19, com o conector J12, os resistores R2 e R3 e o capacitor C3 do divisor da bateria à esquerda" width="560"></p>

*Figura 3.3.7-6 — Prévia do cobre da placa v19, com o divisor da bateria (J12, R2, R3 e C3). Fonte: arquivo KiCad do grupo.*

##### LCD com sete telas

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/lcdSeteTelas.jpg" alt="LCD 16 por 2 mostrando LACRE INTEGRO, ao lado da lista das sete telas" width="720"></p>

*Figura 3.3.7-7 — As sete telas do LCD; a sétima, Identificação, mostra o nome da placa no broker.*

O dispositivo ganhou a tela **Identificação**, com o nome da placa no broker (`MQTT_DEVICE_ID`) e a conexão. Ela abre ao ligar, para a pessoa saber qual nome procurar no painel ao cadastrar o envio. Só foi verificada em teste de host (CT104).

##### Painel e gestão do ativo

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/painelFichaAtivo.jpg" alt="Notebook com a ficha de um ativo no painel: etapas do ciclo, NF, prazo e TAG" width="720"></p>

*Figura 3.3.7-8 — Ficha de um ativo no painel. A telemetria chega pelo broker por WSS 8084 e, no modo de dados reais, o painel combina esses dados com o cadastro do envio no Supabase. Captura anterior ao login: hoje cada conta vê só o próprio perfil no topo, com o botão Sair.*

O painel agora reúne a gestão do ativo (bloco 22). O botão Minha localização centra o mapa na posição do usuário. A aba Oficinas do PCM lista todas as oficinas e remove uma com as cercas ligadas: o banco apaga a oficina primeiro e, se a exclusão das cercas falhar, o painel tenta reinserir a oficina e avisa que nada mudou. Se a reinserção também falhar, as cercas ficam no banco sem a oficina (`fences_failed_orphan`), e o painel avisa a falha parcial e pede para recarregar e conferir o cadastro antes de repetir. O estado local só muda depois que o banco conclui, e o modo observador não grava nada. O ciclo de um ativo pode ser encerrado à força, com motivo e confirmação (RN25): o painel envia `ciclo_encerrar` com `valor` `forcado`, a placa fecha o ciclo mesmo com lacre aberto ou sem NF de retorno e registra `forcado` no evento `CICLO_ENCERRADO`. No modo dados reais, o painel só encerra o ativo depois de a placa responder ou de o PCM confirmar que quer encerrar só no painel. O ativo aparece encerrado com um selo de pendência, que só sai quando um `status` mostrar o ciclo inativo na placa, porque a resposta pode se perder ou a placa pode estar desligada. Registrar à mão a saída de um ativo que o GNSS ainda mostra dentro da usina pede confirmação. O novo envio separa as placas conectadas das desligadas, e "Onde estão" lista as placas do broker, também as sem GNSS.

##### Auditoria local de evidências

O painel registra a origem, a data e hora com fuso, o ciclo ou caso de teste, o tipo e a referência de cada evidência. O IndexedDB guarda os metadados no navegador e no endereço do painel. O arquivo é acessado pela referência informada. Em 14/12/2026, o ensaio [AUD-ESP32-MQTT](#artefato-12-aud-esp32-mqtt) confirmou a recuperação do registro após o reinício da ESP32, a chegada de um novo status MQTT e a recarga da página.

##### Cerca virtual e central de avisos

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/cercaVirtualPainel.jpg" alt="Mapa do painel com as cercas da usina e da oficina, três leituras seguidas além de 20 metros da borda e a etapa Indo para a oficina" width="820"></p>

*Figura 3.3.7-9 — A cerca virtual na tela real do painel: leituras seguidas além de 20 m da borda mudam a etapa. Captura anterior ao login: hoje cada conta vê só o próprio perfil no topo, com o botão Sair.*

O painel compara a posição que chega no `status` com as cercas cadastradas (polígono ou círculo) e decide a etapa do ativo: na usina, a caminho, na oficina e de volta (RF036 e RN23). A mudança só vale além de 20 m da borda e com leituras seguidas do mesmo lado (3 por padrão e 2 no modo dados reais, RN23). Uma posição com mais de 2 min não conta como leitura: sem fix a placa repete a última posição válida, e isso confirmava uma saída que não aconteceu. O motor roda para todas as placas que publicam no broker, não só para a do `VITE_MQTT_DEVICE_ID`. Cada mudança de etapa, violação ou retorno do lacre vira um aviso por persona (PCM, Fiscal e Logística).

##### Banco compartilhado

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/supabaseModelagem.jpg" alt="Banco Supabase com o quadro da modelagem de dados: tabelas ativos, cercas, avisos e oficinas, e um segundo computador ligado ao banco" width="820"></p>

*Figura 3.3.7-10 — Supabase e a modelagem de dados; o segundo computador recebe as mudanças pelo Realtime.*

O painel grava no Supabase (PostgreSQL com Realtime), de modo que a mudança feita num computador aparece nos outros. A modelagem tem quatro tabelas: `ativos` (`id`, `stage`, `data` em jsonb, `updated_at`), `cercas` (`id`, `name`, `kind` usina, oficina ou autorizada, `shape` em jsonb), `avisos` (`id`, `to_persona` PCM, Fiscal ou Logística, `asset_id`, `text`, `read`, `at`) e `oficinas` (`id`, `data` em jsonb). No modo de dados reais, o envio de cada placa é gravado em `ativos` e se junta ao `status` vindo do broker. A NF de remessa e a criação do envio só avançam depois que a placa confirma o comando, e uma placa ligada sem envio aparece em amarelo no mapa, com atalho para criar o envio.

##### Alarme remoto

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/alarmeRemoto.jpg" alt="Ilustração do percurso previsto do comando de alarme do painel até o buzzer no dispositivo, passando pelo broker e pelo Wi-Fi" width="720"></p>

*Figura 3.3.7-11 — Ilustração do percurso do comando `alarme` até o buzzer e da confirmação em `cmd/resposta`. A evidência do CT101 registra o envio do comando no painel.*

Quando a cerca indica alerta, o painel publica `alarme` em `guaratracking/<device_id>/cmd` da placa do próprio ativo, e o ESP32 aciona o buzzer por 1 a 30 s (RF037). A regra do lacre aberto na oficina sem NF de remessa gera um aviso de alta prioridade e esse alarme (RN24). O painel publica o alarme automático após a carência de 60 s da abertura, com conexão MQTT ativa e envio habilitado. Em modo observador ou com o envio desabilitado, fica apenas o registro. O intervalo mínimo de 2 min é por placa e começa após a confirmação do comando. Em caso de falha ou ausência de resposta, o painel tenta novamente. Com mais de um painel aberto, cada painel envia o comando com uma chave (ativo e motivo), e a própria placa descarta o repetido dentro de 2 min, respondendo "duplicado".

#### Percurso da mensagem em vídeo

Para acompanhar a mesma arquitetura em movimento, o vídeo abaixo (2 min 13 s) segue uma mensagem desde o GPS até o painel e o banco, e depois o caminho de volta do comando `alarme` até o buzzer. A placa aparece a partir do arquivo KiCad da v18, com as trilhas reais (a v18 é a base da v19), e o painel aparece em capturas da aplicação. Cada ligação traz o tipo (com fio, sem fio ou pela internet), a porta e o arquivo do código que a implementa. O vídeo mostra ainda a modelagem de dados do Supabase e o caráter em rede da solução, com mais de um computador ligado ao broker e ao banco. Os módulos externos, o case e os equipamentos de rede são representações simplificadas, e o detalhamento de cada bloco continua nas tabelas desta seção.

[![Prévia do vídeo do percurso da mensagem na arquitetura refinada: o case do GuaráTracking sobre a motobomba](../assets/3-desenvolvimento-resultados/3.3.7-arquitetura-refinada/videoArquiteturaRefinada.jpg)](https://drive.google.com/file/d/1pubXRcJf98uofbaO09UqBbOXXxuS8ybI/view?usp=sharing)

*Vídeo 3.3.7-1 — Percurso da mensagem na arquitetura refinada. Clique na imagem para assistir no Google Drive: [link do vídeo](https://drive.google.com/file/d/1pubXRcJf98uofbaO09UqBbOXXxuS8ybI/view?usp=sharing).*

> **Nota (16/12/2026).** O vídeo mostra o projeto da solução e foi gravado antes de duas definições. O login, que ele cita como previsto, já está implementado: o painel pede usuário e senha, e o banco só entrega e grava dados para contas com papel (bloco 19, [CT105](#ct105)). O vídeo usa o desenho da v18, que serviu de base à v19 projetada. A montagem física do protótipo usa a v17.

#### Blocos acrescentados e atualização do painel

**Tabela 3.3.7-1 — Blocos novos e atualização do painel em relação à Tabela 3.3.6-1.** O bloco 12 é o painel como um todo; a auditoria local é uma atualização dele, e a gestão do ativo (bloco 22) é uma função nova dentro dele.

| Bloco | Componente | Função | Ligação e situação |
|---|---|---|---|
| 12 | Painel web, auditoria local | Registra a origem, o horário da coleta, o ciclo ou caso de teste, o tipo e a referência de cada evidência. | Implementado no dashboard. A consulta usa o IndexedDB do navegador. |
| 16 | Cerca virtual no painel | Funções puras em `geofence.ts` decidem se a posição está dentro ou fora de cada cerca, com folga de 20 m e confirmação em leituras seguidas: 3 por padrão e 2 no modo dados reais; posição com mais de 2 min é ignorada (RN23). | Recebe a posição pelo bloco 12. CT100 aprovado em simulação, [CT104](#ct104) em host e duas transições registradas em [observação de campo](#cerca-virtual-em-campo). Ensaio formal pendente. |
| 17 | Central de avisos | Reúne avisos de etapa, lacre e oficina sem NF, separados por persona. | Alimentada pelo bloco 16 e pelo `evento` do dispositivo. Gravada no bloco 18. |
| 18 | Supabase, PostgreSQL com Realtime | Guarda `ativos`, `cercas`, `avisos` e `oficinas` e propaga mudanças entre computadores. | HTTPS e WebSocket a partir do painel. Só contas com papel leem e gravam (políticas RLS); dados fictícios. |
| 19 | Login e perfis | Autenticação por Supabase Auth e três papéis no painel (PCM, Fiscal e Logística). | Implementado (#273, CT105). Serviço de aplicação, permissões por operação e auditoria compartilhada no servidor seguem previstos. |
| 08 | Placa v17 (protótipo físico) | A mesma da Sprint 4, agora dentro do case em MDF. | Usinada, soldada e conferida pino a pino. |
| 20 | Placa v18 (versão intermediária) | Introduz o divisor de bateria (R2, R3, C3 e J12) e retira o J5. | Usinada e ainda sem solda. Serviu de base ao projeto da v19. |
| 21 | Placa v19 (evolução futura) | Mantém o divisor da v18 e afasta os furos do J7 para a soldagem do anel do lacre. | Projeto documentado e placa usinada. Soldagem, integração no case e ensaios pendentes. |
| 22 | Gestão do ativo no painel | Minha localização, aba Oficinas com remoção consistente com as cercas e encerramento forçado do ciclo (RN25), enviado como `ciclo_encerrar` com `valor` `forcado`. | Função do painel (bloco 12), numerada à parte por ser nova; ligada aos blocos 11 e 18. Testes automatizados no computador (CT104); sem ensaio com a placa. |

#### Fluxo da cerca e do alarme

```mermaid
sequenceDiagram
    participant E as ESP32 (placa do ativo)
    participant B as EMQX Cloud
    participant P as Painel (cerca virtual)
    participant D as Supabase
    E->>B: status com posição e lacre (MQTT/TLS)
    B->>P: status (WSS 8084)
    P->>P: cruza o status com o envio cadastrado
    alt posição ausente ou sem fix atual (RN23)
        P->>P: mantém a etapa, sem contar uma nova leitura
    else posição atual
        P->>P: compara com as cercas (20 m e 2 leituras por padrão em dados reais)
        opt transição confirmada
            P->>D: atualiza a etapa em ativos e grava o aviso em avisos
        end
        opt alerta com envio automático permitido (RF037)
            P->>B: comando alarme em cmd da placa do ativo
            B->>E: alarme de 1 a 30 s
            E->>B: cmd/resposta com o mesmo id
            B->>P: confirmação MQTT
        end
    end
```

*Figura 3.3.7-12 — Caminho da posição até a etapa do ativo e o alarme remoto. A confirmação em `cmd/resposta` mostra que o ESP32 respondeu ao comando; não prova que o alarme foi ouvido por alguém.*

```mermaid
sequenceDiagram
    participant U as PCM (painel)
    participant B as EMQX Cloud
    participant E as ESP32 (placa do ativo)
    participant D as Supabase
    U->>U: pede "Encerrar à força", informa o motivo e confirma
    U->>B: ciclo_encerrar com valor forcado, id único (WSS 8084)
    B->>E: comando em cmd
    alt a placa confirma a execução em até 12 s
        E->>E: fecha o ciclo, mesmo com lacre aberto ou sem NF de retorno
        E->>B: evento CICLO_ENCERRADO com forcado e resposta em cmd/resposta
        B->>U: resposta da placa
        U->>D: grava o ativo como encerrado, o motivo e o selo de pendência
    else a placa não responde ou recusa
        U->>U: pergunta se deve encerrar só no painel
        opt o PCM confirma
            U->>D: grava o ativo como encerrado, o motivo e o selo de pendência
        end
    end
    Note over U,E: o selo só sai quando um status do broker mostrar o ciclo inativo
    E->>B: publica status com o ciclo inativo
    B->>U: entrega o status pela assinatura MQTT
    U->>U: o selo de pendência some na interface
```

*Figura 3.3.7-13 — Encerramento forçado do ciclo (RN25), com o caminho em que a placa não responde. Exceção à RN11, registrada no histórico do ativo e, quando a placa responde, no evento `CICLO_ENCERRADO`. Quando chega o status de ciclo inativo, o selo some na interface, sem uma nova gravação no banco.*

#### Envio mais frequente durante a viagem

No modo economia a placa enviava uma vez por dia, e a cerca só muda a etapa com leituras seguidas (RN23): a etapa levaria dias para mudar. Com a RN26, o intervalo passa a depender da viagem e da distância às cercas. A cerca continua decidindo a etapa no painel; a placa só usa as cercas para saber quando vale a pena enviar mais.

**Tabela 3.3.7-5 — Intervalo de envio no modo economia (RN26).**

| Situação | Uso real | Ensaio do modo economia (`economia-3botoes-cerca`) |
|---|---|---|
| Sem viagem, sem cercas ou longe delas | 24 h | 10 min |
| Em viagem, até 1.000 m além do raio de uma cerca | 5 min | 30 s |
| Saiu dessa zona (passo intermediário) | 1 h, por até 6 h | 2 min, por até 10 min |

A viagem fica gravada na NVS: se a placa for religada no meio dela, parte como perto, e a falta de fix a leva ao intervalo de trânsito, não às 24 h.

O passo intermediário cobre a estrada: sem ele, o ativo sairia da usina e só daria notícia no dia seguinte. O limite de 6 h evita gastar bateria numa viagem longa; depois dele, a chegada à oficina pode levar até 24 h para aparecer.

```mermaid
sequenceDiagram
    participant L as Logística (painel)
    participant B as EMQX Cloud
    participant E as ESP32 (firmware no modo economia)
    L->>L: registra a coleta (viagem em andamento)
    L->>B: comando cercas retido em cmd (usina, oficina, viagem)
    Note over E: reiniciada no carregamento (ou na próxima janela)
    B->>E: entrega o comando retido
    E->>E: grava as cercas e a viagem na NVS
    loop cada janela
        E->>E: mede a posição e calcula a distância às cercas
        E->>B: status com zona e janela_s
        B->>L: ficha mostra o intervalo em uso
        E->>E: dorme 5 min (perto), 1 h (trânsito) ou 24 h (longe)
    end
    L->>B: chegada registrada: cercas retido com viagem=false
    Note over E: se estiver dormindo, só lê quando acordar
    B->>E: entrega o comando retido
    E->>E: grava a viagem desligada e passa a dormir 24 h
```

*Figura 3.3.7-14 — Envio das cercas e da viagem à placa e escolha do intervalo (RN26). Na chegada, a placa só volta às 24 h depois de acordar e ler o `cercas` com `viagem` falsa. Fluxo implementado em código; não ensaiado na placa.*

Três pontos de operação:

- **Reinício no carregamento.** Com intervalo de 24 h, a placa só saberia do envio na janela seguinte. Na demonstração, ela é reiniciada depois de registrar a coleta (e na oficina, depois de registrar a saída). A volta também atrasa: com a viagem desligada, a placa fica em 24 h na oficina, e a etapa só vira "Voltando" depois de duas leituras fora da cerca (até cerca de 48 h) ou do registro manual, quando a viagem é ligada de novo. Acordar de 1 em 1 h só para ler comando, sem GNSS (`ECONOMY_CHECK_INTERVAL_S`), já existe no firmware, mas fica desligado; é trabalho futuro que depende de medir a bateria.
- **Só Wi-Fi.** O protótipo só envia onde há uma rede conhecida; na estrada, o status não chega ao painel sem ela. Rede móvel (4G) é evolução futura.
- **Um comando retido por vez.** O tópico `cmd` guarda só a última mensagem retida. O painel envia `cercas` retido e o `alarme` sem retenção, então um não apaga o outro, mas um comando retido publicado à mão substitui o `cercas`. Em economia, o `alarme` não alcança a placa dormindo.

#### Configurações do dispositivo e fluxos de comunicação

O firmware tem ambientes de compilação (PlatformIO) que mudam a pinagem, o sensor do lacre, a leitura da bateria e o ciclo de energia. O quadro abaixo separa as configurações que importam para a arquitetura. O fluxo de comunicação é o mesmo em todas as que usam rede: ESP32, Wi-Fi, EMQX Cloud (MQTT/TLS, porta 8883) e painel (MQTT sobre WSS, porta 8084). O que muda é a origem do lacre, da bateria e do tempo.

**Tabela 3.3.7-0 — Configurações do dispositivo, o que cada uma muda e a situação.**

| Configuração (ambiente) | Lacre | Bateria | Ciclo de energia e coleta GNSS | Situação |
|---|---|---|---|---|
| `demo` e `weekly` | Simulado | Simulada | Acelerado (1 s = 1 dia) no `demo`; real, com GNSS a cada 7 dias, no `weekly` | Simulador Wokwi e bancada da Sprint 2 |
| `bancada` e `bancada-alternada` | Entrada física com debounce | Potenciômetro (removido na Sprint 4) | Contínuo; GNSS a cada 30 s | Montagem em protoboard (CT46–CT69) |
| `bancada-3botoes` (padrão) | Comando MQTT `lacre`, sem contato físico | — | Contínuo; GNSS a cada 30 s | Montagem de três botões; base do painel online (CT70–CT95) |
| `bancada-3botoes-anel` | Anel de fio no GPIO27 (J7); o comando `lacre` é recusado | — | Igual ao padrão | CT81, CT87 e CT89 |
| `teste-rapido` (#269, !194), para a demonstração | Como o `bancada-3botoes-anel` | — | Sempre ligada, sem deep sleep; envia o `status` e lê o GNSS a cada 10 s; sem regra de cercas | Compila; sem CT registrado |
| `bancada-3botoes-bateria-real` | Como o padrão | Divisor 100 kΩ / 33 kΩ no GPIO34 | Igual ao padrão | Leitura projetada para a v19; conversão coberta em host |
| `economia-3botoes` e `economia-3botoes-diario` | Simulado pelo painel; contato no GPIO27 previsto | Como o padrão | Deep sleep entre janelas (120 s no teste, uma por dia no diário) | Sem validação física nem consumo medido |
| `economia-3botoes-cerca` (#269), ensaio do modo economia | Como o `economia-3botoes` | Como o padrão | Deep sleep com o intervalo da RN26 (10 min, 30 s perto da cerca, 2 min em trânsito) | Compila; sem ensaio na placa |

#### Decisões de arquitetura

O quadro registra as três escolhas que mais condicionam a arquitetura, o que ficou de fora e o preço de cada uma.

**Tabela 3.3.7-6 — Decisões de arquitetura, alternativas e consequências.**

| Decisão | Alternativa não adotada | Motivo | Consequência |
|---|---|---|---|
| Banco, login e sincronização no Supabase, com políticas por linha (RLS) | Serviço de aplicação próprio, com banco e autenticação à parte | PostgreSQL, autenticação e Realtime prontos, sem servidor para manter no prazo do protótipo | As regras de negócio ficam no painel; o banco só distingue conta com papel de conta sem papel, sem permissão por operação |
| Cerca virtual decidida no painel | Decisão de etapa no firmware | O painel vê todas as placas e cercas, gera os avisos por persona e muda a regra sem regravar o dispositivo | A etapa só muda com um painel aberto; sem rede, a placa não decide a etapa. No modo economia, ela recebe as cercas só para ajustar o intervalo (RN26) |
| MQTT com publicação em QoS 0 | QoS 1, com confirmação de entrega | A biblioteca do firmware (PubSubClient) só publica em QoS 0; a fila na NVS guarda os eventos enquanto não há conexão | Uma mensagem pode se perder no caminho sem que a placa saiba; a publicação não comprova a gravação no painel ou no banco |

#### Suporte aos requisitos

As tabelas atualizam a justificativa da seção 3.3.5 com o que mudou. **Suporte** significa que há um componente responsável; a situação de atendimento continua sendo a da RTM (seção 3.3.4).

**Tabela 3.3.7-2 — Requisitos funcionais e mecanismos da arquitetura refinada.**

| Requisitos funcionais | Mecanismo | Limite atual |
|---|---|---|
| RF001–RF004, RF016–RF017, RF029 (cadastro, vínculo e histórico) | O banco (bloco 18) guarda ativos e oficinas compartilhados entre as personas; o ESP32 mantém contexto e recusas locais. O encerramento forçado (bloco 22, RN25) é a exceção à recusa do RF016. O motivo fica no histórico do painel. A placa emite `CICLO_ENCERRADO` com `forcado` quando executa o comando ([CT104](#ct104) em host). | O banco exige conta com papel, sem restrição de vínculo nem regra por perfil no servidor. O cadastro completo do equipamento e a preservação do histórico em um novo vínculo ainda precisam de verificação de ponta a ponta. |
| RF020 (identidade do dispositivo) | O identificador da placa aparece nos tópicos MQTT e na tela Identificação do LCD. O painel usa esse identificador para associar o envio à TAG. | A identificação da TAG é demonstrável. O cadastro na plataforma com credencial própria por dispositivo permanece pendente. |
| RF005, RF031 (posição e perda de fix) | GNSS ATGM336H-5N, validação local e referência na NVS; o painel mostra a última posição válida e a idade. | Precisão em campo não medida; ensaios CT92 e CT93 com evidência parcial. |
| RF006, RF007, RF032 (lacre e sinalização local) | Anel de fio no J7, LCD e buzzer sinalizam a violação sem LED externo. | Anel ensaiado na bancada (CT81, CT87, CT89); sensor definitivo não existe. O espaçamento maior dos furos do J7 na v19 ainda precisa de ensaio após a montagem. |
| RF008–RF010 (comunicação e fila) | Wi-Fi, MQTT/TLS e fila na NVS separam conexão, transporte e armazenamento. | Publicação com QoS 0 não confirma gravação remota. |
| RF011–RF014, RF019, RF027 (periodicidade, prazo e bateria) | Temporizadores e regras de prazo no firmware. A RN26 implementa intervalos adaptativos no modo economia; o RF011 especifica, em separado, o padrão semanal configurável. A v19 prevê a leitura pelo divisor no GPIO34. | O padrão semanal tem evidência no Wokwi (CT02) e a RN26 tem teste em host ([CT104](#ct104)). A cobertura dos testes de bateria está na [seção 3.4.5](#prototipo-final-testes). |
| RF015, RF021–RF022, RF033–RF035 (interface e comandos) | Login e três papéis no painel (bloco 19, RF021); painel em MQTT por WebSocket (com Minha localização e lista das placas do broker); interface local com LCD de sete telas e botões. | Listagem e comandos têm evidência parcial em dados reais. No perfil de três botões, a operação de ciclo pelo painel não comprova os gestos locais originalmente especificados pelo RF035. As permissões por operação no servidor seguem previstas. |
| RF023 (tratamento de alertas por responsável autenticado) | O login (bloco 19) identifica a conta, mas o tratamento ainda não é registrado com ela; a trilha depende do serviço de aplicação. | A auditoria local do bloco 12 fica restrita ao navegador e não identifica o usuário. RF023 e CT-F23 permanecem pendentes. |
| RF036 (etapa pela cerca) | Blocos 16 e 17 decidem a etapa pela posição e registram o aviso (RN23). No modo economia, o painel envia `cercas` e a placa envia mais vezes perto da usina e da oficina (RN26). | CT100 em simulação e [CT104](#ct104) em host. A [observação de campo de 07/12](#cerca-virtual-em-campo) demonstrou a chegada à oficina e à usina com GNSS, mas a saída da oficina foi registrada no painel. O ensaio formal dos limiares segue pendente. |
| RF037 (alarme remoto) | O painel publica `alarme` para a placa do ativo, também pela RN24; o firmware limita o buzzer a 30 s. | CT101 registrou o envio ao sair da usina sem NF. O cenário de oficina da RN24 e o acionamento físico do buzzer por comando seguem sem ensaio formal. |
| RF018, RF024–RF026, RF028, RF030 (API para BI, notificações e escalonamento) | Dependem de um serviço de aplicação, ainda previsto. | Não implementados. |

**Tabela 3.3.7-3 — Requisitos não funcionais (ISO/IEC 25010) e mecanismos.**

| Requisito | Mecanismo | Limite atual |
|---|---|---|
| RNF01 — Adequação funcional | Regras de lacre e ciclo no firmware; cerca e avisos no painel com margem, confirmação e descarte de posição sem fix atual, para não tratar uma leitura isolada ou repetida como mudança de etapa. | Cerca observada parcialmente em campo. Validação formal dos limiares e medição da precisão GNSS pendentes. |
| RNF02 — Eficiência de desempenho | Alerta por evento, sem esperar o ciclo semanal; temporizadores limitam a espera por fix; no modo economia, o intervalo curto vale só durante a viagem (RN26). | Latência até o painel e consumo não medidos, inclusive o dos intervalos da RN26 (CT24 a CT34). |
| RNF03 — Compatibilidade | Tópicos MQTT desacoplam dispositivo e painel; o banco expõe as tabelas por API. | API documentada para BI ainda não existe. |
| RNF04 — Usabilidade | LCD com sete telas (a sétima mostra o nome da placa); painel por persona, central de avisos e mapa com a etapa e o envio. | Em uma tarefa de localização do teste de guerrilha da Sprint 5, a pessoa participante confundiu o horário do último contato da TAG com o da última posição e encontrou o horário correto após uma pergunta da moderação. A versão com login e as metas do CT-U01 seguem sem verificação. |
| RNF05 — Confiabilidade | NVS e fila no dispositivo; no painel, cache local das cercas para abrir sem rede e Realtime para sincronizar; remoção de oficina que tenta desfazer o que gravou se a segunda exclusão falhar e avisa quando a recuperação também falha; o encerramento forçado espera a resposta da placa e, sem ela, só vale no painel com nova confirmação; o ativo mantém o selo de pendência até um `status` mostrar o ciclo inativo. | Falha real de rede e corte na gravação não ensaiados. Na falha dupla da remoção de oficina, a cerca pode ficar sem a oficina no banco até alguém corrigir o cadastro. |
| RNF06 — Segurança | MQTT/TLS com usuário e senha; login no painel por Supabase Auth com três papéis (bloco 19); banco que só entrega e grava para contas com papel ([CT105](#ct105)); chave `service_role` fora do frontend. | A separação por papel vale na navegação: no banco as três contas têm o mesmo acesso. O broker não conhece a conta do painel, e o comando `alarme` e os botões não comprovam identidade. Não usar dados reais antes de auditoria e aceite de TI e Jurídico. |
| RNF07 — Manutenibilidade | Regras do firmware em cabeçalhos testáveis e regras da cerca em funções puras com testes. A auditoria local do bloco 12 apoia o diagnóstico reproduzível (RNF07.1) ao permitir localizar o registro e a referência de um ensaio por origem, ciclo ou CT. | O ensaio AUD-ESP32-MQTT verificou a recuperação de um registro. A cobertura de todos os campos de diagnóstico e a meta de completude da RNF07.1 ainda não foram verificadas. Testes isolados não substituem a integração. |
| RNF08 — Portabilidade | Troca de módulo GNSS ou de transporte concentrada nos adaptadores; case em MDF com a antena no invólucro e fixação por abraçadeiras no equipamento (RNF08.4 a RNF08.6). | Não verificada; NEO-6M e ATGM336H-5N não foram comparados, e fixação, vibração e aquisição GNSS com o case montado ainda serão ensaiadas. |

#### Pontos levantados nas revisões e ajustes feitos

**Pontos dos professores e do orientador.** O feedback de grupo da Sprint 4, a devolutiva do Artefato 12 e o comentário sobre a 3.3.5 estão nas três primeiras linhas da tabela. Há também registros da Sprint 2 (validação da arquitetura do V2 pelo professor Ovídio e a orientação sobre o LED, depois substituída pela dispensa) e uma resposta sobre a ISO 25010. Nos registros de devolutivas consultados, não foram identificados pedidos de mudança específicos sobre a cerca virtual, o banco compartilhado ou o login.

**Tabela 3.3.7-4 — Pontos levantados, ajuste feito e onde está.**

| Origem | Ponto levantado | Ajuste feito | Onde está |
|---|---|---|---|
| Feedback de grupo da Sprint 4 | Consolidar a representação da arquitetura após a atualização da placa. Elogio à distinção entre o que já foi implementado e o que é previsto. | A Figura 3.3.7-1 mostra o caminho da mensagem e a Figura 3.3.7-2 reúne dispositivo, rede, painel, cerca, banco e alarme com a numeração da seção 3.3.6 preservada. O diagrama e a Tabela 3.3.7-1 identificam a v17 usada no protótipo e a v19 projetada como melhoria futura. | 3.3.7, Figuras 3.3.7-1 e 3.3.7-2 e Tabela 3.3.7-1 |
| Devolutiva do Artefato 12 (Sprint 4) | Validar fisicamente a leitura da bateria (CT90 e CT91), comprovar o reenvio dos eventos após a reconexão (CT95 e CT102) e a estabilidade da alimentação ao acionar o buzzer (CT87). | Resposta ponto a ponto na 3.4.5: o CT94 comprova o reenvio após a queda do Wi-Fi; a leitura da bateria, o CT95 e o CT102 físicos e a alimentação sob carga ficam para a v19. | 3.4.5, Pontos levantados pelos professores |
| Orientação sobre a 3.3.5 (feedback ao grupo) | Elogio à fundamentação do RM-ODP, ao detalhamento e à ligação entre componentes e requisitos; demérito na objetividade da apresentação das diferentes configurações do dispositivo e dos fluxos de comunicação de cada uma. Elogio à distinção entre o implementado e o planejado. | Quadro único das configurações (Tabela 3.3.7-0), com lacre, bateria, ciclo de energia e situação, e fluxo de comunicação comum descrito uma vez. A distinção entre implementado e previsto foi mantida, com blocos tracejados. | 3.3.7, Tabela 3.3.7-0 e Figura 3.3.7-1 |
| Professor (Sprint 2) | Manter pelo menos um LED no protótipo físico, além do LCD e do buzzer. | Foi acrescentado um LED vermelho de violação no V2 (GPIO13, 220 Ω), com LCD e buzzer. | Protótipo V2 (3.4.1 e 3.4.2) |
| Grupo, com o acordo do professor (Sprint 4) | O grupo propôs dispensar os LEDs externos, que deixaram de fazer sentido no dispositivo, e o professor concordou. Isso substituiu a orientação anterior. | Removidos do dispositivo; o LCD informa conexão, bateria e lacre e o buzzer sinaliza a violação. | RF032 (3.3.1); 3.3.6, interface local |
| Professor Ovídio (Sprint 2) | Validação do desenho de arquitetura do V2. | O registro de aprovação do desenho não indica pedido de alteração. A orientação sobre o LED está documentada nas linhas anteriores. | Arquitetura do V2 na seção 3.3.5 |
| Professor (Ovídio) | Usar as oito características da ISO/IEC 25010 no lugar do FURPS+ e ter coluna de RNF na RTM. | A seção 3.3.3 e a Tabela 3.3.7-3 adotam as oito características. A seção 3.3.4 inclui a coluna de RNF na tabela de casos físicos e uma matriz dedicada de cobertura dos RNFs. | 3.3.3 e 3.3.4; Tabela 3.3.7-3 |

#### Limitações

A arquitetura foi verificada em níveis diferentes, e cada um aponta o passo seguinte:

- **Cerca virtual e alarme:** CT100 e CT101 foram executados em simulação. A [observação de campo de 07/12](#cerca-virtual-em-campo) registrou duas transições da cerca. O cenário da RN24 e a atuação física do buzzer por comando ainda precisam de ensaio.
- **Placa v19, trabalho futuro:** soldar e integrar a placa ao protótipo e verificar o anel no novo J7 antes de validar a configuração em campo.
- **Gestão do ativo e tela Identificação:** o encerramento forçado, a remoção de oficina e a tela têm testes automatizados no computador (CT104). O ensaio na placa dentro do case, junto com o anel do lacre, fica como trabalho futuro.
- **Intervalo por proximidade (RN26):** coberto em testes no computador (CT104). Depende de Wi-Fi no trajeto e do reinício no carregamento, e o consumo ainda será medido. No modo economia, o alarme remoto só alcança a placa acordada.
- **Acesso:** o login e as contas com papel controlam quem entra no painel e no banco (CT105). As permissões por operação e o serviço de aplicação são a próxima etapa.

A matriz de riscos do projeto (3.1.5) trata riscos de gestão e não mudou; falso alarme e posição velha são tratados como regra (RN23) e teste. A Figura 3.3.6-1 continua representando a placa v17, da Sprint 4, como registro daquela etapa.


## 3.4. Resultados	

**Onde estávamos e onde estamos.** A tabela resume a evolução dos casos de teste entre as duas sprints; os detalhes estão nas seções 3.4.1 e 3.4.2.

| | Sprint 1 (até 24/10/2026) | Sprint 2 (até 06/11/2026) |
|---|---|---|
| Protótipo | Wokwi V1, com LEDs e chaves | Wokwi V2, com LCD, buzzer e LED de violação, e protótipo físico na protoboard |
| CTs antigos | 24 executados no Wokwi (CT01–CT23 e CT35): 21 aprovados, CT18 e CT22 reprovados e CT09 bloqueado | 20 refatorados para o [V2](#rodada-v2) e executados de novo: as saídas passaram dos LEDs para o LCD, o buzzer e o LED de violação, e os casos com ciclo ganharam o passo de vínculo. No V2, CT08, CT15 e CT35 ficaram parciais e CT19 a CT22 não foram repetidos; CT18 aprovado no reteste de 05/11 e no físico (CT65); CT22 repetido no físico (CT62) e aprovado; CT09 segue bloqueado à espera do servidor |
| CTs novos | — | 10 no Wokwi V2 ([CT36–CT42](#cts36-42-interface-v2) e [CT43–CT45](#cts43-45)): 9 aprovados e CT43 parcial; 22 físicos (CT46–CT66 e CT69): todos aprovados, 7 com ressalva (CT49, CT50, CT51, CT52, CT59, CT61 e CT65) |
| Planejados | CT24–CT34 (energia, hardware e comunicação) | CT24–CT34, mais CT67 e CT68 no físico |

### 3.4.1. Protótipo Inicial do Projeto usando o Simulador Wokwi (sprint 1)

**Link do protótipo:** https://wokwi.com/projects/478276108359405569

**Circuito principal (21/10/2026):** o arquivo de referência no repositório é
[`src/firmware/prototipo_wokwi/diagram.json`](../src/firmware/prototipo_wokwi/diagram.json),
com ESP32 DevKit v1, GPS/GNSS customizado, lacre no GPIO27, potenciômetro no GPIO34,
LEDs verde/amarelo/vermelho/azul nos GPIO25/26/23/14, botões nos GPIO33/13 e chave
de rede no GPIO18. O [guia do circuito](../src/firmware/prototipo_wokwi/README.md)
contém a pinagem e o roteiro de diagnóstico. As configurações `wokwi.toml` e
`wokwi.weekly.toml` ficam nessa mesma pasta e são selecionadas por **Wokwi: Select Config File**.
O projeto público acima representa a versão anterior; a Figura 1 e as evidências dos CTs abaixo mostram o circuito local integrado usado nas execuções de 22/10/2026. A publicação da versão integrada segue o [procedimento do guia do circuito](../src/firmware/prototipo_wokwi/README.md#publicação-no-wokwi-web).
Em 28/10/2026 o circuito passou ao **protótipo V2**: os quatro LEDs deram lugar a um LCD 16x2 I2C (GPIO21/22), aos botões de avançar e voltar (GPIO25/26) e a um buzzer (GPIO23); o botão de ciclo passou ao GPIO14, e lacre, chaves, bateria, GNSS e o botão de autorização mantiveram a pinagem. Em 30/10/2026 o V2 ganhou o LED vermelho de violação no GPIO13 e a montagem dos componentes numa protoboard dupla. O dispositivo passou a ligar sem ciclo, e o ciclo 1 só começa quando CICLO é segurado por 3 s. As falhas do GNSS passaram a gerar `GNSS_SEM_FIX` e `GNSS_RECUPERADO`. A descrição do circuito e as rodadas de 22 e 23/10/2026 referem-se ao V1. A validação do V2 está na [rodada V2](#rodada-v2), e os comportamentos novos estão nos [CT43–CT45](#cts43-45).

**Estrutura do código.** O firmware (`src/firmware/main.cpp`) tem `setup()` e `loop()` e funções auxiliares chamadas por eles, como `readSeal()`, `readButtons()`, `updateCycle()` e `updateDisplay()`. No V2, a interface local é controlada pela classe própria `ScreenController` (`src/firmware/include/screen_controller.h`): a instância `screens` monta as cinco telas do LCD e a navegação circular, e é usada no `setup()` e a cada passagem do `loop()` por `updateDisplay()`. A classe tem teste em host (`src/firmware/tests/screen_controller_tests.cpp`). No V1, a classe própria era a `IndicatorController`, que controlava os quatro LEDs; as aprovações de 22 e 23/10/2026 valem para aquela versão, e CT18 e CT22 continuam reprovados. O firmware atual captura as bordas do lacre em ISR, com o debounce temporal decidido em função auxiliar (`src/firmware/include/seal_debounce.h`); o teste em host com 20 transições foi aprovado e a rodada V2 usou essa versão, mas o CT18 repetido no V2 reprovou, por pulsos curtos lidos como abertura quando não há rede. O debounce foi corrigido depois da rodada, e o CT18 passou no reteste de 05/11/2026.

Na Sprint 1 o dispositivo é simulado no Wokwi com um ESP32 DevKit, placa suportada pelo simulador [25]. Cada entrada do circuito representa uma situação física do rastreador: o lacre (`SW_LACRE`), a disponibilidade de conexão (`SW_REDE`), a autorização de retirada (`BTN_AUTORIZAR`), o encerramento ou vínculo de ciclo (`BTN_CICLO`) e o nível da bateria (`POT_BATERIA`). Os LEDs representam estados para inspeção e o Monitor Serial mostra os registros JSON. Não há transporte implementado para servidor ou broker. A integração local inclui GNSS simulado; a validação do hardware GNSS permanece para a Sprint 2.

Na integração atual, o firmware principal já tem o ciclo (CT02–CT04): conta os dias
fora, envia o `STATUS` ao ligar e o `STATUS_SEMANAL` a cada 7 dias, e emite os alertas
de atraso e de permanência. Verde indica lacre íntegro, amarelo pisca no atraso e fica
fixo na permanência, vermelho pisca na violação e azul pisca com a rede simulada
indisponível. O firmware também trata o lacre com retirada autorizada (CT05–CT16),
a fila de eventos sem rede, o debounce dos botões, o alerta de bateria e o encerramento
e o vínculo de ciclo, e a chave ON/OFF (`SW_ENERGIA`, GPIO19) registra o desligamento lógico (CT35).
Os dias do ciclo são contados por um relógio de 64 bits que acumula os intervalos do `millis()`, então a volta do contador de 32 bits (~49,7 dias) não trava o `weekly` antes dos 150 dias. O contexto do ciclo e do lacre e a fila de eventos sem rede ficam na NVS e são restaurados ao reiniciar: o ciclo continua com o mesmo `ciclo_id` e `dias_fora`, e o `STATUS` de inicialização informa `contexto_restaurado`. Sem RTC, o tempo com o ESP32 sem energia não é contado [22]. Ligar com o lacre aberto passa pela mesma detecção e gera `VIOLACAO_LACRE`.
A chave de rede não desliga o Wi-Fi virtual; os estados são apresentados separadamente.

**Tempo e parâmetros atuais.** O firmware principal usa `demo` com coleta a cada 30 s ou `weekly` com sete dias. No `demo`, o ciclo usa a escala `1 s = 1 dia` dos CT02–CT04 (`Config::DayMs`); no `weekly`, o dia é real. O intervalo de coleta é contado a partir da conclusão da coleta anterior, incluindo nova espera de fix quando necessária.

| Parâmetro técnico atual | Valor / comportamento | Fonte |
|---|---|---|
| Intervalo de coleta | 30 s (`demo`) / 7 dias (`weekly`) | `Config::SampleIntervalMs` |
| Espera máxima por fix / idade máxima do fix | 10 s / 3 s | `Config::GpsWaitMs` / `Config::FixMaxAgeMs` |
| Debounce do lacre / dos botões | 60 ms / 50 ms, com detecção por borda | `Config::SealDebounceMs` / `Config::ButtonDebounceMs` |
| Registro local de diagnóstico na NVS (`q0`–`q15`) | 16 registros de amostras de GPS e `seal_changed`; antigos preservados, novo apenas na Serial se cheio. Separado da fila de eventos de negócio | `Config::QueueCapacity` e `enqueue()` |
| Fila de eventos sem rede | 8 eventos, persistidos na NVS (`p0`–`p7`); cheia, descarta o não crítico mais antigo; reenvio na ordem ao reconectar | `EVENT_QUEUE_CAPACITY` em `src/firmware/include/event_queue.h` |
| Janela de autorização | 3 dias medidos em ms a partir do registro da autorização | `Config::AuthorizationWindowDays` e `seal_opened()` |
| Movimento entre coletas válidas | Distância estritamente maior que 100 m | `Config::MovementThresholdM` |
| Heartbeat / tentativa de reconexão Wi-Fi | 2 s / 30 s quando desconectado | `Config::HeartbeatMs` / `Config::WifiRetryMs` |

**Valores propostos para testes de negócio.** O RF012 exige contar os dias fora desde a emissão da NF de remessa. No protótipo atual, a contagem parte do início do ciclo e usa tempo acelerado no `demo`; os ensaios não validam leitura de uma NF real nem data/hora absoluta. A tabela seguinte informa os valores usados nos testes de negócio. O TAPI fixa a referência de 150 dias para permanência e o status semanal; as demais metas dependem do parceiro. Tempo de chegada da autorização e possibilidade de autorização antecipada continuam **PENDENTE DE VALIDAÇÃO**.

| Parâmetro | Valor de teste | Origem |
|---|---|---|
| Status periódico | 7 dias | TAPI ("uma vez por semana, com frequência ajustável") |
| Limiar de permanência | 150 dias (também testado com 10) | TAPI ("150 dias como referência inicial"; MVP 4 pede outros limiares) |
| Prazo previsto de retorno | 5 dias | Valor de teste — `PENDENTE DE VALIDAÇÃO` |
| Janela de autorização de retirada | 3 dias | Valor de teste — `PENDENTE DE VALIDAÇÃO` |
| Capacidade da fila sem conexão | 8 eventos | Valor de teste — `PENDENTE DE VALIDAÇÃO` (RN09) |
| Bateria baixa / recuperada | 20% / 25% | Valor de teste — `PENDENTE DE VALIDAÇÃO` |

**LEDs simultâneos.** Cada LED representa um estado independente e podem acender juntos: verde e vermelho seguem o estado estável do lacre, amarelo segue o ciclo (piscando no atraso, fixo na permanência) e azul pisca com a rede simulada indisponível. O verde pisca durante a retirada autorizada, e todos os LEDs apagam com a chave ON/OFF desligada.

**Do simulador ao dispositivo real.** O alvo principal compila `src/firmware/main.cpp`. O `prototipo_wokwi.ino` da pasta do circuito é um teste independente de bancada. A migração física exige validar interfaces, alimentação, sensores e firmware; não é apenas trocar fontes de leitura.

| Componente no Wokwi | O que representa no dispositivo real |
|---|---|
| ESP32 DevKit | Microcontrolador do rastreador |
| SW_LACRE (chave deslizante) | Sensor do lacre (laço de continuidade ou reed switch) |
| BTN_AUTORIZAR (botão) | Autorização de retirada registrada pelo responsável (no produto, vinda da plataforma) |
| SW_ENERGIA (chave deslizante) | Desligamento lógico no simulador; corte físico entre bateria e ESP32 ainda a validar |
| BTN_CICLO (botão) | Encerramento do ciclo ou novo vínculo, feitos na conferência de retorno |
| POT_BATERIA (potenciômetro) | Percentual sintético; medição física, calibração e diagnóstico do divisor ainda pendentes |
| SW_REDE (chave deslizante) | Disponibilidade simulada, independente do Wi-Fi; sem rede, guarda eventos de negócio; ao reconectar, reenvia pela Serial e esvazia a fila, sem confirmação de servidor |
| LEDs | Diagnóstico local; política futura de indicação e duração depende da implementação |
| Monitor Serial (JSON) | Registro local; não comprova publicação MQTT ou recebimento pela plataforma |

A versão inicial pública não inclui localização. O circuito principal local inclui
GPS/GNSS customizado nos GPIO16/17, feito com a API de chips customizados do Wokwi [26]; ele não modela recepção de satélites nem consumo real.

**Situação dos CT01–CT16 e do CT35:** executados no Wokwi em 22/10/2026, com resultados resumidos abaixo, prints e logs externos. A aprovação indicada se limita ao comportamento funcional observado no simulador. O CT09 permanece **BLOQUEADO** para confirmação de entrega pelo servidor; o CT14 foi corrigido e **APROVADO no reteste de 23/10/2026**, com confirmação das duas recusas do CT16 na mesma versão. As medições exatas de 1 Hz e das fronteiras de debounce não foram realizadas. Os RF/RN e IDs foram preservados, sem alterar o esperado para aprovar falhas. CT17–CT23 foram executados em 23/10/2026, com resultados na tabela complementar abaixo, e CT24–CT34 permanecem planejados no [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md). Testes de lógica em `src/firmware/tests/model_tests.c` são evidência separada da execução no Wokwi e da validação física. O protótipo V2 foi executado novamente em 02 e 03/11/2026, na [rodada V2](#rodada-v2).

![CT01: circuito integrado com verde aceso e STATUS de inicialização no Monitor Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01.png)

*Figura 1 — CT01: inicialização do circuito integrado no Wokwi, com lacre íntegro e dias fora iguais a zero. Fonte: captura real do simulador Wokwi for VS Code, realizada nesta sessão de testes em 22/10/2026.*

**CT#** | **Bloco** | **Componente de entrada** | **Leitura da entrada** | **Componente de saída** | **Leitura da saída** | **Descrição**
|----------|----------|----------|----------|----------|----------|----------|
|CT01|Inicialização|SW_LACRE e SW_REDE|Lacre fechado e rede disponível ao ligar|LED verde; Serial|Verde fixo, demais apagados; JSON `STATUS` com `dias_fora=0`, `seal="intact"`|Esperado: Ao ligar com o lacre íntegro e conexão, o dispositivo indica operação normal e publica o primeiro status (RF009).|
|CT02|Status periódico|Relógio simulado (1 s = 1 dia)|Dias 7 e 14 de ciclo|Serial|Um `STATUS_SEMANAL` no dia 7 e outro no dia 14, nenhum fora desses dias|Esperado: O status é enviado a cada 7 dias, como pede o TAPI (RF011, RF009; RN07).|
|CT03|Prazo e atraso|Relógio simulado (1 s = 1 dia)|`dias_fora` passa do prazo previsto (5) e fica abaixo do limiar|LED amarelo; Serial|Amarelo piscando a 1 Hz; `ALERTA_ATRASO` emitido uma única vez|Esperado: O equipamento passou da data prevista de retorno, o que é diferente de permanência prolongada (RF013, RF012; RN04).|
|CT04|Permanência|Relógio simulado (1 s = 1 dia)|`dias_fora` atinge o limiar (rodar com 10 e com 150)|LED amarelo; Serial|Amarelo fixo; `ALERTA_PERMANENCIA` emitido uma única vez em cada rodada|Esperado: Testa o limiar configurável com o valor de referência e um valor alternativo, como pede o MVP 4 do TAPI (RF014, RF012; RN03, RN04).|
|CT05|Lacre|SW_LACRE|Lacre aberto sem autorização|LED vermelho; Serial|Vermelho piscando; `VIOLACAO_LACRE` é registrado sem esperar GNSS/rede, fora da rotina semanal|Esperado: Abertura não autorizada gera registro local; medir entrega separadamente da detecção local, com limite a validar com o parceiro (RF006; RN05).|
|CT06|Retirada autorizada|BTN_AUTORIZAR e SW_LACRE|Botão pressionado; lacre aberto dentro da janela de 3 dias e depois fechado|LED verde; Serial|Verde piscando durante a retirada; `RETIRADA_AUTORIZADA` sem alerta; ao fechar, `LACRE_REAPLICADO` e verde fixo|Esperado: Fluxo de retirada autorizada para o reparo, com reaplicação do lacre (RF007; RN06).|
|CT07|Autorização expirada|BTN_AUTORIZAR e SW_LACRE|Botão pressionado; lacre aberto depois de mais de 3 dias|LED vermelho; Serial|Mesmo resultado do CT05: `VIOLACAO_LACRE`|Esperado: Autorização vencida não libera a abertura (RF006; RN05, RN06).|
|CT08|Sem conexão|SW_REDE e SW_LACRE|Rede indisponível; lacre aberto sem autorização|LEDs azul e vermelho; Serial|Azul e vermelho piscando; nada publicado; `VIOLACAO_LACRE` guardada na fila; Serial mostra `[FILA] 1 pendente`|Esperado: Sem conexão, o evento crítico deve ficar guardado para envio posterior dentro da capacidade disponível; saturação é tratada no CT10 (RF010, RF008; RN05, RN09).|
|CT09|Reconexão|SW_REDE|Rede volta a ficar disponível|LED azul; Serial|Eventos pendentes publicados na ordem, com o dia original de ocorrência; azul apaga|Esperado: Ao reconectar, registros confirmados pelo servidor são removidos sem perder o horário de ocorrência (RF010, RF008; RN09).|
|CT10|Fila cheia|SW_REDE, SW_LACRE e entradas que geram eventos|Rodada A: rede indisponível; mais de 8 eventos gerados, com uma violação entre eles. Rodada B: rede indisponível; 12 violações seguidas; depois religar a rede|Serial|A: `FILA_CHEIA`; descarta o evento não crítico mais antigo; a violação continua na fila. B: as 8 primeiras violações ficam na fila e as 4 seguintes entram no resumo (`[FILA] 8 pendentes + resumo de 4 violacao(oes)`); ao religar, saem as 8 na ordem e depois um `VIOLACAO_LACRE_RESUMO` com `quantidade=4`, `dia_primeira` e `dia_ultima`; o resumo é zerado|Esperado: Com a fila no limite, há descarte priorizando críticos; violações excedentes perdem payload individual e preservam apenas contagem e extremos temporais (RF010; RN09).|
|CT11|Ruído de botão|BTN_AUTORIZAR|Pressões rápidas (ruído de contato) e depois o botão segurado por 3 s|Serial|Um único `AUTORIZACAO_REGISTRADA` por pressão real (debounce de 50 ms, detecção por borda); segurar não repete o evento|Esperado: Leituras falsas do botão não geram autorizações em duplicidade (RF007).|
|CT12|Bateria|POT_BATERIA|Nível abaixo de 20%, depois acima de 25%|Serial|`BATERIA_BAIXA` uma única vez; só rearma depois de superar 25%, conforme RN10 (histerese)|Esperado: O alerta de bateria não fica oscilando perto do limite (RF019, RF027; RN10).|
|CT13|Falha do sensor de bateria|POT_BATERIA|Potenciômetro no mínimo (ADC = 0, representa divisor desconectado)|Serial, LCD e status MQTT|`SENSOR_BATERIA_FALHA`; `bateria_pct=null`; nenhum `BATERIA_BAIXA` falso|Esperado: leitura zero é tratada como falha do sensor, não como bateria vazia. No dispositivo físico, o diagnóstico elétrico fica para o CT30 (RF019, RF027; RN10).|
|CT14|Encerramento|BTN_CICLO, SW_LACRE e comando `NF`|NF de retorno lançada (`NF` no Serial); lacre fechado; botão segurado por 2 s|Serial|`CICLO_ENCERRADO` com `ciclos_encerrados` somando um; `dias_fora` zera; um toque curto depois abre o `CICLO_INICIADO` com o `ciclo_id` seguinte|Esperado: Encerrar o ciclo libera o dispositivo sem apagar o histórico (RF016, RF017; RN11).|
|CT15|Vínculo simultâneo|BTN_CICLO|Ciclo ativo; toque curto (tentativa de novo vínculo)|Serial|`VINCULO_RECUSADO`; o ciclo atual continua igual|Esperado: Impede vínculos simultâneos indevidos, como pede o TAPI (RF004; RN01).|
|CT16|Encerramento recusado|BTN_CICLO, SW_LACRE e comando `NF`|Rodada A: lacre aberto e NF lançada. Rodada B: lacre fechado e NF ausente; segurar o botão por 2 s em ambas|Serial|`ENCERRAMENTO_RECUSADO` com `motivo` `lacre_aberto` (A) ou `nf_retorno_ausente` (B); o ciclo continua ativo|Esperado: O ciclo só pode ser encerrado com o lacre fechado e a NF de retorno lançada (RF016; RN11).|
|CT35|Desligamento|SW_ENERGIA|Chave ON/OFF para a direita e depois de volta para a esquerda|LEDs; Serial|Ao desligar, `DISPOSITIVO_DESLIGADO` e todos os LEDs apagados; ao religar, novo `STATUS` e LEDs de volta ao estado do ciclo|Esperado: O desligamento fica registrado, porque pode indicar tentativa de burlar o rastreio. É um desligamento lógico: o ESP32 continua alimentado, para de ler entradas e de publicar, e o relógio do ciclo continua contando; o corte real de energia fica para o protótipo físico. Numerado como CT35 porque os CT24 a CT34 constam como planejados no planejamento de energia e GNSS.|

#### Resultados da execução da Sprint 1 — 22 e 23/10/2026

**Ambiente e configuração.** Wokwi for VS Code 4.0.1; circuito `src/firmware/prototipo_wokwi/diagram.json`; firmware `demo`; 1 s simulado = 1 dia; prazo de retorno 5 dias; autorização 3 dias; fila de 8 eventos; limiares de permanência 150 e 10 em ciclos distintos. Rede simulada independente do Wi-Fi. Operação e captura automatizadas por Codex, a pedido do grupo; entradas acionadas na interface real e comandos `NF`/`LIMIAR` enviados pela Serial local, sem ajustar variáveis internas para aprovar os testes.

| Rodada | Versão do firmware | SHA-256 do binário demo |
|---|---|---|
| CT01–CT16 e CT35, 22/10/2026 | `7317dd9`, sem alterações locais de firmware durante os ensaios | `E3A60385B943E5B5230535E85D1F9F7426F529F241CB59B9B8A5FCA669AB6F49` |
| Reteste CT14/CT16, 23/10/2026 | `7777594`, com estado do ciclo atualizado antes de publicar o encerramento | `103531CD7BE0D802035A2A6687D21DC33297BBB741177B91772ECCEC6AA6E601` |

**Critério e evidências.** Os resultados abaixo usam os critérios dos CTs, RFs e RNs desta seção. As aprovações se limitam ao comportamento funcional observado no simulador. As capturas mostram estados da execução; contagens, ordem e não repetição foram conferidas nos logs vinculados.

| CT | Situação | Resultado observado | Evidência e log |
|---|---|---|---|
| CT01 | APROVADO no simulador | `STATUS` com lacre íntegro e dias zero; somente verde aceso. Wi-Fi conectou depois do primeiro JSON; não comprova publicação MQTT. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01.png) · [Log A][serial-a] |
| CT02 | APROVADO no simulador | Um `STATUS_SEMANAL` no dia 7 e outro no dia 14, sem emissão intermediária. | [Dia 7](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02.png) · [Dia 14](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02Dia14.png) · [Log B][serial-b] |
| CT03 | APROVADO no alerta funcional | Um único `ALERTA_ATRASO`, no dia 6. Amarelo observado piscando; frequência exata de 1 Hz não medida. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03.png) · [Log B][serial-b] |
| CT04 | APROVADO no simulador | Um `ALERTA_PERMANENCIA` no dia 150 e outro no dia 10, em ciclos distintos. | [150 dias](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04.png) · [10 dias](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar10.png) · [Log 150][serial-150] · [Log ciclo 2][serial-ciclos] |
| CT05 | APROVADO na detecção local | Abertura sem autorização válida gerou violação crítica fora da rotina semanal; vermelho observado piscando. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05Evento.png) · [Log B][serial-b] |
| CT06 | APROVADO no simulador | Retirada autorizada 337 ms após autorização, sem violação nessa retirada; fechamento gerou `LACRE_REAPLICADO`. | [Retirada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06Retirada.png) · [Reaplicação](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06.png) · [Log B][serial-b] |
| CT07 | APROVADO no simulador | Abertura depois de vencer a janela gerou `VIOLACAO_LACRE`, sem `RETIRADA_AUTORIZADA`. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct07.png) · [Log A][serial-a] |
| CT08 | APROVADO no armazenamento simulado | Sem rede simulada, violação guardada; fila com um pendente e LEDs vermelho/azul acesos. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct08.png) · [Log B][serial-b] |
| CT09 | **BLOQUEADO** para aprovação integral | Dois eventos reenviados pela Serial, na ordem e com dias originais; fila zero. Falta confirmação do servidor exigida pelo CT. | [Antes](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09Antes.png) · [Depois](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09.png) · [Log B][serial-b] |
| CT10 | APROVADO na fila/reenvio simulado | A: violação preservada e não críticos mais antigos descartados. B: oito violações individuais e resumo de quatro, depois fila zero. | [Rodada A](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10AViolacaoPreservada.png) · [Resumo B](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10.png) · [Log da fila][serial-fila] |
| CT11 | APROVADO nos estímulos aplicados | Três pressões curtas geraram três autorizações; uma pressão mantida gerou somente uma. Fronteira exata de 50 ms não medida. | [Evento](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11.png) · [Pressão mantida](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11PressaoMantida.png) · [Log A][serial-a] |
| CT12 | APROVADO no simulador | Sequência 17% → 22% → 17% → 31% → 17% gerou somente dois alertas, confirmando rearme acima de 25%. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12.png) · [Log A][serial-a] |
| CT13 | APROVADO no diagnóstico simulado | Partindo de 78%, entrada zero gerou uma falha do sensor e nenhum `BATERIA_BAIXA`. | [Print isolado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct13Isolado.png) · [Log C][serial-c] |
| CT14 | **APROVADO no reteste de 23/10/2026** | Dois encerramentos com `ciclo_ativo=false`, `dias_fora=0` e contadores 1/2. Toque curto após o primeiro iniciou o ciclo 2 com dias zero; o lacre permaneceu fechado durante todo o primeiro ciclo. | [Encerramento corrigido](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14Corrigido.png) · [Reutilização](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoReutilizado.png) · [Segundo encerramento](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoSegundoCiclo.png) · [Log do reteste][serial-reteste] |
| CT15 | APROVADO no simulador | Novo vínculo recusado com `motivo=ciclo_ativo`; ciclo 1 permaneceu ativo. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct15.png) · [Log B][serial-b] |
| CT16 | APROVADO nas duas recusas | Recusou lacre aberto com NF e lacre fechado sem NF, mantendo o ciclo ativo; ambas as condições foram confirmadas novamente na versão corrigida. | [Lacre aberto](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoLacreAberto.png) · [NF ausente](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoNfAusente.png) · [Log do reteste][serial-reteste] |
| CT35 | APROVADO no desligamento lógico observado | Desligamento registrado, LEDs apagados e 26,535 s simulados sem novas mensagens; novo `STATUS` e LEDs restaurados ao religar. | [Desligado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35Desligado.png) · [Religado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35.png) · [Log A][serial-a] |

**Correção e validação do CT14.** A falha original era publicar `CICLO_ENCERRADO` antes de desativar o ciclo e zerar os dias. A ordem foi corrigida, sem alterar o critério esperado. No reteste de 23/10/2026, os encerramentos em `uptime_ms=91417` e `215814` trouxeram ciclo inativo, dias zero e contadores 1 e 2; a reutilização em `118236` iniciou o ciclo 2 com dias zero. As recusas do CT16 por NF ausente (`132328`) e lacre aberto com NF (`176792`) mantiveram o ciclo ativo. Os ambientes `demo`/`weekly` compilaram e `src/scripts/verify.ps1` passou. Capturas e logs anteriores foram preservados como histórico.

**Limitações e pendências.** CT09 depende de transporte e confirmação do servidor: a saída na Serial e o esvaziamento da fila não comprovam entrega. Não foram validados precisão de 1 Hz/debounce, retenção após corte de energia, autonomia, diagnóstico elétrico da bateria ou contagem de dias por NF real. CT04 tem logs por intervalo: a rodada de 150 dias foi gravada aproximadamente do dia 84 até depois do limiar; o log do ciclo 2 cobre o limiar 10. No primeiro `STATUS` após religar no CT35, os dias ainda eram os anteriores ao desligamento; os registros seguintes atualizaram a contagem para incluir o intervalo desligado.

Os limites exatos de bateria em 20% e 25% e os demais novos cenários de falha combinada continuam pendentes, ainda sem numeração; CT24–CT34 permanecem planejados, e CT36–CT45 cobrem a interface, o vínculo e o GNSS do V2. Abrir e fechar o lacre enquanto o dispositivo está desligado não foi ensaiado nesta rodada e continua como discussão de regra com o grupo.

Os logs ficam em `assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/`, acessíveis pelos links de cada CT. O Log A contém dois boots; as contagens usam o segundo, a partir do segundo `ets Jul 29 2019`. O log do reteste de 23/10 começa na confirmação de NF do ciclo 1 e segue até depois do segundo encerramento. Os blocos a seguir exibem as capturas sem reproduzir a Serial inteira no documento; o CT01 já aparece na Figura 1.

[serial-a]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT01-CT07-CT11-CT12-CT35-execucao.serial.txt
[serial-b]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT02-CT03-CT05-CT06-CT08-CT09-CT15-execucao.serial.txt
[serial-c]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT13-isolado.serial.txt
[serial-150]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT04-limiar150.serial.txt
[serial-ciclos]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT04-CT14-CT16-execucao.serial.txt
[serial-fila]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT10-execucao.serial.txt
[serial-reteste]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT14-2026-10-23.serial.txt

<details>
<summary>CT02 — Status periódico</summary>

![CT02: Status semanal do dia 7; o dia 14 está na captura complementar.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02.png)

*Figura 3.4.1-CT02 — Status semanal do dia 7; o dia 14 está na captura complementar. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Dia 14](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct02Dia14.png).

</details>

<details>
<summary>CT03 — Prazo e atraso</summary>

![CT03: Alerta de atraso no dia 6, antes do status semanal.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03.png)

*Figura 3.4.1-CT03 — Alerta de atraso no dia 6, antes do status semanal. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

</details>

<details>
<summary>CT04 — Permanência em 150 e 10 dias</summary>

![CT04: Alerta de permanência com limiar de 150 dias.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04.png)

*Figura 3.4.1-CT04 — Alerta de permanência com limiar de 150 dias. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Limiar 10](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar10.png) · [Confirmação de configuração](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT04-configuracao.serial.txt).

</details>

<details>
<summary>CT05 — Violação do lacre</summary>

![CT05: Violação crítica registrada e LED vermelho aceso.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05Evento.png)

*Figura 3.4.1-CT05 — Violação crítica registrada e LED vermelho aceso. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Estado posterior, em outra fase do piscar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05.png).

</details>

<details>
<summary>CT06 — Retirada autorizada e reaplicação</summary>

![CT06: Retirada autorizada dentro da janela de três dias simulados.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06Retirada.png)

*Figura 3.4.1-CT06 — Retirada autorizada dentro da janela de três dias simulados. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Reaplicação do lacre](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06.png).

</details>

<details>
<summary>CT07 — Autorização expirada</summary>

![CT07: Violação após a autorização vencer.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct07.png)

*Figura 3.4.1-CT07 — Violação após a autorização vencer. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

</details>

<details>
<summary>CT08 — Evento sem conexão</summary>

![CT08: Violação guardada com um evento pendente e LEDs azul/vermelho acesos.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct08.png)

*Figura 3.4.1-CT08 — Violação guardada com um evento pendente e LEDs azul/vermelho acesos. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

</details>

<details>
<summary>CT09 — Reconexão — BLOQUEADO para confirmação do servidor</summary>

![CT09: Reenvio local ordenado e fila zero; não comprova confirmação do servidor.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09.png)

*Figura 3.4.1-CT09 — Reenvio local ordenado e fila zero; não comprova confirmação do servidor. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Dois eventos pendentes antes de reconectar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09Antes.png).

</details>

<details>
<summary>CT10 — Fila cheia — rodadas A e B</summary>

Pré-condição das duas rodadas: ciclo inativo, fila inicialmente vazia, lacre fechado e rede indisponível, evitando status periódicos na contagem. Na rodada A, uma violação e dez alterações `LIMIAR 201` a `210` provocaram três descartes dos não críticos mais antigos; a violação e os eventos 204–210 foram reenviados. Na B, doze aberturas sem autorização, separadas por onze fechamentos estáveis, produziram oito violações individuais e resumo de quatro; ambos foram esvaziados ao reconectar. Houve uma interrupção do capturador entre o armazenamento inicial da violação A e os dez comandos; os intervalos ausentes não foram reconstruídos.

![CT10: Resumo de quatro violações enviado após oito individuais, com fila esvaziada.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10.png)

*Figura 3.4.1-CT10 — Resumo de quatro violações enviado após oito individuais, com fila esvaziada. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [A: fila cheia](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10ACheia.png) · [A: violação preservada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10AViolacaoPreservada.png) · [A: fila zero](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10AFilaVazia.png) · [B: início do resumo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10BResumoIniciado.png) · [B: oito mais quatro pendentes](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct10BCheiaResumo4.png).

</details>

<details>
<summary>CT11 — Ruído e pressão mantida do botão</summary>

Foram aplicadas três pressões curtas e uma mantida, com o bounce padrão do Wokwi. A pressão mantida apareceu nos heartbeats de 62 a 88 s sem repetir a autorização. A fronteira de 50 ms não foi medida.

![CT11: Uma autorização registrada na pressão mantida, sem repetição nos heartbeats seguintes.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11.png)

*Figura 3.4.1-CT11 — Uma autorização registrada na pressão mantida, sem repetição nos heartbeats seguintes. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Botão mantido pressionado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11PressaoMantida.png).

</details>

<details>
<summary>CT12 — Bateria baixa e histerese</summary>

![CT12: Segundo alerta somente após recuperação acima de 25% e nova queda.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12.png)

*Figura 3.4.1-CT12 — Segundo alerta somente após recuperação acima de 25% e nova queda. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Primeiro alerta](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12PrimeiroAlerta.png) · [22%](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12RecuperacaoInsuficiente.png) · [Nova queda sem repetição](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12SemRepeticao.png) · [Recuperação em 31%](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct12Recuperacao.png).

</details>

<details>
<summary>CT13 — Falha do sensor de bateria</summary>

![CT13: Entrada zero depois de bateria saudável gera falha do sensor, sem alerta falso de bateria baixa.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct13Isolado.png)

*Figura 3.4.1-CT13 — Entrada zero depois de bateria saudável gera falha do sensor, sem alerta falso de bateria baixa. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Rodada adicional](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct13.png).

</details>

<details>
<summary>CT14 — Encerramento e reutilização — APROVADO</summary>

![CT14: Encerramento corrigido com ciclo inativo, dias zero e contador incrementado.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14Corrigido.png)

*Figura 3.4.1-CT14 — Encerramento corrigido: `ciclo_ativo=false`, `dias_fora=0` e contador 1. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Ciclo 2 iniciado com dias zero](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoReutilizado.png) · [Segundo encerramento com contador 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14CorrigidoSegundoCiclo.png). A [captura anterior à correção](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14.png) foi preservada como histórico e não representa o resultado do reteste.

</details>

<details>
<summary>CT15 — Recusa de vínculo simultâneo</summary>

![CT15: Vínculo recusado enquanto o ciclo atual está ativo.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct15.png)

*Figura 3.4.1-CT15 — Vínculo recusado enquanto o ciclo atual está ativo. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

</details>

<details>
<summary>CT16 — Encerramento recusado — rodadas A e B</summary>

![CT16: Recusa com lacre aberto e NF lançada na versão corrigida.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoLacreAberto.png)

*Figura 3.4.1-CT16 — Recusa por lacre aberto, mesmo com NF de retorno lançada, na versão corrigida. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Captura complementar: [Recusa por NF ausente com lacre fechado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct16CorrigidoNfAusente.png).

</details>

<details>
<summary>CT35 — Desligamento lógico e religamento</summary>

![CT35: Desligamento registrado e quatro LEDs apagados.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35Desligado.png)

*Figura 3.4.1-CT35 — Desligamento registrado e quatro LEDs apagados. Fonte: captura real do simulador Wokwi for VS Code, 22/10/2026.*

Capturas complementares: [Novo STATUS e LEDs restaurados ao religar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35.png).

</details>

#### CT17–CT23 — ensaios complementares: execução de 23/10/2026

**Situação:** CT17, CT19, CT20, CT21 e CT23 **APROVADOS no simulador**; CT18 e CT22 **REPROVADOS**, mantendo os critérios esperados da tabela. Execução por automação local no Wokwi for VS Code 4.0.1, em 23/10/2026. O resultado caracteriza comportamento funcional simulado.

**Configuração e reprodução:** base `7777594`, ESP32 DevKit v1, ambiente `demo`, dia de 1 s, coleta de 30 s, espera GNSS de 10 s, validade de fix de 3 s e debounce do lacre de 60 ms. CT17/CT23 e a contraprova do CT18 usam o binário original (SHA-256 `103531CD7BE0D802035A2A6687D21DC33297BBB741177B91772ECCEC6AA6E601`). CT18–CT22 também usam a [instrumentação isolada de ensaio](../src/firmware/tests/wokwi-complementares/README.md), que inclui a lógica de produção sem mudanças e acrescenta leitura NVS, reinício e diagnóstico pelo GPIO32; SHA-256 do binário instrumentado: `2AC42AA1EB4208ECC696E74FBE4D0A3EF2DCFBA6964FEC661D918F2344A0F8AA`. O gerador fornece pulsos digitais e NMEA nos mesmos GPIOs do circuito principal; constantes e esperados não foram ajustados. Os diagramas são gerados separadamente pelo roteiro, preservando o circuito de produção.

Os logs completos ficam em arquivos externos, vinculados nos resultados. A NVS começa vazia em cada rodada nova; o CT22 reinicia a CPU na mesma instância para manter a flash. As sondas leem `q0..q15`, `p0..p7`, `pmeta`, `ctx` e `previous` diretamente com `Preferences`. Mensagens `[ensaio]` identificam a instrumentação e não são eventos de negócio.

| CT | Pré-condição e procedimento | Resultado esperado / medição | Limitação ou preparação |
|---|---|---|---|
| CT17 | Acionar lacre, autorização, ciclo, chave de rede e chave ON/OFF individualmente; repetir com rede simulada indisponível e lacre aberto. | Heartbeat mostra a leitura bruta dos dois botões, `dias_fora`, `fila` e separa `wifi` de `rede_sim`. Os LEDs seguem o estado de negócio: verde fixo com lacre íntegro e piscando na retirada autorizada, vermelho piscando na violação, amarelo no atraso/permanência e azul piscando com a rede simulada indisponível. Os botões geram os eventos de autorização e de ciclo dos CT06–CT16. | Diagnóstico de bancada. Não interpretar LED como confirmação de servidor. |
| CT18 | Com captura temporal controlada, aplicar pulsos de 20 e 40 ms no lacre, depois 10 aberturas/fechamentos estáveis de 200 ms; repetir durante espera por fix e com rede indisponível. | Zero eventos nos pulsos curtos observados; um `seal_changed` por transição estável, sem repetição enquanto o nível é mantido, com `authorized_removal=true` só na retirada autorizada; abertura sem autorização gera também `VIOLACAO_LACRE` (CT05). Registrar `L_det = t_registro_local − t_estabilizacao_contato`, perdas e duplicações; ampliar para 30 estímulos por condição ao medir p95. | Exige injeção temporizada; cliques manuais não comprovam milissegundos. Debounce atual de 60 ms; limite máximo de latência pendente. |
| CT19 | Rodada A: iniciar sem fix. Rodada B: obter posição válida, invalidar o fix e aguardar próxima coleta. Rodada C: interromper NMEA por mais de 3 s antes de solicitar nova coleta. | Sem fix recente, emitir `location_unavailable` após a espera configurada de 10 s, mais latência de processamento medida. Latitude/longitude atuais e `moved` são `null`; histórico é preservado quando disponível. O lacre continua respondendo durante a espera. | Rodada C exige controle da emissão UART no ensaio. Não aceitar só a passagem do tempo com NMEA válido chegando. A referência de comparação é a coleta válida anterior, distinta do último fix observado. |
| CT20 | Com memória de teste sem referência e fix contínuo, coletar primeiro ponto; depois pontos sintéticos separados por aproximadamente 50 m e 150 m da respectiva coleta anterior. Observar ao menos três coletas em `demo`. | Primeiro ponto: `baseline_created=true`, distância e `moved` nulos. Nas seguintes, `moved=false` para 50 m e `true` para 150 m. Com fix disponível, intervalo de 30 s mais latência de processamento; registrar desvio. | Comparar coletas válidas consecutivas. Testar fronteira de 100 m em teste matemático separado, considerando arredondamento; não alegar sete dias medidos com demo de 30 s. |
| CT21 | Iniciar fila vazia em memória de teste; gerar 17 registros, contando também coletas automáticas. Inspecionar chaves `q0` a `q15`; alternar a chave de rede. | Os primeiros 16 ocupam a fila; o 17º aparece na Serial com aviso de limite e não substitui os anteriores. A chave de rede não esvazia a fila. Medir quantos registros ficaram somente na Serial. | Caracteriza a limitação atual; confirmação de entrega, prioridade e reenvio continuam pendentes. Inspeção de NVS exige ferramenta/instrumentação de teste; capacidade final e prioridade ainda pendentes. |
| CT22 | Salvar posição A e registros conhecidos, com ciclo ativo há alguns dias e eventos na fila sem rede; reiniciar preservando flash/NVS. Sem novo fix, observar saída; depois coletar B. | Referência A, registro de diagnóstico, fila de eventos, `ciclo_id`, `dias_fora` e estado do lacre permanecem; `STATUS` com `contexto_restaurado=true`. Histórico após reinício sem idade conhecida apresenta `last_valid_age_ms=null`; novo ponto B compara com A. `uptime_ms` reinicia e não deve ser tratado como horário absoluto. | Confirmar preservação de flash no ambiente usado; se indisponível no simulador, executar em hardware. Sem acesso à NVS, não aprovar retenção da fila apenas pelo JSON da posição. |
| CT23 | Mover potenciômetro ao mínimo, meio e máximo; observar heartbeat/JSON. | Percentual sintético permanece entre 0 e 100 e acompanha as entradas válidas; o mínimo absoluto (ADC = 0) gera `SENSOR_BATERIA_FALHA`, conforme a RN10 e o CT13. Não emitir conclusão de autonomia ou tensão física com esses dados. | ADC e percentual simulados não são medição de estado de carga de uma bateria real. |

**Resultados medidos e evidências**

| CT | Situação | Resultado observado | Evidência / log completo |
|---|---|---|---|
| CT17 | APROVADO | Leituras brutas dos dois botões, autorização/retirada, recusa de encerramento, rede indisponível com Wi-Fi conectado, fila e desligamento/religamento observados. LEDs acompanharam os estados; frequência exata não medida. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT17-CT23.serial.txt) |
| CT18 | **REPROVADO** | Pulsos de 20/40 ms ignorados. Binário original: 20/20 transições com rede e 16/20 sem rede (4 perdas); sem duplicação observada. Rodada instrumentada: 20/20 e 14/20, respectivamente. | [Original](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct18Original.png) · [Serial original](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT18-original.serial.txt) · [Serial instrumentada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT18.serial.txt) |
| CT19 | APROVADO | Três saídas sem fix em 11.630/81.630/151.630 ms, com latitude/longitude/`moved` nulos; histórico preservado nas duas últimas. NMEA interrompido de 120 a 160 s, contador parado em 7.788 caracteres. Seis transições do lacre detectadas durante as três esperas. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct19.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT19.serial.txt) |
| CT20 | APROVADO | Primeiro ponto criou referência. Depois, 50,04 m → `moved=false` e 150,11 m → `true`; coletas em 2.068/32.067/62.067 ms, intervalos de 29.999/30.000 ms (desvios −1/0 ms de 30 s). | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct20.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT20.serial.txt) |
| CT21 | APROVADO | NVS inicialmente vazia; 17 registros gerados (1 coleta + 16 transições). `q0..q15` iguais aos primeiros 16 JSON, preservados nas sondas de 21/28 s após alternar a rede; 1 registro somente na Serial e 1 aviso de limite. | [Print NVS](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct21.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT21.serial.txt) |
| CT22 | **REPROVADO (parcial: uptime)** | `q0..q2` e `p0..p3` conhecidos antes do reset reapareceram sem alterações; referência A, lacre aberto e ciclo 1 retidos, `STATUS` restaurado com 42 dias. Sem fix: idade histórica nula; B comparou com A (150,11 m). Porém `uptime_ms` continuou crescente após o reinício (novo `STATUS` em 46.419 ms), contrariando o esperado. | [Sem fix após reset](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22.png) · [B](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22PontoB.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT22.serial.txt) |
| CT23 | APROVADO nos percentuais; diagnóstico histórico substituído | Entrada mínima/meio/máxima resultou em 0/50/100%. O evento de falha em zero pertence ao firmware antigo e não é critério atual. | [Print](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23.png) · [Serial](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/CT17-CT23.serial.txt) |

**Medições e pendências:** no CT18 instrumentado, a latência entre a borda e o primeiro byte do JSON foi de 60,523 a 64,926 ms com rede disponível (20 transições). A associação temporal da sonda ficou inválida em parte da rodada sem rede; os valores dessa condição foram descartados, sem editar o log bruto. A contagem foi conferida também no binário original. Não se calculou p95: faltam 30 estímulos por condição e um limite de latência acordado. A retirada autorizada positiva está na execução do CT17; as aberturas do CT18 ocorreram sem autorização.

No CT22, o log registra `SW_CPU_RESET` seguido de `TG1WDT_SYS_RESET`; a retenção NVS foi verificada, mas o relógio de uptime não reiniciou no Wokwi. A causa e o comportamento em hardware permanecem pendentes; não foi alterado o esperado para aprovar o caso. As falhas dos CT18/CT22 exigem investigação e reteste. Corte físico de energia, entrega ao servidor e validação elétrica continuam fora do que estas capturas comprovam.

<details>
<summary>CT17 — Diagnóstico das entradas e estados</summary>

![CT17: Rede simulada indisponível, Wi-Fi conectado e lacre violado.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17.png)

*Figura 3.4.1-CT17 — Rede simulada indisponível, Wi-Fi conectado e lacre violado. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Autorização](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17Autorizacao.png) · [Retirada autorizada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17RetiradaAutorizada.png) · [Botão de ciclo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17Ciclo.png) · [Autorização sem rede](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17AutorizacaoSemRede.png) · [Desligado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17Desligado.png) · [Religado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17Religado.png).

</details>

<details>
<summary>CT18 — Transições cronometradas — REPROVADO</summary>

![CT18: Contraprova com o binário original e rede indisponível.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct18Original.png)

*Figura 3.4.1-CT18 — Contraprova com o binário original e rede indisponível. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Rodada instrumentada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct18.png).

</details>

<details>
<summary>CT19 — Ausência de fix e interrupção NMEA</summary>

![CT19: Coleta sem NMEA com coordenadas atuais nulas e histórico preservado.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct19.png)

*Figura 3.4.1-CT19 — Coleta sem NMEA com coordenadas atuais nulas e histórico preservado. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Fix inválido com NMEA ativo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct19FixInvalido.png).

</details>

<details>
<summary>CT20 — Comparação entre coletas válidas</summary>

![CT20: Deslocamento consecutivo de 150,11 m com moved=true.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct20.png)

*Figura 3.4.1-CT20 — Deslocamento consecutivo de 150,11 m com moved=true. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Deslocamento de 50,04 m com moved=false](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct2050m.png).

</details>

<details>
<summary>CT21 — Limite de diagnóstico na NVS</summary>

![CT21: q15 preservada na inspeção posterior à alternância da rede.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct21.png)

*Figura 3.4.1-CT21 — q15 preservada na inspeção posterior à alternância da rede. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

</details>

<details>
<summary>CT22 — Retenção no reinício — REPROVADO no ambiente</summary>

![CT22: Histórico restaurado sem fix novo e com idade desconhecida nula.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22.png)

*Figura 3.4.1-CT22 — Histórico restaurado sem fix novo e com idade desconhecida nula. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Ponto B comparado com A após reinício](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct22PontoB.png).

</details>

<details>
<summary>CT23 — Faixa da entrada de bateria simulada</summary>

![CT23: Potenciômetro no máximo com leitura sintética de 100%.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23.png)

*Figura 3.4.1-CT23 — Potenciômetro no máximo com leitura sintética de 100%. Fonte: captura real do simulador Wokwi for VS Code, 23/10/2026.*

Capturas complementares: [Mínimo e falha do sensor](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23Minimo.png) · [Meio em 50%](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct23Meio.png).

</details>

#### <a name="rodada-v2"></a>Rodada do protótipo V2 — 02 e 03/11/2026

O V2 trocou a interface local (LEDs por LCD, botões de navegação e buzzer) e passou a exigir 3 s pressionados nos botões de autorização e de ciclo. Em 30/10/2026 ganhou ainda:

- o LED vermelho de violação no GPIO13;
- os eventos de falha do GNSS;
- o boot sem ciclo: o dispositivo liga sem ciclo ativo, e o ciclo 1 só começa quando CICLO é segurado por 3 s.

Os eventos JSON e as regras de negócio dos CT01–CT35 são os do V1, já cobertos por `src/firmware/tests/model_tests.c` e por `src/firmware/tests/screen_controller_tests.cpp`. Por isso, os CTs foram repetidos com os mesmos RF/RN e o mesmo critério de negócio, e apenas os componentes de entrada e saída foram adaptados. Esta rodada substitui a de 30/10/2026, feita antes do boot sem ciclo. As aprovações do V1 ficam preservadas acima.

| CT | Procedimento ou saída no V2 | O que permanece do critério |
|---|---|---|
| CT01 | LCD aceso na tela "NF da remessa" no lugar do verde fixo; o primeiro `STATUS` sai com `ciclo_ativo=false` | `STATUS` com `dias_fora=0` e lacre íntegro |
| CT02–CT04, CT08, CT09, CT14–CT17 | Antes dos passos, CICLO segurado por 3 s faz o vínculo e abre o ciclo 1 | Os mesmos eventos, contados a partir do vínculo |
| CT03 | Tela de prazo com "ATRASO: N dias" no lugar do amarelo piscando | Um único `ALERTA_ATRASO` |
| CT04 | Sem indicação no LCD; o alerta aparece só na Serial | Um único `ALERTA_PERMANENCIA` no limiar |
| CT05, CT07 | Mensagem "VIOLACAO registrada", buzzer intermitente por até 30 s e LED vermelho no GPIO13 pulsando, no lugar do vermelho fixo | `VIOLACAO_LACRE` crítico, fora da rotina |
| CT06 | Autorização exige segurar o botão por 3 s; mensagem "Retirada autorizada" no lugar do verde piscando | `RETIRADA_AUTORIZADA` sem violação e `LACRE_REAPLICADO` |
| CT08, CT09 | Mensagens "Sem sinal / na fila: N" e "Sinal ok / enviados: N" no lugar do azul | Violação guardada e reenvio na ordem, com o dia original |
| CT11 | Toques curtos não registram nada; segurar 3 s registra uma autorização | Ruído e pressão mantida não duplicam a autorização |
| CT14, CT16 | Encerrar e iniciar o ciclo exigem segurar 3 s, no lugar de 2 s e do toque curto | Encerramento só com lacre fechado e NF de retorno |
| CT15 | **Rodada histórica V2:** o mesmo gesto inicia ou encerra; com ciclo ativo ele cai no encerramento. **Pós-#113:** comando `VINCULAR` é a tentativa explícita de novo vínculo. | Histórico: nenhum segundo ciclo; CT15-HOST posterior comprova `VINCULO_RECUSADO`; reteste Wokwi pendente. |
| CT17 | Navegação circular pelas cinco telas e leitura bruta de AVANÇAR/VOLTAR no heartbeat | Diagnóstico das entradas |
| CT35 | LCD e luz de fundo apagados e buzzer mudo no lugar dos LEDs apagados | `DISPOSITIVO_DESLIGADO`, silêncio e novo `STATUS` |

CT10, CT12, CT13, CT18 e CT23 não mudaram, porque suas saídas já eram só a Serial.

**Ambiente e reprodução.**

- **Circuito:** `src/firmware/prototipo_wokwi/diagram.json` (V2, ESP32 DevKit v1, com o LED de violação e a protoboard dupla).
- **Firmware:** `demo`, com 1 s simulado = 1 dia, prazo de 5 dias, autorização de 3 dias e fila de 8 eventos. SHA-256 do binário: `89A0F6497BB470F9364382A56DC003AD33C067F4F696977B0B29B3CA1CD1A312`. Todas as execuções usaram o mesmo binário, sem ajuste de constantes. O critério de negócio dos CTs não mudou; a conferência do CT09 passou a comparar `dias_fora` e uptime, e a do CT17 aceita os botões lidos um de cada vez.
- **Ferramentas:** duas, porque o plano gratuito do Wokwi CLI esgotou a cota mensal de minutos de CI no meio da rodada.
  - **Wokwi CLI 0.29.0, em 02/11/2026:** CT01–CT10 e CT18, exceto o CT04 com limiar 150. Os cenários de [`src/firmware/tests/wokwi-ci/`](../src/firmware/tests/wokwi-ci/run_cts.py) acionaram os controles do circuito e os comandos `NF` e `LIMIAR`.
  - **Wokwi for VS Code 4.1.0, em 03/11/2026:** os demais CTs e o CT04 com limiar 150, que passa do limite de 5 min de conexão do CLI. Os mesmos passos foram feitos à mão, com a Serial gravada pela porta RFC2217 local. Os comandos `REMESSA` e `NF` foram enviados pelo script de captura.
- **Estímulos por chip:** em dois cenários, a mão não reproduziu os estímulos, e um chip de estímulo da [rodada manual](../src/firmware/tests/wokwi-vscode/README.md) substituiu o controle do circuito:
  - **CT12/CT13/CT23:** o potenciômetro, no GPIO34;
  - **CT45:** o GPS e a chave de rede, no GPIO18.
- **Conferência e capturas:** o `run_cts.py` conferiu os logs com as mesmas funções (`--checar`), verificando contagens, ordem e não repetição. O CT18 não tem função no script, e seu resultado vem da leitura do log. O silêncio do CT35 não pôde ser conferido, porque a captura estava fechada nesse intervalo. As capturas mostram só o conteúdo do LCD: lido do simulador no CLI, ou recortado da tela do VS Code.

| CT | Situação | Resultado observado | Evidência e log |
|---|---|---|---|
| CT01 | APROVADO no simulador | `STATUS` com `dias_fora=0`, lacre íntegro, `ciclo_ativo=false` e contexto não restaurado; LCD em "NF da remessa / nao informada". | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01V2.png) · [Log][v2-ciclo] |
| CT02 | APROVADO no simulador | Depois do vínculo do ciclo 1, `STATUS_SEMANAL` somente nos dias 7 e 14 do ciclo. | [Log][v2-ciclo] |
| CT03 | APROVADO no simulador | Um único `ALERTA_ATRASO`, no dia 6; LCD "Prazo: dia 7/5 / ATRASO: 2 dias". | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03V2.png) · [Log][v2-ciclo] |
| CT04 | APROVADO com limiar 10 e com 150 | Um único `ALERTA_PERMANENCIA` em cada rodada, no dia 10 e no dia 150. Com 150, o vínculo saiu aos 11,6 s, e a captura do LCD foi feita no dia 162. | [LCD 10](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar10V2.png) · [LCD 150](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar150V2.png) · [Log 10][v2-limiar10] · [Log 150][v2-limiar150] |
| CT05 | APROVADO na detecção local | `VIOLACAO_LACRE` com `critico=true` e `LACRE_FECHADO` ao fechar; LCD "VIOLACAO registrada". | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05V2.png) · [Log][v2-lacre] |
| CT06 | APROVADO no simulador | Autorização após 3 s pressionado, `RETIRADA_AUTORIZADA` sem violação e `LACRE_REAPLICADO`; LCD "Retirada autorizada". | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06V2.png) · [Log][v2-lacre] |
| CT07 | APROVADO no simulador | Abertura 4,6 s após a autorização gerou `VIOLACAO_LACRE`, sem `RETIRADA_AUTORIZADA`. | [Log][v2-lacre] |
| CT08 | APROVADO no armazenamento simulado; tela "Sem sinal" **NÃO EXECUTADA** | Sem rede, a violação foi guardada (`[FILA] 1 pendente`) e nenhum JSON foi publicado antes da reconexão. A captura foi feita depois da violação e mostrou "VIOLACAO registrada", a mesma tela do CT05, então a tela "Sem sinal" ficou sem evidência. | [Log][v2-fila] |
| CT09 | **BLOQUEADO** para aprovação integral | Dois eventos reenviados na ordem, com o `dias_fora` e o uptime da ocorrência, anteriores aos da reconexão; fila zero e LCD "Sinal ok / enviados: 2". Continua faltando a confirmação do servidor. | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09V2.png) · [Log][v2-fila] |
| CT10 | APROVADO na fila/reenvio simulado | A: três descartes de não críticos, violação preservada e `LIMIAR` 204–210 reenviados. B: oito violações individuais e `VIOLACAO_LACRE_RESUMO` com `quantidade=4`. | [Log A][v2-fila-a] · [Log B][v2-fila-b] |
| CT11 | APROVADO nos estímulos aplicados | Três toques curtos soltos antes de 3 s, sem registro, e uma única autorização ao segurar o botão; LCD com a contagem "segure mais 2 s". Feito à mão, sem os pulsos de 20 ms do cenário automático. | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11V2Contagem.png) · [Log][v2-botao] |
| CT12 | APROVADO no simulador | Com o chip de estímulo, a sequência 17% → 22% → 17% → 31% → 17% gerou dois `BATERIA_BAIXA`, nenhum em 22% e o segundo só depois do rearme acima de 25%. | [Log][v2-bateria] |
| CT13 | APROVADO no diagnóstico simulado | Na mesma sequência, entrada zero gerou um `SENSOR_BATERIA_FALHA` e nenhum `BATERIA_BAIXA`. | [Log][v2-bateria] |
| CT14 | APROVADO no simulador | `CICLO_ENCERRADO` com `ciclo_ativo=false`, `dias_fora=0` e contador 1; novo gesto abriu o ciclo 2 com dias zero. | [LCD](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14V2.png) · [Log][v2-ciclo-fim] |
| CT15 | PARCIAL — recusa de vínculo não exercitada | Com o ciclo 2 ativo, o gesto gerou `ENCERRAMENTO_RECUSADO` (`nf_retorno_ausente`) e nenhum segundo ciclo; `VINCULO_RECUSADO` não ocorreu. | [Log][v2-ciclo-fim] |
| CT16 | APROVADO nas duas recusas | `nf_retorno_ausente` com lacre fechado e `lacre_aberto` com NF lançada; ciclo mantido ativo. | [Log][v2-ciclo-fim] |
| CT17 | APROVADO no simulador | Cinco toques em AVANÇAR voltaram à tela 1 e um em VOLTAR levou à tela 5; o heartbeat mostrou `avancar=1` e `voltar=1` com cada botão pressionado. | [Prazo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela2.png) · [Posição](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela3.png) · [Bateria](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela4.png) · [Lacre](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct17V2Tela5.png) · [Log][v2-interface] |
| CT18 | **REPROVADO** | Repetido com [`src/firmware/tests/wokwi-complementares/CT18-original`](../src/firmware/tests/wokwi-complementares/README.md), que aplica os estímulos ao binário da rodada, sem a sonda de instrumentação; por isso, não há latência medida. Com rede, as 20 transições estáveis viraram 20 `seal_changed`. Sem rede, as 20 também foram detectadas, mas os pulsos de 20 ms e 40 ms aos 43 s foram lidos como uma abertura: dois `seal_changed` espúrios (43011 e 43256 ms) e um `VIOLACAO_LACRE` falso. | [Log][v2-ct18] |
| CT23 | APROVADO no simulador | Entrada mínima, média e máxima resultaram em 0%, 50% e 100%, sempre dentro de 0 a 100%. | [Log][v2-bateria] |
| CT35 | APROVADO no desligamento e no religamento; **PENDENTE** no silêncio | `DISPOSITIVO_DESLIGADO` e LCD apagado; ao religar, cerca de 31 s depois pelo uptime, novo `STATUS` e LCD de volta. A captura da Serial ficou fechada nesse intervalo, então o log não comprova a ausência de heartbeat e JSON. | [Desligado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Desligado.png) · [Religado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Religado.png) · [Log][v2-interface] |

[v2-ciclo]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct01-ct03.serial.txt
[v2-limiar10]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct04-limiar10.serial.txt
[v2-limiar150]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct04-limiar150.serial.txt
[v2-lacre]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct05-ct07.serial.txt
[v2-fila]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct08-ct09.serial.txt
[v2-fila-a]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct10a.serial.txt
[v2-fila-b]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct10b.serial.txt
[v2-botao]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct11.serial.txt
[v2-bateria]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23.serial.txt
[v2-bateria-reteste]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct12-ct13-ct23-reteste.serial.txt
[v2-ct18-reteste]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18-reteste.serial.txt
[v2-ciclo-fim]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct14-ct16.serial.txt
[v2-interface]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct17-ct35.serial.txt
[v2-ct18]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/v2-ct18.serial.txt

**Achados e limitações.** Os resultados caracterizam o comportamento funcional simulado do V2. Ficaram registrados:

- **CT18 reprovado nesta rodada.** Sem rede, um pulso curto foi lido como abertura falsa. Era defeito do firmware, não corrigido durante a rodada para não mudar o binário; a correção e o reteste estão no fim desta seção.
- **Dia da ocorrência e dias do ciclo.** Com o boot sem ciclo, `dias_fora` conta a partir do vínculo e `dia_ocorrencia` conta a partir do boot. Os dois só coincidem quando o vínculo é feito no boot. Por isso, o CT09 compara o `dias_fora` e o uptime do evento com os da reconexão.
- **Dias contam com o aparelho desligado.** No CT35, o `dias_fora` passou de 122 para 154 durante os 31 s desligado. Ao religar, o firmware emitiu de uma vez os `STATUS_SEMANAL` atrasados e o `ALERTA_PERMANENCIA` do dia 150. A carcaça continua fora da fábrica, então a contagem é coerente, mas o alerta só aparece no religamento.
- **RN01 sem teste de recusa na rodada V2 original.** À época, o botão iniciava ou encerrava o ciclo e `VINCULO_RECUSADO` era inalcançável. A issue #113 acrescentou o comando local `VINCULAR`, com **CT15-HOST aprovado** em `demo` e `weekly`, mas **sem novo resultado Wokwi ou físico**. CT-F03 ainda exige tentativa concorrente entre dispositivos na plataforma.
- **Permanência sem indicação local.** No V1, o amarelo fixo indicava a permanência. No V2, o LCD mostra só o atraso, como nas capturas do CT04, e o `ALERTA_PERMANENCIA` aparece apenas na Serial.
- **Buzzer e LED de violação não medidos.** O som, a duração de 30 s e o pulso do LED no GPIO13 não foram verificados automaticamente. Na primeira violação de cada execução, o log registra uma vez `ledc_get_duty: LEDC is not initialized`, emitido pela biblioteca do ESP32 no primeiro `tone()`. As violações seguintes não repetem o aviso, e nenhum evento foi afetado.
- **Estímulos por chip.**
  - **CT12/CT13/CT23:** o chip trocou o potenciômetro arrastado à mão, que não parava em 22% e passava várias vezes abaixo de 20%. O fundo de escala da entrada analógica do ESP32 no Wokwi ficou perto de 5,08 V, valor medido nesta rodada, e o chip foi calibrado para ele.
  - **Logs:** o do CT12/CT13/CT23 começa aos 4 s, depois do boot. O do CT04 com limiar 150 traz na primeira linha um heartbeat da simulação anterior, antes do boot. O do CT17/CT35 junta duas partes da mesma simulação, porque a captura foi reaberta durante o desligamento; o uptime é contínuo entre elas.
- **Não repetidos no V2:** os CT19–CT22, que dependem da [instrumentação complementar](../src/firmware/tests/wokwi-complementares/README.md). Os resultados de 23/10/2026 continuam valendo para o V1, inclusive a reprovação do CT22.
- **Continua fora do alcance destas capturas:** entrega ao servidor, precisão de 1 Hz e das fronteiras de debounce, consumo e validação elétrica.

<details>
<summary>Capturas do LCD na rodada V2</summary>

![CT01 V2: LCD na tela da NF da remessa, ainda não informada.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct01V2.png)

*Figura 3.4.1-CT01-V2 — LCD na inicialização, tela da NF da remessa. Fonte: captura do LCD no simulador Wokwi (Wokwi CLI), 02/11/2026.*

![CT03 V2: tela de prazo com atraso de dois dias.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct03V2.png)

*Figura 3.4.1-CT03-V2 — Tela de prazo no dia 7 com atraso de dois dias. Fonte: captura do LCD no simulador Wokwi (Wokwi CLI), 02/11/2026.*

![CT04 V2: tela de prazo no dia 10, sem indicação de permanência.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar10V2.png)

*Figura 3.4.1-CT04-V2 — Tela de prazo após o alerta de permanência com limiar 10; o LCD não indica a permanência. Fonte: captura do LCD no simulador Wokwi (Wokwi CLI), 02/11/2026.*

![CT11 V2: contagem do botão de autorização segurado.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct11V2Contagem.png)

*Figura 3.4.1-CT11-V2 — Contagem exibida enquanto o botão de autorização está pressionado. Fonte: recorte do LCD no Wokwi for VS Code, 03/11/2026.*

![CT35 V2: LCD apagado no desligamento lógico.](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Desligado.png)

*Figura 3.4.1-CT35-V2 — LCD e luz de fundo apagados com a chave ON/OFF desligada. Fonte: recorte do LCD no Wokwi for VS Code, 03/11/2026.*

Capturas complementares: [CT04 com limiar 150](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct04Limiar150V2.png) · [CT05 violação](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct05V2.png) · [CT06 retirada autorizada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct06V2.png) · [CT09 reenvio](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct09V2.png) · [CT14 encerramento](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct14V2.png) · [CT35 religado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct35V2Religado.png).

</details>

**Reteste histórico de bateria e do LCD — 04 e 05/11/2026.** Depois da rodada, o firmware passou a usar a média de 16 leituras do ADC, com histerese de 1 ponto só no valor mostrado no LCD, e a acender o LCD na tela de bateria quando a bateria simulada varia 3 pontos. Por isso, CT12, CT13 e CT23 foram repetidos no Wokwi CLI 0.29.0, com o cenário da época em [`src/firmware/tests/wokwi-ci/`](../src/firmware/tests/wokwi-ci/run_cts.py) e o binário `demo` de SHA-256 `BFFF537F4A4E51B16EDD147624C4B254D4C03B06A87178C0C554371EDDF615D7`. Naquele contrato, houve dois `BATERIA_BAIXA`, um `SENSOR_BATERIA_FALHA` em zero e faixa de 0% a 100% ([Log][v2-bateria-reteste]). O diagnóstico em zero foi substituído; o log permanece como histórico do binário executado.

O cenário salta entre os níveis, então não percorre o limiar devagar. A descida lenta até 19% e o despertar do LCD com variação lenta foram verificados só em host, em `src/firmware/tests/firmware_interface_tests.cpp`. O CT40 foi repetido em 05/11/2026 no Wokwi for VS Code 4.1.0, sem mexer no potenciômetro, com o binário de SHA-256 `AE8F00D2F8048D5A6C75C3775DBFE35475D043C57774376F20FCD5740E22860A`, que difere do binário acima só no critério de despertar pela bateria, e passou no mesmo critério: o LCD apagou sem interação, o primeiro toque em AVANÇAR e em VOLTAR só acendeu a mesma tela, e o segundo navegou ([Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40AntesReteste.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40ApagadoReteste.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroAvancarReteste.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoAvancarReteste.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroVoltarReteste.png) · [Captura 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoVoltarReteste.png)). Os demais CTs não foram repetidos com esses binários e seguem com o resultado da rodada acima.

**Reteste do CT18 — 05/11/2026: APROVADO no simulador nas contagens.** O log da rodada mostrou o `seal_changed` espúrio em 43011 ms, antes do próprio `debounce_confirmed_at_ms` de 43060 ms. A causa: a interrupção registrou a borda depois do instante lido no início do `loop()`, a subtração sem sinal deu um valor enorme, e o pulso foi confirmado sem cumprir os 60 ms de debounce. A correção em `src/firmware/include/seal_debounce.h` usa diferença com sinal, com teste em `src/firmware/tests/firmware_seal_isr_tests.cpp`.

O CT18 foi repetido no Wokwi CLI 0.29.0, com [`src/firmware/tests/wokwi-complementares/CT18-original`](../src/firmware/tests/wokwi-complementares/README.md) e o binário `demo` de SHA-256 `D0C27D6C70C8FB0388FA6DF79D98B4DCA0ECB03DC377E9AE9D08DD4C757CBB95`. As 20 transições com rede e as 20 sem rede geraram 40 `seal_changed`, sem duplicação; os pulsos de 20 ms e 40 ms não geraram evento nas duas condições, e nenhum registro saiu antes da confirmação do debounce ([Log][v2-ct18-reteste]). A latência `L_det` e o lote de 30 estímulos não foram medidos. O ensaio no protótipo físico está no CT65 da seção 3.4.2. Esse binário difere do usado no reteste de bateria só no debounce do lacre.

#### <a name="cts36-42-interface-v2"></a>CT36–CT42 — interface local do V2

Esta rodada acrescenta os comportamentos da interface do V2: navegação, prazo no LCD, alarme local, comando REMESSA, apagamento do visor, contagem dos botões e mensagens temporárias. As definições e evidências abaixo são independentes dos resultados históricos das rodadas anteriores.

**Ambiente e reprodução.** Ensaios manuais no Wokwi for VS Code, com ESP32, LCD 16x2, botões, buzzer e LED vermelho externo no GPIO13, na montagem atualizada em protoboard. O ambiente `demo` usa 1 s simulado por dia do ciclo, prazo de 5 dias e início manual por pressão de 3 s em CICLO. O encerramento exige lacre fechado e comando `NF` aceito. Os tempos de botões, mensagens, apagamento e alarme são referidos ao relógio da simulação.

**Situação dos CT36–CT42:** executados manualmente no Wokwi, com resultados resumidos abaixo, capturas e vídeos. A aprovação se limita ao comportamento funcional observado no simulador. A Serial está registrada nas capturas, sem arquivo de log separado.

| CT# | Bloco | Componente de entrada | Leitura da entrada | Componente de saída | Leitura da saída | Descrição |
|---|---|---|---|---|---|---|
| CT36 | Navegação do LCD | BTN_AVANCAR e BTN_VOLTAR | Toques curtos com o LCD aceso, percorrendo as telas nos dois sentidos | LCD 16x2 | NF → prazo → posição → bateria → lacre; retorno circular nos dois sentidos | Consultar as cinco telas; avançar da última retorna à primeira e voltar da primeira leva à última. |
| CT37 | Prazo no LCD | BTN_CICLO, relógio simulado e comando NF | Iniciar ciclo segurando CICLO por 3 s; acompanhar o prazo de 5 dias; lançar NF e encerrar com lacre fechado | LCD 16x2 | Faltam N dias; Falta 1 dia; vence hoje; ATRASO: N dias; sem ciclo ativo | Verificar a apresentação do prazo contado a partir do início manual do ciclo. |
| CT38 | Alarme local | SW_LACRE e BTN_AUTORIZAR | Abrir sem autorização; fechar antes de 30 s; em outra violação manter aberto por mais de 30 s; repetir abertura com autorização válida | Buzzer GPIO23, LED vermelho GPIO13 e LCD | Buzzer com 500 ms ligado e 500 ms desligado; para ao fechar ou após 30 s. LED pulsa enquanto violado. Retirada autorizada sem alarme | Verificar o alarme local e as duas condições de parada do buzzer; o LED continua sinalizando a violação após o limite sonoro. |
| CT39 | NF da remessa | Comando REMESSA na Serial | Enviar NF válida e 15 caracteres; testar caractere proibido, 16 caracteres e comando sem ciclo ativo | LCD e Serial | NF registrada e NF exibida; entradas inválidas recusadas, preservando a NF anterior no ciclo ativo; recusa sem ciclo | Verificar aceitação e recusas do comando. Entradas do roteiro: REMESSA NF-000123, REMESSA 123456789012345, REMESSA NF@123, REMESSA 1234567890123456 e REMESSA NF-000999 sem ciclo. |
| CT40 | Apagamento do LCD | BTN_AVANCAR e BTN_VOLTAR | Aguardar 15 s sem interação; tocar duas vezes em AVANÇAR; repetir a espera e tocar duas vezes em VOLTAR | LCD e luz de fundo | Apaga após 15 s; primeiro toque acende na mesma tela; segundo navega | Manter a chave ON/OFF ligada durante todo o ensaio; verificar despertar com ambos os botões. Não girar o potenciômetro da bateria durante a espera: o giro conta como uso e acende o LCD. |
| CT41 | Contagem dos botões | BTN_AUTORIZAR e BTN_CICLO | Para autorizar, iniciar e encerrar: soltar com cerca de 1 s; depois manter por 3 s. Encerramento com NF lançada e lacre fechado | LCD e Serial | Autorizar lacre, Iniciar ciclo ou Encerrar ciclo com segure mais N s; soltura antecipada sem ação; confirmação aos 3 s | Verificar o feedback da contagem e o cancelamento antes de completar o tempo necessário. |
| CT42 | Mensagens temporárias | SW_LACRE, BTN_AUTORIZAR e SW_REDE | Fechar após retirada autorizada e após violação; retirar sinal; gerar eventos sem rede e restabelecer sinal | LCD e Serial | Lacre fechado / reaplicado; Lacre fechado / apos violacao; Sem sinal / na fila: N; Sinal ok / enviados: N; retorno após 2 s | Verificar mensagem correspondente à ação e retorno à tela normal sem nova interação. |

**Resultados medidos e evidências**

| CT | Situação | Resultado observado | Evidência e log |
|---|---|---|---|
| CT36 | APROVADO no simulador | As cinco telas foram registradas; a navegação nos dois sentidos e o retorno circular foram confirmados na execução manual. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Nf.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Prazo.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Posicao.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Bateria.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Lacre.png) |
| CT37 | APROVADO no simulador | Registrados prazo antes do vencimento, um dia restante, vencimento no dia, atraso e ausência de ciclo após encerramento. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37AntesPrazo.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37FaltaUmDia.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37VenceHoje.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37Atraso.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37SemCiclo.png) |
| CT38 | APROVADO no simulador | Alarme na violação, interrupção ao fechar e após 30 s, manutenção da sinalização luminosa com lacre violado e ausência de alarme na retirada autorizada. Fotos mostram a montagem com LED externo; os três vídeos registram os cenários sonoros. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Violacao.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Fechado.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Limite30s.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38RetiradaAutorizada.png) · [Vídeo 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-limite-30s.mkv) · [Vídeo 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-retirada-autorizada.mkv) · [Vídeo 7](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-violacao-fechamento.mkv) |
| CT39 | APROVADO no simulador | Registradas confirmação e exibição da NF, aceitação de 15 caracteres e as três recusas. Caractere proibido e comprimento excedido usam a mesma mensagem; a identificação da entrada aplicada acompanha cada captura. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39NfRegistrada.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39TelaNf.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39Limite15.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39CaractereInvalido.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39LongaDemais.png) · [Captura 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39SemCiclo.png) |
| CT40 | APROVADO no simulador | Registrados LCD aceso e apagado, despertar sem mudança de tela e navegação no segundo toque, para ambos os botões. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40Antes.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40Apagado.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroAvancar.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoAvancar.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroVoltar.png) · [Captura 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoVoltar.png) · [Vídeo 7](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40-apagamento-despertar.mkv) |
| CT41 | APROVADO no simulador | Registradas as três contagens e as mensagens de soltura antecipada; os vídeos documentam as tentativas curtas e os acionamentos completos de autorização, início e encerramento. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemAutorizar.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemIniciar.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemEncerrar.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaAutorizar.png) · [Captura 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaIniciar.png) · [Captura 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaEncerrar.png) · [Vídeo 7](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-autorizar.mkv) · [Vídeo 8](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-encerrar.mkv) · [Vídeo 9](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-iniciar.mkv) |
| CT42 | APROVADO no simulador | Registradas as quatro mensagens. Retorno à tela normal após a exibição temporária. O número N corresponde ao estado da fila na rodada. | [Captura 1](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42Reaplicado.png) · [Captura 2](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42AposViolacao.png) · [Captura 3](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42SemSinal.png) · [Captura 4](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42SinalOk.png) · [Vídeo 5](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-lacre-apos-violacao.mkv) · [Vídeo 6](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-lacre-reaplicado.mkv) · [Vídeo 7](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-sem-sinal.mkv) · [Vídeo 8](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-sinal-recuperado.mkv) |

**Limitações.** As capturas do CT39 usam a mesma mensagem para caractere inválido e comprimento excedido; os comandos indicados no procedimento distinguem os subcenários. Os registros não constituem medição de consumo nem de precisão elétrica da cadência do buzzer. A mensagem “enviados” representa reenvio simulado, sem confirmação de servidor. A data de cada tomada e a identificação do binário não acompanham este conjunto de evidências.

<a name="evidencias-ct36"></a>
<details>
<summary>CT36 — Navegação do LCD: evidências</summary>

![CT36: NF](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Nf.png)

*Figura 3.4.1-CT36-1 — NF. Fonte: captura do simulador Wokwi for VS Code.*

![CT36: Prazo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Prazo.png)

*Figura 3.4.1-CT36-2 — Prazo. Fonte: captura do simulador Wokwi for VS Code.*

![CT36: Posição](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Posicao.png)

*Figura 3.4.1-CT36-3 — Posição. Fonte: captura do simulador Wokwi for VS Code.*

![CT36: Bateria](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Bateria.png)

*Figura 3.4.1-CT36-4 — Bateria. Fonte: captura do simulador Wokwi for VS Code.*

![CT36: Lacre](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct36Lacre.png)

*Figura 3.4.1-CT36-5 — Lacre. Fonte: captura do simulador Wokwi for VS Code.*

</details>

<a name="evidencias-ct37"></a>
<details>
<summary>CT37 — Prazo no LCD: evidências</summary>

![CT37: Antes do prazo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37AntesPrazo.png)

*Figura 3.4.1-CT37-1 — Antes do prazo. Fonte: captura do simulador Wokwi for VS Code.*

![CT37: Um dia restante](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37FaltaUmDia.png)

*Figura 3.4.1-CT37-2 — Um dia restante. Fonte: captura do simulador Wokwi for VS Code.*

![CT37: Vence hoje](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37VenceHoje.png)

*Figura 3.4.1-CT37-3 — Vence hoje. Fonte: captura do simulador Wokwi for VS Code.*

![CT37: Atraso](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37Atraso.png)

*Figura 3.4.1-CT37-4 — Atraso. Fonte: captura do simulador Wokwi for VS Code.*

![CT37: Sem ciclo ativo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct37SemCiclo.png)

*Figura 3.4.1-CT37-5 — Sem ciclo ativo. Fonte: captura do simulador Wokwi for VS Code.*

</details>

<a name="evidencias-ct38"></a>
<details>
<summary>CT38 — Alarme local: evidências</summary>

![CT38: Violação](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Violacao.png)

*Figura 3.4.1-CT38-1 — Violação. Fonte: captura do simulador Wokwi for VS Code.*

![CT38: Lacre fechado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Fechado.png)

*Figura 3.4.1-CT38-2 — Lacre fechado. Fonte: captura do simulador Wokwi for VS Code.*

![CT38: Limite de 30 s](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38Limite30s.png)

*Figura 3.4.1-CT38-3 — Limite de 30 s. Fonte: captura do simulador Wokwi for VS Code.*

![CT38: Retirada autorizada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38RetiradaAutorizada.png)

*Figura 3.4.1-CT38-4 — Retirada autorizada. Fonte: captura do simulador Wokwi for VS Code.*

Vídeos: [ct38-limite-30s](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-limite-30s.mkv) · [ct38-retirada-autorizada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-retirada-autorizada.mkv) · [ct38-violacao-fechamento](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct38-violacao-fechamento.mkv).

</details>

<a name="evidencias-ct39"></a>
<details>
<summary>CT39 — NF da remessa: evidências</summary>

![CT39: NF registrada](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39NfRegistrada.png)

*Figura 3.4.1-CT39-1 — NF registrada. Fonte: captura do simulador Wokwi for VS Code.*

![CT39: Tela da NF](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39TelaNf.png)

*Figura 3.4.1-CT39-2 — Tela da NF. Fonte: captura do simulador Wokwi for VS Code.*

![CT39: Limite de 15 caracteres](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39Limite15.png)

*Figura 3.4.1-CT39-3 — Limite de 15 caracteres. Fonte: captura do simulador Wokwi for VS Code.*

![CT39: Recusa por caractere inválido — entrada do roteiro: REMESSA NF@123](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39CaractereInvalido.png)

*Figura 3.4.1-CT39-4 — Recusa por caractere inválido — entrada do roteiro: REMESSA NF@123. Fonte: captura do simulador Wokwi for VS Code.*

![CT39: Recusa por comprimento — entrada do roteiro: REMESSA 1234567890123456](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39LongaDemais.png)

*Figura 3.4.1-CT39-5 — Recusa por comprimento — entrada do roteiro: REMESSA 1234567890123456. Fonte: captura do simulador Wokwi for VS Code.*

![CT39: Recusa sem ciclo ativo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct39SemCiclo.png)

*Figura 3.4.1-CT39-6 — Recusa sem ciclo ativo. Fonte: captura do simulador Wokwi for VS Code.*

</details>

<a name="evidencias-ct40"></a>
<details>
<summary>CT40 — Apagamento do LCD: evidências</summary>

![CT40: LCD aceso](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40Antes.png)

*Figura 3.4.1-CT40-1 — LCD aceso. Fonte: captura do simulador Wokwi for VS Code.*

![CT40: LCD apagado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40Apagado.png)

*Figura 3.4.1-CT40-2 — LCD apagado. Fonte: captura do simulador Wokwi for VS Code.*

![CT40: Primeiro toque em avançar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroAvancar.png)

*Figura 3.4.1-CT40-3 — Primeiro toque em avançar. Fonte: captura do simulador Wokwi for VS Code.*

![CT40: Segundo toque em avançar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoAvancar.png)

*Figura 3.4.1-CT40-4 — Segundo toque em avançar. Fonte: captura do simulador Wokwi for VS Code.*

![CT40: Primeiro toque em voltar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40PrimeiroVoltar.png)

*Figura 3.4.1-CT40-5 — Primeiro toque em voltar. Fonte: captura do simulador Wokwi for VS Code.*

![CT40: Segundo toque em voltar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40SegundoVoltar.png)

*Figura 3.4.1-CT40-6 — Segundo toque em voltar. Fonte: captura do simulador Wokwi for VS Code.*

Vídeos: [ct40-apagamento-despertar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct40-apagamento-despertar.mkv).

</details>

<a name="evidencias-ct41"></a>
<details>
<summary>CT41 — Contagem dos botões: evidências</summary>

![CT41: Contagem para autorizar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemAutorizar.png)

*Figura 3.4.1-CT41-1 — Contagem para autorizar. Fonte: captura do simulador Wokwi for VS Code.*

![CT41: Contagem para iniciar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemIniciar.png)

*Figura 3.4.1-CT41-2 — Contagem para iniciar. Fonte: captura do simulador Wokwi for VS Code.*

![CT41: Contagem para encerrar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41ContagemEncerrar.png)

*Figura 3.4.1-CT41-3 — Contagem para encerrar. Fonte: captura do simulador Wokwi for VS Code.*

![CT41: Soltura antes de autorizar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaAutorizar.png)

*Figura 3.4.1-CT41-4 — Soltura antes de autorizar. Fonte: captura do simulador Wokwi for VS Code.*

![CT41: Soltura antes de iniciar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaIniciar.png)

*Figura 3.4.1-CT41-5 — Soltura antes de iniciar. Fonte: captura do simulador Wokwi for VS Code.*

![CT41: Soltura antes de encerrar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41SolturaEncerrar.png)

*Figura 3.4.1-CT41-6 — Soltura antes de encerrar. Fonte: captura do simulador Wokwi for VS Code.*

Vídeos: [ct41-contagem-autorizar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-autorizar.mkv) · [ct41-contagem-encerrar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-encerrar.mkv) · [ct41-contagem-iniciar](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct41-contagem-iniciar.mkv).

</details>

<a name="evidencias-ct42"></a>
<details>
<summary>CT42 — Mensagens temporárias: evidências</summary>

![CT42: Lacre reaplicado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42Reaplicado.png)

*Figura 3.4.1-CT42-1 — Lacre reaplicado. Fonte: captura do simulador Wokwi for VS Code.*

![CT42: Fechamento após violação](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42AposViolacao.png)

*Figura 3.4.1-CT42-2 — Fechamento após violação. Fonte: captura do simulador Wokwi for VS Code.*

![CT42: Sem sinal](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42SemSinal.png)

*Figura 3.4.1-CT42-3 — Sem sinal. Fonte: captura do simulador Wokwi for VS Code.*

![CT42: Sinal recuperado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42SinalOk.png)

*Figura 3.4.1-CT42-4 — Sinal recuperado. Fonte: captura do simulador Wokwi for VS Code.*

Vídeos: [ct42-lacre-apos-violacao](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-lacre-apos-violacao.mkv) · [ct42-lacre-reaplicado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-lacre-reaplicado.mkv) · [ct42-sem-sinal](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-sem-sinal.mkv) · [ct42-sinal-recuperado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct42-sinal-recuperado.mkv).

</details>

#### <a name="cts43-45"></a>CT43–CT45 — posição, vínculo e GNSS no V2

CTs novos para comportamentos que o V2 acrescentou: a idade da última posição no LCD, o boot sem ciclo e os eventos de falha do GNSS. Usam o mesmo binário e o mesmo ambiente da [rodada V2](#rodada-v2), no Wokwi for VS Code, em 03/11/2026.

**CT#** | **Bloco** | **Componente de entrada** | **Leitura da entrada** | **Componente de saída** | **Leitura da saída** | **Descrição**
|----------|----------|----------|----------|----------|----------|----------|
|CT43|Última posição no LCD|GPS (controle `fixValid`) e reinício do ESP32|Sem posição salva; posição válida e depois `fixValid=0` por segundos, minutos, horas e dias; reinício preservando a NVS|LCD (tela "Ultima posicao"); Serial|"sem fix ainda"; "ha N s", "ha N min", "ha N h" e "ha N dias"; depois do reinício, "salva, sem idade" e a indicação de restauração na Serial|Esperado: o dispositivo mostra a idade da última posição válida e não inventa um horário quando ela é desconhecida (RF005; RN08).|
|CT44|Vínculo inicial|ESP32 (primeiro boot, NVS vazia), BTN_CICLO e comando `REMESSA`|Ligar sem ciclo; `REMESSA` antes do vínculo; CICLO segurado por 3 s|LCD; Serial|`STATUS` com `ciclo_ativo=false` e `dias_fora=0`; tela de prazo "sem ciclo ativo"; `REMESSA` recusada; após 3 s, `CICLO_INICIADO` com `ciclo_id=1`, "Ciclo iniciado / aguardando NF" e dias contando a partir do vínculo|Esperado: o dispositivo só entra em ciclo quando é vinculado a uma remessa (RF002, RF003; RN02).|
|CT45|Falha do GNSS|GPS (controle `fixValid`) e SW_REDE|Coleta com fix; `fixValid=0` por duas coletas ou mais; `fixValid=1`; repetir sem rede|Serial|Um `GNSS_SEM_FIX` (`motivo=sem_fix`, `satelites=0`) na primeira coleta sem posição, sem repetir nas seguintes; um `GNSS_RECUPERADO` na primeira coleta válida, com `tempo_sem_posicao_s` e `coletas_sem_fix`; sem rede, os dois entram na fila como não críticos|Esperado: perda e retorno da posição ficam registrados uma vez cada, sem encher a fila (RF005, RF010; RN08, RN09).|

| CT | Situação | Resultado observado | Evidência e log |
|---|---|---|---|
| CT43 | APROVADO em segundos e minutos; **PENDENTE** em horas, dias e restauração | Sem posição, o LCD mostrou "sem fix ainda". Depois de duas coletas válidas e de `fixValid=0`, a idade da última posição apareceu como "ha 12 s" e "ha 1 min", e as coletas sem fix registraram 28 s e 68 s. Horas e dias exigem espera em tempo real mesmo no `demo`, e a restauração exige reiniciar o ESP32 preservando a NVS; esses subcenários não foram feitos. | [Sem fix](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43SemFix.png) · [Segundos](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43Segundos.png) · [Minutos](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43Minutos.png) · [Log][ct43-log] |
| CT44 | APROVADO no simulador | Boot com `ciclo_ativo=false` e `dias_fora=0`; tela de prazo "sem ciclo ativo"; `REMESSA NF-000123` recusada com `[comando] sem ciclo ativo…`; nenhum dia contado nem alerta antes do vínculo; CICLO segurado abriu o ciclo 1 aos 31,2 s, e o primeiro `STATUS_SEMANAL` saiu no dia 7, 6,95 s depois do vínculo. | [Boot](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44Boot.png) · [Sem ciclo](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44SemCiclo.png) · [Iniciado](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44Iniciado.png) · [Log][ct44-log] |
| CT45 | APROVADO no simulador | Sem rede: um `GNSS_SEM_FIX` (`sem_fix`, `satelites=0`) na primeira coleta sem posição, sem repetir na segunda; um `GNSS_RECUPERADO` com `coletas_sem_fix=2` e `tempo_sem_posicao_s=70`; os dois não críticos, guardados na fila e reenviados na ordem até `[FILA] 0 pendentes`. Com rede, a perda do fix depois de coletas válidas gerou um único `GNSS_SEM_FIX` (log do CT43), e o retorno gerou `GNSS_RECUPERADO` enviado direto. | [Fila](../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct45Fila.png) · [Log sem rede][ct45-log] · [Log com rede][ct45-rede] |

[ct43-log]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct43-posicao.serial.txt
[ct44-log]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct44-vinculo.serial.txt
[ct45-log]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct45-gnss.serial.txt
[ct45-rede]: ../assets/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/ct45-gnss-rede.serial.txt

**Achados e limitações.**

- **Motivos do GNSS:** só `sem_fix` é alcançável no simulador. O GPS simulado só alterna `fixValid` entre 0 e 1, com 8 ou 0 satélites, então `sem_dados` e `sinal_fraco` ficam sem teste até a validação física.
- **CT45 sem rede:** usou o chip de estímulo da [rodada manual](../src/firmware/tests/wokwi-vscode/README.md), que deixa a rede indisponível pelo GPIO18 desde o boot, devolve o fix aos 60 s e a rede aos 110 s. Nas duas tentativas à mão, a rede voltou antes do fix, e o `GNSS_RECUPERADO` não passou pela fila. Por isso, o log com rede é dessas tentativas, a partir do último boot.
- **Origem das capturas:**
  - **CT43:** a "sem fix ainda" foi tirada no início de uma execução do CT45, porque a execução do CT43 começou com fix.
  - **CT44:** as capturas do LCD são da execução no Wokwi CLI de 02/11/2026, com o mesmo binário. O log dessa execução se perdeu, e o log de evidência é a repetição no VS Code.

**Evolução do protótipo.** A seção 3.4.2 apresenta os ensaios físicos offline, e a seção 3.4.3, o protótipo com MQTT. A seção 3.4.4 traz os ensaios com o ESP32 físico, o broker MQTT e o dashboard, e a seção 3.4.5, a versão final do protótipo. A proposta de evolução do circuito e os CT24–CT34 estão no [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md).

<a name="prototipo-fisico-offline"></a>

### 3.4.2. Protótipo Físico do Projeto (offline) (sprint 2)	

O protótipo físico leva o firmware do V2 para um ESP32 real, sem servidor. Em duas protoboards de 830 furos estão o ESP32 DevKitC, o LCD 16x2 I2C, o LED vermelho de violação (GPIO13), o buzzer, o módulo GNSS NEO-6M e sete botões. As entradas ensaiadas são o sensor digital do lacre (GPIO27), o sensor analógico de bateria, simulado por potenciômetro (GPIO34), e o GNSS (UART no GPIO16). A montagem completa está no [relatório de montagem](outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md).

**Por que há sensores simulados.** Na bancada, LACRE e REDE são botões que alternam o estado a cada toque, e ON/OFF exige 3 s. O botão LACRE simula o sensor real do lacre, previsto como laço de continuidade ou reed switch, e o botão REDE simula a disponibilidade do módulo SIM. Os dois existem porque o contato definitivo depende da fixação no equipamento e a comunicação celular ainda não foi integrada; assim, a abertura do lacre e a falta de rede podem ser provocadas de forma controlada. O potenciômetro substitui a bateria pelo mesmo motivo: a bateria do dispositivo de campo, o divisor de tensão e a calibração da leitura ainda não foram montados nem medidos (CT27 e CT30, planejados), e uma descarga real não cabe num ensaio de bancada. Girando o potenciômetro, os níveis aparecem na hora, o que permite exercitar os limiares de 20% e 25% e a falha do sensor com ADC = 0 previstos na RN10.

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/prototipoVistaSuperior.jpg" alt="Protótipo físico na protoboard dupla" width="560"></p>

*Figura 3.4.2-1 — Protótipo físico com a fiação reorganizada, visto de cima. Fonte: quadro do vídeo do CT69, 05/11/2026.*

**Código de cores da fiação.** Como o laboratório não tinha jumpers de cores variadas, a fiação seguiu um código próprio:

- **branco reto:** alimentação da protoboard;
- **branco enrolado:** os sete botões;
- **marrom, enrolado:** pinos de alimentação do ESP32 até os trilhos;
- **azul, enrolado:** demais componentes (potenciômetro, buzzer e LED).

Os jumpers fêmea do LCD e do GNSS seguem em paralelo e não têm código de cor, também por falta de jumpers.

#### Casos de teste

Condições comuns a todos os casos:

- **Ambiente:** firmware `bancada` na pinagem antiga (hoje o ambiente `bancada-antiga`; desde a Sprint 3, o `bancada` usa a montagem alternada) (o `demo` e o `weekly` esperam chaves), alimentação USB e Serial a 115200 baud. Ciclo e autorização usam tempo acelerado (1 s = 1 dia); a pressão longa continua sendo de 3 s reais.
- **Estado inicial:** antes de cada caso, conferir ciclo, autorização, lacre e fila na Serial. Com o LCD apagado, o primeiro toque só acende a tela. Alertas de prazo e status podem aparecer no meio dos casos e não são eventos de lacre duplicados.
- **Entradas digitais:** botões com `INPUT_PULLUP` (solto = HIGH, pressionado = LOW). Cada pressão de LACRE estável por 60 ms alterna o lacre; soltar não o fecha.
- **LED de violação:** pulso de 150 ms a cada 1 s só durante violação sem autorização; apagado com lacre íntegro, na retirada autorizada e depois do fechamento. Na retirada autorizada o log traz `seal="violated"` com `authorized_removal=true`, e só a violação aciona LED e buzzer.

Os casos cobrem a consulta local por Geraldo (P1-C2: CT46, CT52 e CT55), a retirada e a violação do lacre (P1-C3: CT49, CT57 e CT69), falhas que não podem se passar por estado normal (P1-C4: CT51 e CT66) e a conferência de retorno por Clarice (P2-C2: CT56 a CT58). Os RF, RN e RNF de cada caso estão na [cobertura física da RTM](#rtm-cobertura-fisica).

| CT | Descrição | Pré-condição | Procedimento de teste | Pós-condição / resultado esperado | Sensores e saídas |
|---|---|---|---|---|---|
| CT46 | Navegação das telas (RF034) | Ligado, sem ciclo; LCD aceso na tela NF | Tocar AVANÇAR cinco vezes e VOLTAR uma vez, esperando 3 s em cada tela | NF, prazo, posição, bateria, lacre e volta à NF; VOLTAR leva ao lacre; ciclo segue inativo | Botões HIGH→LOW→HIGH; LCD; `tela=` no heartbeat |
| CT47 | Abrir o ciclo (RF003) | Ligado, sem ciclo, lacre fechado | Segurar CICLO por 3 s | Contagem "segure mais N s" e "Ciclo iniciado / aguardando NF"; `CICLO_INICIADO` | Botão; LCD; Serial |
| CT48 | Toque curto não registra | Ligado, sem ciclo, sem autorização, lacre fechado | Pressionar e soltar CICLO antes de 3 s; repetir com AUTORIZAR | Nenhum `CICLO_INICIADO` nem `AUTORIZACAO_REGISTRADA`; Serial com `solto antes de 3 s` | Botões HIGH→LOW→HIGH; LCD sem mudança; LED apagado |
| CT49 | Retirada autorizada (RF007) | Ligado, sem ciclo, lacre fechado, sem alarme | Segurar AUTORIZAR por 3 s; tocar LACRE em até 3 s; tocar LACRE de novo | `AUTORIZACAO_REGISTRADA`, `RETIRADA_AUTORIZADA` e `LACRE_REAPLICADO`, sem `VIOLACAO_LACRE` | Lacre fechado→aberto→fechado; **LED apagado**; buzzer mudo; LCD "Retirada autorizada" |
| CT50 | Violação do lacre (RF006, RN05) | Ligado, sem ciclo, lacre fechado, sem autorização | Tocar LACRE; depois tocar de novo | `VIOLACAO_LACRE`; ao fechar, `LACRE_FECHADO` | Lacre fechado→aberto; **LED pisca**; buzzer toca; LCD "VIOLACAO registrada" |
| CT51 | Falha do sensor de bateria (RF019, RN10) — falha | Lacre íntegro, potenciômetro em ~75% | Ligar o GPIO34 ao GND com o jumper de ensaio; depois retirar | Com ADC = 0, `SENSOR_BATERIA_FALHA`, e não bateria vazia; ao retirar, volta a porcentagem | ADC válido→0→válido; LCD "sensor com falha"; LED apagado |
| CT52 | GNSS com fix (RF005) | NEO-6M a céu aberto, antena para cima | Aguardar o fix; ir até a tela de posição | `fix=valido`, `location_sample` válido e LCD "Ultima posicao / ha N s" | GNSS sem fix→fix; LCD; Serial |
| CT53 | Autorização isolada (RF007) | Ciclo aberto, lacre fechado | Segurar AUTORIZAR por 3 s, sem tocar em LACRE | "Autorizacao ok / vale 3 dias"; `AUTORIZACAO_REGISTRADA` | Botão; LCD; Serial |
| CT54 | ON/OFF (RF034) | Ligado, Serial aberta | Segurar ON/OFF por 3 s, esperar 10 s e segurar de novo | LCD apagado; `DISPOSITIVO_DESLIGADO`; nada na Serial enquanto desligado; novo `STATUS` | Botão; LCD; Serial |
| CT55 | LCD apaga e acorda (RF034) | Ligado, potenciômetro parado | Esperar 15 s; tocar um botão; esperar apagar; girar o potenciômetro | Apaga em 15 s; o toque acende; girar acende na tela de bateria | Sensor analógico; LCD |
| CT56 | Recusa sem NF de retorno (RF016) — falha | Ciclo aberto, lacre fechado, sem NF | Segurar CICLO por 3 s | "Nao encerrado / falta NF retorno"; `ENCERRAMENTO_RECUSADO` com `nf_retorno_ausente` | Botão; LCD; Serial |
| CT57 | Recusa com lacre aberto (RF016) — falha | Ciclo aberto, lacre aberto com autorização | Segurar CICLO por 3 s; depois fechar o lacre | "Nao encerrado / lacre aberto"; motivo `lacre_aberto`; ao fechar, `LACRE_REAPLICADO` | Lacre aberto→fechado; LCD; Serial |
| CT58 | Encerrar ciclo (RF016) | Ciclo aberto, lacre fechado | Enviar `NF`; segurar CICLO por 3 s | `NF_RETORNO_LANCADA`; "Ciclo encerrado"; `CICLO_ENCERRADO`; `dias_fora=0` | Botão; LCD; Serial |
| CT59 | NF inválida — falha | Ciclo aberto | Enviar `REMESSA NF@1`; depois `REMESSA NF-000123` | NF inválida recusada sem mudança; depois a NF é registrada | Serial; LCD |
| CT60 | Limiares da bateria (RF019, RF027; RN10) | Potenciômetro acima de 25%, lacre íntegro | Levar abaixo de 20%, a 20–25%, abaixo de 20%, acima de 25% e abaixo de 20% | Dois `BATERIA_BAIXA`, o segundo só depois do rearme acima de 25% | ADC; LCD "BAIXA"; LED apagado |
| CT61 | Contato do lacre (RF006) | Ciclo aberto, rede ligada | Tocar LACRE várias vezes, devagar | Um `seal_changed` por transição, sem duplicação | Lacre; Serial |
| CT62 | Reinício real | Ciclo aberto, lacre aberto | Cortar o USB, esperar 5 s e religar | `uptime_ms` perto de zero; ciclo e lacre restaurados da memória | Lacre e ciclo preservados; Serial |
| CT63 | Fila e reenvio (RF010) | Ciclo aberto, rede desligada | Gerar eventos de lacre e de status; religar a rede | `fila=` sobe; reenvio na ordem; fila zera; nenhuma violação falsa | Lacre; LCD; Serial |
| CT64 | Fila cheia — falha | Ciclo aberto, rede desligada | Tocar LACRE 20 vezes; religar a rede | Descarte do não crítico; `FILA_CHEIA`; `VIOLACAO_LACRE_RESUMO` no reenvio | Lacre; Serial |
| CT65 | Pulsos curtos do lacre (RF006) — falha | Jumper do GPIO32 ao GPIO27, memória limpa | Firmware de teste aplica pulsos de 20 e 40 ms e 20 toques de 200 ms, com e sem rede | Nenhum evento nos pulsos; 20 `seal_changed` por lote | Pulsos no sensor digital; Serial |
| CT66 | GNSS sem dados (RF005) — falha | A céu aberto, com fix válido | Tirar o fio do TX do módulo; recolocar sem reiniciar | `GNSS_SEM_FIX` com `sem_dados`; `GNSS_RECUPERADO` depois do fix | GNSS perde e recupera dados; LCD; Serial |
| CT69 | Violação com ciclo aberto (RF006, RF032, RF035; RN05) | Memória limpa, lacre fechado, sem autorização | Segurar CICLO por 3 s; tocar LACRE; observar o alarme; tocar LACRE de novo | `VIOLACAO_LACRE` com `ciclo_ativo=true`; ao fechar, `LACRE_FECHADO`; ciclo segue ativo | Lacre fechado→aberto→fechado; **LED apagado→pulsando→apagado**; buzzer toca e para |

#### Resultados

Execução de 05/11/2026, conferida nos vídeos e na Serial. Os tempos em ms são internos ao firmware e não medem a latência entre o estímulo físico e a sinalização.

| CT | Situação | Resultado observado | Evidência |
|---|---|---|---|
| CT46 | APROVADO | Cinco telas na ordem (`tela=` de 1 a 5 e volta a 1); VOLTAR leva à tela 5. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46Navegacao.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46-navegacao.serial.txt) |
| CT47 | APROVADO | Contagem no LCD e `CICLO_INICIADO` em 550166 ms. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47AbrirCiclo.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47-abrir-ciclo.serial.txt) |
| CT48 | APROVADO | CICLO e AUTORIZAR soltos antes de 3 s, sem nenhum evento. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48ToqueCurto.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48-toque-curto.serial.txt) |
| CT49 | APROVADO, com ressalva¹ | Lacre aberto 1,1 s após a autorização, com `authorized_removal=true`, e depois `LACRE_REAPLICADO`; LED apagado em todo o vídeo. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaAutorizada.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49-retirada-autorizada.serial.txt) |
| CT50 | APROVADO, com ressalva¹ | `VIOLACAO_LACRE` e depois `LACRE_FECHADO`; LED pisca com período de 1,0 s e buzzer audível. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50Violacao.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50-violacao.serial.txt) |
| CT51 | APROVADO, com ressalva² | `SENSOR_BATERIA_FALHA` e LCD "sensor com falha"; a leitura voltou ao retirar o jumper. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51FalhaSensor.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51-falha-sensor.serial.txt) |
| CT52 | APROVADO, com ressalva³ | `fix=valido` aos 560 s, 35 heartbeats seguidos com fix e LCD "Ultima posicao / ha 0 s". | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52GnssFix.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52-gnss-com-fix.serial.txt) |
| CT53 | APROVADO | `AUTORIZACAO_REGISTRADA`, sem abertura do lacre. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53Ct57AutorizacaoRecusa.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53-autorizacao.serial.txt) |
| CT54 | APROVADO | `DISPOSITIVO_DESLIGADO`, Serial em silêncio e novo `STATUS` ao religar; cobre no físico a pendência do CT35. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct54OnOff.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct54-on-off.serial.txt) |
| CT55 | APROVADO | LCD apaga cerca de 15 s após o toque (cronômetro no vídeo); girar o potenciômetro acende a tela de bateria. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct55LcdApagaAcorda.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct55-lcd-apaga-acorda.serial.txt) |
| CT56 | APROVADO | `ENCERRAMENTO_RECUSADO` com `nf_retorno_ausente`; ciclo segue ativo. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct56RecusaSemNf.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct56-recusa-sem-nf.serial.txt) |
| CT57 | APROVADO | Recusa com `lacre_aberto` e `LACRE_REAPLICADO` ao fechar. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct53Ct57AutorizacaoRecusa.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct57-recusa-lacre-aberto.serial.txt) |
| CT58 | APROVADO | `NF_RETORNO_LANCADA` e `CICLO_ENCERRADO` com `dias_fora=0`; LCD "Ciclo encerrado". | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct58EncerrarCiclo.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct58-encerrar-ciclo.serial.txt) |
| CT59 | APROVADO, com ressalva⁴ | Serial recusou `REMESSA NF@1` e registrou `NF-000123`. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct59NfInvalida.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct59-nf-invalida.serial.txt) |
| CT60 | APROVADO | `BATERIA_BAIXA` em 502,2 s e 546,2 s (`battery_sim_pct=19`); nada em 23% nem na volta a 17% antes do rearme. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct60LimiaresBateria.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct60-limiares-bateria.serial.txt) |
| CT61 | APROVADO, com ressalva⁵ | 76 transições (38 aberturas, 38 fechamentos), alternadas e sem duplicação. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct61ContatoLacre.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct61-contato-lacre.serial.txt) |
| CT62 | APROVADO | Após o corte: `uptime_ms` 1439, `seal=violated`, ciclo 2 ativo e `contexto_restaurado=true`; repete no físico o que reprovou no CT22. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct62ReinicioReal.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct62-reinicio-real.serial.txt) |
| CT63 | APROVADO | Fila chegou a 8, uma `VIOLACAO_LACRE` por abertura; com a rede, 8 eventos na ordem e com os tempos originais, e fila zerada. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct63FilaReenvio.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct63-fila-reenvio.serial.txt) |
| CT64 | APROVADO | As 10 aberturas preservadas: 8 `VIOLACAO_LACRE` e 2 no `VIOLACAO_LACRE_RESUMO`; não críticos descartados. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct64FilaCheia.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct64-fila-cheia.serial.txt) |
| CT65 | APROVADO, com ressalva⁵ | Nenhum evento nos pulsos de 20 e 40 ms e 20 `seal_changed` por lote, com e sem rede; repete no físico o que reprovou no CT18. Sem vídeo: os pulsos não são visíveis. | [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct65-pulsos-lacre.serial.txt) |
| CT66 | APROVADO | `GNSS_SEM_FIX` (`sem_dados`) cerca de 10 s após tirar o fio; `GNSS_RECUPERADO` com `tempo_sem_posicao_s=110`, sem reiniciar. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct66GnssSemDados.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct66-gnss-sem-dados.serial.txt) |
| CT69 | APROVADO | `VIOLACAO_LACRE` com `ciclo_ativo=true` e depois `LACRE_FECHADO`; LED pisca a cada 1,0 s e apaga ao fechar; buzzer toca e para. | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69ViolacaoFechamento.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69-violacao-fechamento.serial.txt) |

**Ressalvas.**

1. CT49 e CT50 rodaram sem ciclo ativo (`ciclo_ativo=false`); o CT57 e o CT69 repetem os mesmos fluxos com ciclo aberto. O som do buzzer foi conferido de ouvido, sem medir frequência nem duração.
2. No CT51 o jumper foi ligado à mão. Na tentativa do vídeo a leitura passou por menos de 20% antes de chegar a zero, então `BATERIA_BAIXA` saiu antes da falha; as tentativas de 202 s e 329 s geraram só a falha. O log traz todas as tentativas.
3. No CT52 o primeiro fix levou cerca de 9 minutos e a placa reiniciou entre o fix e as coletas registradas, sem perder o fix. A precisão não foi medida, e o NEO-6M não é o LC76G-PA escolhido para o dispositivo. As coordenadas estão mascaradas no log.
4. No CT59 o vídeo mostra só a tela final; a recusa está na Serial.
5. CT61 e CT65 usam botão ou jumper no lugar do contato real do lacre. No CT61 uma linha saiu corrompida na Serial e foi contada pelo tempo de confirmação e pela alternância.

<p align="center"><b>Telas do LCD e LED de violação</b></p>

<table>
  <tr>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46LcdRecorte.jpg" alt="CT46: Lacre INTEGRO / fechado" width="240"></a><br>CT46 — tela do lacre</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47LcdRecorte.jpg" alt="CT47: Ciclo iniciado / aguardando NF" width="240"></a><br>CT47 — ciclo iniciado</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48LcdRecorte.jpg" alt="CT48: NF da remessa sem mudança" width="240"></a><br>CT48 — sem mudança após toque curto</td>
  </tr>
  <tr>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49LcdRecorte.jpg" alt="CT49: Autorizacao ok / vale 3 dias" width="240"></a><br>CT49 — autorização</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaLcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaLcdRecorte.jpg" alt="CT49: Retirada autorizada" width="240"></a><br>CT49 — retirada autorizada</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50LcdRecorte.jpg" alt="CT50: VIOLACAO registrada" width="240"></a><br>CT50 — violação registrada</td>
  </tr>
  <tr>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50Violacao.mp4"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50LedRecorte.jpg" alt="CT50: LED de violação aceso e apagado" width="240"></a><br>CT50 — LED aceso e apagado no pulso</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69LcdViolacao.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69LcdViolacaoRecorte.jpg" alt="CT69: VIOLACAO registrada" width="240"></a><br>CT69 — violação com ciclo aberto</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69LcdFechado.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct69LcdFechadoRecorte.jpg" alt="CT69: Lacre fechado / apos violacao" width="240"></a><br>CT69 — lacre fechado após violação</td>
  </tr>
  <tr>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51LcdRecorte.jpg" alt="CT51: Bateria / sensor com falha" width="240"></a><br>CT51 — sensor de bateria com falha</td>
    <td align="center"><a href="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52LcdFoto.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct52LcdRecorte.jpg" alt="CT52: Ultima posicao / ha 0 s" width="240"></a><br>CT52 — última posição a céu aberto</td>
    <td></td>
  </tr>
</table>

*Figura 3.4.2-2 — Recortes do LCD e do LED de violação nos CTs físicos; clique em cada imagem para abrir a foto completa (no LED, o vídeo). Fonte: fotos do LCD tiradas à parte da execução e quadros dos vídeos do CT50 e do CT69, 05/11/2026.*

As fotos ilustram as telas; o resultado de cada CT vem dos vídeos e da Serial.

**Limitações gerais.** Não há servidor: no CT63 e no CT64, reenviar significa publicar na Serial, sem confirmação de entrega. O potenciômetro não representa bateria, divisor nem tensão real; na rodada dos CT46 a CT52 ele teve mau contato, e a oscilação acendeu o LCD na tela de bateria no vídeo do CT47 (o contato foi refeito antes do CT55). Durante a montagem o LCD mostrou caracteres embaralhados, mitigados com I2C a 50 kHz e reinício do LCD ao acender; não há ensaio de desconexão do LCD ou do LED. Os vídeos foram comprimidos, com áudio; o CT53 e o CT57 estão no mesmo vídeo.

#### Organização do firmware

O [firmware](../src/firmware/main.cpp) mantém a inicialização em `setup()` e a coordenação em `loop()`, com procedimentos comentados e nomes descritivos: `readSeal()` filtra as entradas do lacre; `sealTransition()` distingue abertura autorizada, violação e fechamento; `readBattery()` lê o ADC e aplica a regra de bateria; `updateLed()` e `updateBuzzer()` comandam as saídas; `updateDisplay()` atualiza o LCD por meio da classe [`ScreenController`](../src/firmware/include/screen_controller.h). As regras de [lacre](../src/firmware/include/seal_rules.h) e [bateria](../src/firmware/include/battery_rules.h) ficam em funções próprias, e os pinos e tempos ficam em [`Config`](../src/firmware/include/config.h).

<details>
<summary>Binários gravados e reprodução</summary>

| CTs | Firmware | SHA-256 |
|---|---|---|
| CT46 a CT52 | `bancada` | `10D68051B5933F843DC699FEE39CAD5DA99DBB625D0FD743F407B17ED4F06F86` |
| CT53 a CT64, CT66 e CT69 | `bancada`, com o despertar do LCD corrigido | `AA6D6390660D409708342F849882950BFFA471983CB787F0DE2497A48D7683BF` |
| CT65 | [`src/firmware/tests/bancada-ct65`](../src/firmware/tests/bancada-ct65/main.cpp), que inclui o firmware de produção sem mudanças | `6CBBC406EEFC63734AD939304A24EB77F95AE8B4470CCB5986884D0096A8065C` |

Compilação: `powershell -NoProfile -ExecutionPolicy Bypass -File src/scripts/build.ps1 -Environment bancada` (para reproduzir estes ensaios na pinagem antiga, use `bancada-antiga`). Gravação: `pio run -e bancada -t upload`. A captura da Serial segue o [relatório de montagem](outros/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/relatorio-montagem-prototipo-fisico.md). Compilar e rodar os testes de lógica no computador verifica o software; uma nova execução física exige registrar o hash do binário, o estado inicial e novos logs, imagens e vídeos, preservando os resultados acima.

Quadros dos vídeos, sem ajuste: [CT46](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46TelaLacre.png) · [CT47](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47CicloIniciado.png) · [CT48](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48SemMudanca.png) · [CT49](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaAutorizada.png) · [CT50](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50ViolacaoRegistrada.png) · [CT51](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51SensorFalha.png). Com realce do LCD: [CT46](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct46TelaLacreRealce.png) · [CT47](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct47CicloIniciadoRealce.png) · [CT48](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct48SemMudancaRealce.png) · [CT49](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct49RetiradaAutorizadaRealce.png) · [CT50](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct50ViolacaoRegistradaRealce.png) · [CT51](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct51SensorFalhaRealce.png).

</details>

#### Case de apresentação

Para a apresentação da sprint, o protótipo foi montado dentro de uma case de peças de Lego. Os botões ficam presos em peças brancas, o LCD fica à mostra numa abertura, a antena do GNSS fica no topo, e o potenciômetro da bateria simulada é girado por um dos furos. Na demonstração foi usado um firmware dedicado só à apresentação: a tela de posição mostra o nome do bairro mais próximo, buscado numa tabela de pontos gravada na placa ("Bairro (tabela)"), em vez da idade da última posição. Essa variante não faz parte do firmware descrito nesta seção, e os CTs acima não a usam.

<p align="center"><img src="../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/caseLegoVistaSuperior.jpg" alt="Protótipo na case de Lego, com o LCD mostrando Bairro (tabela) Butanta" width="360"></p>

*Figura 3.4.2-3 — Protótipo na case de Lego, com a tela de bairro do firmware de apresentação. Fonte: foto do grupo, Sprint 2.*

![Vídeo de apresentação do protótipo na case de Lego](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/caseLegoApresentacao.mp4)

*Vídeo 3.4.2-1 — [Demonstração do protótipo na case](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/caseLegoApresentacao.mp4), em velocidade 2x (49 s). O vídeo mostra as telas de bateria, prazo, bairro e lacre; a autorização e a retirada autorizada; a violação e o fechamento do lacre; a abertura do ciclo e a recusa de encerramento sem NF de retorno; a rede desligada e religada; e o nível da bateria variando até "BAIXA". Fonte: vídeo do grupo, Sprint 2.*

A case serve à demonstração: não foi ensaiada quanto à fixação no equipamento, poeira, umidade ou impacto, e não substitui o invólucro do dispositivo de campo, cujo critério está no RNF08.4.

#### Casos planejados para a próxima sprint

Os casos abaixo estão **PLANEJADOS** e **NÃO EXECUTADOS**; nenhuma linha é resultado de teste. Os CT24 a CT34 (energia, hardware e comunicação, do [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md)) e os CT-F28 e CT-F29 também seguem planejados, porque dependem de plataforma, comunicação, suspensão no firmware, módulo GNSS definitivo, fixação e medições que ainda não existem.

| CT | Caso | Pré-condição | Procedimento de teste | Resultado esperado | Observações |
|---|---|---|---|---|---|
| CT67 | Sem fix e sem rede | Rede desligada | Bloquear o sinal; restaurar e religar a rede | `GNSS_SEM_FIX` na fila; `GNSS_RECUPERADO`; fila zera | Relação com o CT26 |
| CT68 | Corte durante a gravação | Evento recém-gerado | Cortar o USB logo depois do evento e religar | Fila e contexto consistentes | Só entra se for repetível; relação com o CT29 |

### 3.4.3. Protótipo do Projeto com MQTT e I2C (sprint 3)	

O protótipo da seção 3.4.2 passa a se comunicar por MQTT: publica o estado e os eventos do lacre num broker e recebe comandos do dashboard e do MQTT Explorer. O LCD 16x2 continua no barramento I2C, e a Serial segue disponível para diagnóstico.

#### Exceções ao enunciado

Dois itens pedidos no enunciado não foram adicionados ao protótipo: os dois LEDs informacionais e o capacitor do debounce por hardware. A tabela explica por quê, o que cumpre o papel de cada um e onde está a evidência.

| Item do enunciado | O que o protótipo faz | Justificativa | Evidência |
|---|---|---|---|
| 2 LEDs informacionais | Nenhum LED. A violação aparece no LCD ("VIOLACAO registrada") e no buzzer; o LED vermelho do GPIO13 da seção 3.4.2 foi retirado da placa e do firmware. | O LCD já cumpre o papel dos LEDs: mostra em texto todos os estados (lacre, bateria, ciclo e posição), e um LED só repetiria essa informação. Além disso, cada LED aceso gasta energia, e o dispositivo precisa durar com bateria todo o período em que o equipamento fica fora (RNF02). | CT71 (violação no LCD e no buzzer, sem LED) |
| Capacitor (debounce por hardware) | Debounce por firmware: o botão só conta quando o nível fica estável por `ButtonDebounceMs` (50 ms), em `updateButton()`, e o lacre por `SealDebounceMs` (60 ms), em `seal_settle()`. As constantes ficam em [`Config`](../src/firmware/include/config.h). | O firmware já filtra o repique do contato, inclusive pulsos curtos de 20 e 40 ms, como mostram os ensaios da seção 3.4.2. Um capacitor por botão somaria componentes sem mudar o resultado. | CT61 e CT65 (seção 3.4.2) |

O botão com debounce continua no protótipo: é o AVANÇAR (GPIO25), que troca as telas do LCD.

#### Montagem

Os casos de teste da 3.4.3 rodam em duas montagens da bancada. Elas usam os mesmos componentes da seção 3.4.2 (ESP32 DevKitC, LCD 16x2 com módulo I2C, módulo GNSS GY-GPS6MV2, buzzer, botões e potenciômetro da bateria), alimentados pelo USB, e mudam o conjunto de botões e os pinos:

- **Protótipo de 3 botões** (ambiente `bancada-3botoes`): só os botões ON/OFF, AVANÇAR e VOLTAR. O lacre, a rede, a autorização e o ciclo são simulados pelos comandos MQTT do dashboard (`lacre`, `rede`, `autorizar` e `ciclo_iniciar`). É a montagem dos CT70 a CT83.
- **Montagem alternada** (ambiente `bancada-alternada`): protótipo completo, com as chaves do lacre e da rede e os botões de autorizar e de ciclo, e com os pinos espaçados para facilitar a fiação na protoboard.

**Protótipo de 3 botões**

| Função | GPIO | Observação |
|---|---|---|
| ON/OFF | 19 | liga e desliga logicamente o dispositivo (segurar 3 s) |
| AVANÇAR | 25 | troca a tela do LCD |
| VOLTAR | 4 | volta a tela do LCD |
| Bateria (ADC) | 34 | extremos do potenciômetro em 3V3 e GND |
| Buzzer | 13 | positivo no GPIO e negativo no GND |
| LCD I2C (SDA / SCL) | 21 / 22 | VCC no 5 V e GND comum |
| GNSS | 36 (RX do ESP32) e 17 (TX do ESP32) | TX do módulo no GPIO36 e RX do módulo no GPIO17; alimentação de 5 V |

<table>
<tr>
<td align="center" valign="top" width="45%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/prototipo3Botoes.jpg"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/prototipo3Botoes.jpg" alt="Protótipo de 3 botões montado na protoboard, visto de cima" width="100%"></a><br><em>Figura 3.4.3-1 — Protótipo de 3 botões montado na protoboard, visto de cima, com o ESP32, o LCD, o GNSS, os botões, o buzzer e o potenciômetro ligados. O LCD mostra a tela da NF da remessa. Fonte: foto do grupo, 19/11/2026.</em></td>
<td align="center" valign="top" width="55%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/diagramaWokwi3Botoes.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/diagramaWokwi3Botoes.png" alt="Diagrama do protótipo de 3 botões no Wokwi" width="100%"></a><br><em>Figura 3.4.3-2 — Diagrama do protótipo de 3 botões no Wokwi, com os GPIO da tabela acima (VOLTAR no 4, buzzer no 13 e SCL no 22). O chip do GNSS simulado só existe no Wokwi local e não aparece nesta captura do Wokwi online. Fonte: captura do simulador Wokwi, 15/11/2026.</em></td>
</tr>
</table>

**O que mudou desde a 3.4.2:**

- o LCD ganhou uma sexta tela, "Conexão" (depois da tela do lacre), com o estado do MQTT (`MQTT: conectado` ou `MQTT: sem sinal`) e a quantidade de eventos na fila;
- entraram a montagem de 3 botões e a montagem alternada;
- o LED de violação foi retirado (ver "Exceções ao enunciado");
- o Wi-Fi e o MQTT são configurados pelo `src/firmware/include/secrets.h`; no boot, o dispositivo conecta ao Wi-Fi de 2,4 GHz e depois ao broker.

Duas observações de montagem: o USB do notebook pode não sustentar o pico de corrente do rádio com o GNSS ligado (*brownout* em loop; ver Resultados), e o contato do conector de 4 vias do módulo GNSS é frágil.

<details>
<summary>Pinos da montagem alternada</summary>

| Função | GPIO | Observação |
|---|---|---|
| LCD I2C (SDA / SCL) | 21 / 23 | VCC no 5 V (VIN) e GND comum |
| GNSS (RX do ESP32) | 36 | UART; alimentação de 5 V |
| ON/OFF | 19 | chave que liga e desliga logicamente o dispositivo |
| AVANÇAR | 25 | troca a tela do LCD |
| VOLTAR | 32 | volta a tela do LCD |
| AUTORIZAR | 15 | pino de boot: não segurar ao ligar |
| CICLO | 5 | pino de boot: não segurar ao ligar |
| REDE (simulação) | 16 | chave que simula a falta de rede |
| Lacre | 27 | chave que simula o lacre |
| Bateria (ADC) | 34 | leitura do potenciômetro |
| Buzzer | 12 | o GPIO12 não pode ser puxado a 3,3 V no boot |

</details>

**Modo de energia.** O firmware tem dois modos, escolhidos pelo ambiente do PlatformIO: o **normal/bancada** (`bancada-3botoes`), com tudo sempre ligado, e o **economia** (`economia-3botoes` e `economia-3botoes-diario`), em que o ESP32 dorme entre janelas, liga Wi-Fi/MQTT somente dentro da janela, publica o status e a fila e volta a dormir. O software também prevê comandar a alimentação do GNSS, mas nem a montagem em protoboard nem a placa v17 — já soldada e conferida pino a pino com multímetro, com o GNSS ainda não testado — têm a chave externa exigida por `GNSS_POWER_PIN`; o GNSS permanece alimentado durante o deep sleep. O J7 da v17 disponibiliza o lacre no GPIO27, mas essa ligação também não foi ensaiada e os ambientes atuais de economia ainda usam `SEAL_INPUT_ENABLED=0`, acordando apenas pelo timer. Um comando retido `posicao` em `cmd` pede a melhor posição disponível na janela seguinte. Os CT24 a CT34 do [planejamento de energia e GNSS](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/planejamento-energia-gnss.md) continuam planejados. A [auditoria técnica do modo economia](outros/3-desenvolvimento-resultados/3.4.1-prototipo-wokwi/auditoria-modo-economia.md) conclui que o fluxo de software está implementado, mas o conjunto **precisa de ajustes e validação física**: não houve ensaio de economia na placa nem medição de corrente, e a autonomia permanece sem comprovação.

#### Comunicação MQTT

**Plataforma.** O broker é o **EMQX Cloud Serverless**, com TLS na porta 8883, usuário e senha, escolhido pelo grupo porque funciona fora da rede do Inteli, aceita WebSocket seguro (para o dashboard) e foi testado com o ESP32. Para desenvolvimento há um **EMQX 5.8.9 local no Docker** (`src/broker/emqx`), na porta 1883, sem TLS nem login, que só deve receber dados fictícios. O firmware usa a biblioteca PubSubClient, com a CA pública do EMQX embutida (`src/firmware/include/mqtt_ca_emqx.h`). As credenciais ficam só no `src/firmware/include/secrets.h` de cada pessoa, que o Git ignora; nunca vão para o repositório, para prints ou para a documentação. A cota do plano gratuito do EMQX é limitada, e por isso o `status` não sai a cada heartbeat.

**Tópicos.** Todo tópico começa com o prefixo `guaratracking/<device_id>/` (no protótipo, `<device_id>` é o `MQTT_DEVICE_ID` do `secrets.h`; o padrão é `prototipo-001`). Tudo usa **QoS 0**. O dashboard **assina** `status`, `evento`, `online` e `cmd/resposta`, e **publica** em `cmd`. O broker recusa assinar `#` e `$SYS/#`.

| Tópico | Quem publica | Retido | O que vem nele |
|---|---|---|---|
| `status` | dispositivo | sim | Retrato do estado atual (lacre, bateria, ciclo, NF, fila). No modo normal, sai ao conectar, a cada 60 s e após mudança relevante; no modo economia, sai em cada janela |
| `evento` | dispositivo | não | Um JSON por acontecimento (violação, ciclo, autorização, bateria, GNSS, energia). É o mesmo JSON que sai na Serial |
| `online` | dispositivo / broker | sim | Texto puro: `online` ao conectar; `offline` é publicado antes do deep sleep ou pelo Last Will quando a conexão cai de forma anormal |
| `cmd` | dashboard | `posicao` em economia e `cercas` | O comando a executar, em JSON. Em economia, `posicao` deve ser retido para chegar na próxima janela; `cercas` é sempre retido |
| `cmd/resposta` | dispositivo | não | O resultado de **cada** comando, em JSON |

**Retido** quer dizer que o broker guarda a última mensagem e a entrega a quem assinar depois. Por isso o dashboard já abre com o `status` e o `online` mais recentes. No modo economia, `posicao` fica retido em `cmd` até ser tratado; o firmware tenta publicar um payload vazio para apagar o retido e repete a tentativa enquanto o cliente MQTT recusar o envio. Como o transporte usa QoS 0, o retorno de `mqtt.publish()` não confirma persistência no broker. O `evento` e a `cmd/resposta` **não** são guardados: quem não estava assinando na hora perde a mensagem.

**Comando `cercas` (Sprint 5, RN26).** O painel, no modo dados reais, publica retido em `cmd` as cercas e o estado da viagem. Cada cerca vai como texto `lat,lon,raio_m`; a cerca em polígono vira o círculo que a envolve. O raio aceito vai de 10 a 50.000 m. Vai uma cerca de usina por vez: com várias cadastradas, a mais próxima da posição do ativo na saída, mantida até o fim da volta. `viagem` é opcional: quando ausente, vale o que estava gravado (sem valor anterior, `false`). O comando substitui o que estava gravado; sem `usina` e sem `oficina`, apaga as cercas.

```json
{"id":"c1","acao":"cercas","usina":"-23.555700,-46.729300,500","oficina":"-23.556600,-46.730900,300","viagem":true}
```

A placa grava na NVS e responde em `cmd/resposta` com `cercas` (quantas) e `viagem`, ou com o erro `cerca_invalida`, `viagem_invalida` ou `persistencia_falhou`. Fora do modo economia, a placa não grava nada e responde com `ignorado`. Como o tópico guarda uma só mensagem retida, outro comando retido substitui o `cercas`.

**Exemplo de um comando do começo ao fim.**

```text
1. dashboard    → cmd           {"id":"10","acao":"lacre","valor":"aberto"}
2. dispositivo  → cmd/resposta  {"id":"10","acao":"lacre","ok":true}
3. dispositivo  → evento        {"type":"VIOLACAO_LACRE","critico":true,...}
4. dispositivo  → status        {"lacre":"violado",...}          (retido)
```

![MQTT Explorer com online e status](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct70ExplorerOnlineStatus3Botoes.png)

*Figura 3.4.3-3 — MQTT Explorer assinando `guaratracking/#`, com `online` e o `status` retidos logo depois de ligar o protótipo. Fonte: captura do MQTT Explorer, 15/11/2026.*

<details>
<summary>Referência do protocolo: comandos, respostas, erros, <code>status</code> e eventos</summary>

**Anatomia de um comando (tópico `cmd`)**

O comando é um JSON plano (sem objetos dentro de objetos), de até **256 bytes**, sem a barra invertida `\`. A ordem dos campos não importa, e campos que o firmware não conhece são ignorados.

```json
{"id":"a1","acao":"rede","valor":"desligada","segundos":120}
```

| Campo | Tipo | Obrigatório | Para que serve | Limites e regras |
|---|---|---|---|---|
| `id` | texto | recomendado | Etiqueta do pedido. O dispositivo a devolve igual na resposta, para o dashboard saber **qual** comando foi respondido | até 32 caracteres. Use um valor novo a cada envio (um contador ou um sufixo aleatório) |
| `acao` | texto | **sim** | O que fazer. É o nome do comando (lista abaixo) | até 24 caracteres; só os nomes da lista |
| `valor` | texto | só em `lacre`, `rede` e `remessa` | O argumento do comando: `aberto` ou `fechado` (`lacre`), `ligada` ou `desligada` (`rede`) e o número da NF (`remessa`) | até 24 caracteres |
| `segundos` | número inteiro | só em `rede` com `desligada` | Por quanto tempo a rede simulada fica desligada. Depois disso ela volta sozinha | de 1 a 3600, sem aspas |

**Todos os comandos, prontos para copiar**

No protótipo de 3 botões, `lacre` é uma simulação enviada pelo dashboard; não existe um botão físico de lacre. Os comandos de rede simulada e desligamento (`rede`, `ligar` e `desligar`) usam os controles de bancada. Com o dispositivo desligado, **só** `ligar` é aceito.

**Tela e energia**

| Comando (JSON) | O que faz | Efeito que o dashboard enxerga | Erros possíveis |
|---|---|---|---|
| `{"id":"1","acao":"avancar"}` | Vai para a tela seguinte do LCD e acende o visor (como o botão AVANÇAR) | só a resposta; nenhum evento | `dispositivo_desligado` |
| `{"id":"2","acao":"voltar"}` | Volta uma tela do LCD e acende o visor (como o botão VOLTAR) | só a resposta; nenhum evento | `dispositivo_desligado` |
| `{"id":"3","acao":"desligar"}` | Desliga logicamente: o LCD apaga, mas a placa continua ouvindo o `cmd` | evento `DISPOSITIVO_DESLIGADO` | `somente_modo_botoes` |
| `{"id":"4","acao":"ligar"}` | Liga de novo o dispositivo | evento `STATUS` | `somente_modo_botoes` |
| `{"id":"p1","acao":"posicao"}` | Responde com a melhor posição disponível; no modo economia deve ser publicado como retido | resposta com `posicao` igual a `atual`, `historica` ou `ausente` | `dispositivo_desligado` |

**Ciclo, autorização e NF**

| Comando (JSON) | O que faz | Efeito que o dashboard enxerga | Erros possíveis |
|---|---|---|---|
| `{"id":"5","acao":"ciclo_iniciar"}` (ou `"acao":"vincular"`) | Abre o ciclo de remessa (como segurar CICLO por 3 s sem ciclo ativo) | evento `CICLO_INICIADO`; `status.ciclo_ativo` vira `true` | `ciclo_ativo` |
| `{"id":"6","acao":"remessa","valor":"NF-000123"}` | Registra o **número da NF de remessa** do ciclo ativo (RN02). O LCD mostra "NF registrada" | `status.nf` passa a trazer o número | `sem_ciclo_ativo`, `nf_invalida` |
| `{"id":"7","acao":"nf_retorno"}` | Lança a **NF de retorno**, que libera o encerramento (RN11). Vale **uma vez por ciclo** | evento `NF_RETORNO_LANCADA` | `sem_ciclo_ativo`, `nf_ja_lancada` |
| `{"id":"8","acao":"autorizar"}` | Registra a autorização de retirada, válida por 3 dias (RN06) | evento `AUTORIZACAO_REGISTRADA` | `dispositivo_desligado` |
| `{"id":"9","acao":"ciclo_encerrar"}` | Encerra o ciclo. Exige **lacre fechado** e **NF de retorno** lançada | evento `CICLO_ENCERRADO`; `status.ciclo_ativo` vira `false` | `sem_ciclo_ativo`, `encerramento_recusado` (e o evento `ENCERRAMENTO_RECUSADO` com o `motivo`) |

**Simulações da bancada**

| Comando (JSON) | O que faz | Efeito que o dashboard enxerga | Erros possíveis |
|---|---|---|---|
| `{"id":"10","acao":"lacre","valor":"aberto"}` | Simula a **abertura** do lacre | sem autorização vigente: evento `VIOLACAO_LACRE` (crítico), `status.lacre` vira `violado` e o buzzer toca; com autorização: `RETIRADA_AUTORIZADA` | `lacre_ja_aberto`, `valor_invalido`, `somente_modo_botoes` |
| `{"id":"11","acao":"lacre","valor":"fechado"}` | Simula o **fechamento** do lacre | evento `LACRE_FECHADO` (depois de violação) ou `LACRE_REAPLICADO` (depois de retirada autorizada) | `lacre_ja_fechado`, `valor_invalido`, `somente_modo_botoes` |
| `{"id":"12","acao":"rede","valor":"desligada","segundos":60}` | Tira a rede simulada por 60 s: os eventos ficam na fila e saem sozinhos quando a rede volta | `status.fila` sobe; no fim do prazo os eventos chegam em ordem | `segundos_invalido`, `valor_invalido`, `somente_modo_botoes` |
| `{"id":"13","acao":"rede","valor":"ligada"}` | Religa a rede simulada na hora e cancela o prazo | a fila é enviada | `valor_invalido`, `somente_modo_botoes` |

**Atenção:** com a rede desligada o broker **não entrega** comandos ao dispositivo. Por isso o `segundos` é obrigatório: é ele que faz a rede voltar.

**A resposta (tópico `cmd/resposta`)**

Cada comando validado gera uma resposta lógica, mesmo quando é recusado. Se a publicação falhar,
o mesmo JSON fica salvo para reenvio; por isso o dashboard correlaciona e deduplica pelo `id`.

```json
{"id":"10","acao":"lacre","ok":true}
{"id":"10","acao":"lacre","ok":false,"erro":"lacre_ja_aberto"}
```

| Campo | Tipo | Quando aparece | Significado |
|---|---|---|---|
| `id` | texto | sempre | O mesmo `id` do pedido. Vazio se o JSON era ilegível |
| `acao` | texto | sempre | A mesma `acao` do pedido. Vazia se não deu para lê-la |
| `ok` | verdadeiro/falso | sempre | `true` = o comando foi **aceito, executado e, quando altera o contexto, persistido**; o efeito aparece depois em `evento` e `status`. `false` = não há sucesso confirmado; consulte `erro`, `status` e `evento` |
| `erro` | texto | só quando `ok` é `false` | O motivo da recusa ou a indicação de persistência pendente, conforme a tabela abaixo |
| `pendente` | verdadeiro | quando a NVS falha após a ação | A ação ocorreu em RAM e o firmware continuará tentando salvar; não repetir o comando |
| `motivo` | texto | encerramento recusado com ciclo ativo | Distingue `lacre_aberto` de `nf_retorno_ausente` |
| `janela_dias` | inteiro | autorização aceita | Duração da autorização segundo a RN06 |
| `valida_ate_ms` | inteiro | autorização aceita | Limite no relógio acumulado do dispositivo; não é uma data UTC |
| `posicao` | texto | comando `posicao` aceito | `atual`, `historica` ou `ausente` |
| `latitude` / `longitude` | número ou nulo | comando `posicao` | Coordenadas atuais ou históricas; `null` quando ausentes |
| `idade_s` | inteiro ou nulo | comando `posicao` | Idade da posição atual; `null` para posição histórica sem horário confiável ou posição ausente |

| `erro` | O que aconteceu |
|---|---|
| `json_vazio` | O corpo da mensagem tinha 0 bytes |
| `json_invalido` | O objeto está incompleto, tem sintaxe inválida, chave repetida, conteúdo depois do `}` ou estrutura fora do contrato plano |
| `payload_grande` | Mais de 256 bytes |
| `acao_ausente` | Não há o campo `acao`, ou o JSON está ilegível |
| `acao_desconhecida` | O nome da `acao` não está na lista |
| `dispositivo_desligado` | Qualquer comando, exceto `ligar`, com o dispositivo desligado |
| `somente_modo_botoes` | `ligar`, `desligar`, `lacre` ou `rede` fora do modo com chaves |
| `valor_invalido` | O `valor` não é um dos aceitos (`aberto`/`fechado`, `ligada`/`desligada`) |
| `lacre_ja_aberto` / `lacre_ja_fechado` | O lacre já está no estado pedido |
| `lacre_fisico` | `lacre` com o anel ligado ao GPIO27 (ambiente `bancada-3botoes-anel`): o estado vem do anel, não do comando |
| `segundos_invalido` | `rede` `desligada` sem `segundos`, ou fora de 1 a 3600 |
| `ciclo_ativo` | `ciclo_iniciar` com um ciclo em andamento (RN01) |
| `sem_ciclo_ativo` | `ciclo_encerrar`, `remessa` ou `nf_retorno` sem ciclo ativo |
| `nf_invalida` | `remessa` sem `valor`, com mais de 15 caracteres ou com caractere fora de letras, dígitos, `-`, `.` e `/` |
| `nf_ja_lancada` | `nf_retorno` quando a NF de retorno deste ciclo já foi lançada |
| `encerramento_recusado` | `ciclo_encerrar` com lacre aberto ou sem NF de retorno |
| `persistencia_pendente` | A ação ocorreu em RAM, mas a NVS falhou; vem com `pendente:true` e não deve ser repetida |
| `resposta_anterior_pendente` | A ação nova não foi executada porque o reenvio de uma resposta anterior ainda falhou |
| `fila_respostas_cheia` | As quatro vagas regulares estavam ocupadas; a ação nova não foi executada e sua recusa usou a vaga reservada |

O JSON inteiro é validado antes da execução, inclusive contra chaves repetidas. Para uma ação que
muda ciclo, NF, lacre ou autorização, o novo contexto é salvo antes de qualquer `ok:true` ser
publicado ou guardado para reenvio. Se a NVS falhar depois de a ação alterar a RAM ou emitir
eventos, a resposta é `persistencia_pendente`, com `pendente:true`; o `loop` continua tentando
salvar e o dashboard não repete o comando. Se `mqtt.publish()` falhar, a resposta completa entra
em uma outbox copy-on-write com dois snapshots, geração e checksum. Durante a remoção, uma falha
parcial conserva o último snapshot válido, podendo repetir a resposta enviada, mas sem apagar as
respostas posteriores que já estavam duráveis. Há quatro vagas
regulares e uma reservada para `fila_respostas_cheia`; enquanto houver pendências, o firmware
prioriza o reenvio e suspende a leitura de outro comando. Como `cmd/resposta` usa QoS 0, o
dashboard mantém timeout, deduplica pelo `id` e consulta `status`/`evento` antes de repetir uma
ação que altera estado.

**O `status` (retido)**

Um retrato do dispositivo, para o dashboard desenhar o estado atual sem esperar um evento.

```json
{"device_id":"prototipo-001","lacre":"integro","bateria_pct":68,"ciclo_ativo":false,"nf":"","dias_fora":0,"gnss_fix":false,"latitude":-16.686900,"longitude":-49.264800,"gnss_idade_s":184,"fila":0,"modo":"economia","janela_s":86400}
```

| Campo | Tipo | Significado |
|---|---|---|
| `device_id` | texto | Qual dispositivo é (o mesmo `<device_id>` do tópico) |
| `lacre` | texto | `integro`, `violado` ou `indeterminado` (enquanto há autorização de retirada vigente) |
| `bateria_pct` | inteiro 0 a 100 ou `null` | Nível da bateria (no protótipo, o potenciômetro); `null` quando o firmware não lê a bateria (ambientes `bancada-3botoes` e `economia-3botoes`, em que o GPIO34 fica sem potenciômetro; para ler o potenciômetro, gravar o `bancada-3botoes-pot`) |
| `ciclo_ativo` | verdadeiro/falso | Há um ciclo de remessa em andamento |
| `nf` | texto | Número da NF de remessa do ciclo; vazio (`""`) se não foi informada |
| `dias_fora` | inteiro | Dias fora, contados desde a remessa (no demo, 1 s = 1 dia) |
| `gnss_fix` | verdadeiro/falso | O GNSS tem posição válida agora |
| `latitude`, `longitude` | número ou `null` | Última posição válida, em graus decimais. Sem fix desde que o dispositivo ligou ou acordou, vai o ponto salvo antes; `null` se não há nenhum |
| `gnss_idade_s` | inteiro ou `null` | Segundos desde essa posição. `null` quando a posição é o ponto salvo antes de reiniciar ou dormir, cuja idade o dispositivo não conhece, ou quando não há posição. Sem fix agora (`gnss_fix` falso), a posição é antiga e o dashboard deve mostrá-la como "última posição há X", nunca como atual (RN08) |
| `fila` | inteiro | Quantos eventos estão guardados esperando a conexão (RN09). Como a fila sai **antes** de o `status` ser publicado, quase sempre chega `0` |
| `modo` | texto | Presente no modo economia, com o valor `economia` |
| `janela_s` | inteiro | Presente no modo economia; intervalo até a próxima janela periódica (com a RN26, o que vale para a zona atual) |
| `zona` | texto | Presente no modo economia com cercas gravadas e viagem em andamento: `perto`, `transito` ou `longe` (RN26) |

`modo` e `janela_s` permitem ao dashboard contextualizar o `offline` esperado entre janelas. Eles descrevem a configuração, mas não provam sozinhos que toda ausência de conexão é sono normal; se o dispositivo não voltar dentro da janela esperada, a ausência continua sendo tratada como falta de comunicação.

**Os eventos (tópico `evento`)**

Um JSON por acontecimento. Todos começam com os mesmos campos:

```json
{"device_id":"prototipo-001","type":"VIOLACAO_LACRE","uptime_ms":146531,"clock":"uptime_only","demo":true,"seal":"violated","battery_sim_pct":68,"wifi_connected":true,"network_sim_available":true,"ciclo_id":1,"ciclo_ativo":false,"dias_fora":0,"dia_ocorrencia":146,"atraso":false,"permanencia":false,"critico":true}
```

| Campo | Tipo | Significado |
|---|---|---|
| `device_id` | texto | Qual dispositivo gerou o evento |
| `type` | texto | **O tipo do evento** (tabela abaixo). É por ele que o dashboard decide o que mostrar |
| `uptime_ms` | inteiro | Milissegundos desde que a placa ligou. Serve para **ordenar** eventos; não é data nem hora real |
| `clock` | texto | `uptime_only`: o dispositivo ainda não tem data e hora reais |
| `demo` | verdadeiro/falso | `true` quando o relógio do ciclo está acelerado (1 s = 1 dia) |
| `seal` | texto | `intact` ou `violated` |
| `battery_sim_pct` | inteiro | Bateria no momento |
| `wifi_connected` | verdadeiro/falso | O Wi-Fi estava conectado |
| `network_sim_available` | verdadeiro/falso | A rede simulada estava ligada |
| `ciclo_id` | inteiro | Número do ciclo (1, 2, 3...) |
| `ciclo_ativo` | verdadeiro/falso | Havia ciclo em andamento |
| `dias_fora` | inteiro | Dias fora no momento |
| `dia_ocorrencia` | inteiro | Dia do relógio em que o evento aconteceu |
| `atraso` | verdadeiro/falso | O ciclo já passou do prazo (RN04) |
| `permanencia` | verdadeiro/falso | O ciclo passou do limiar de permanência (RN04) |
| `critico` | verdadeiro/falso | `true` nos eventos que pedem aviso imediato (violação do lacre) |

| `type` | Quando acontece | Campos a mais |
|---|---|---|
| `VIOLACAO_LACRE` | Lacre aberto sem autorização vigente (RN05) | — |
| `VIOLACAO_LACRE_RESUMO` | Violações que não couberam na fila cheia, somadas | `quantidade` e primeira/última ocorrência |
| `LACRE_FECHADO` | Lacre fechado depois de uma violação | — |
| `RETIRADA_AUTORIZADA` | Lacre aberto com autorização vigente (RN06) | — |
| `LACRE_REAPLICADO` | Lacre fechado depois de uma retirada autorizada | — |
| `AUTORIZACAO_REGISTRADA` | Autorização de retirada registrada | — |
| `CICLO_INICIADO` | Ciclo aberto | — |
| `CICLO_ENCERRADO` | Ciclo encerrado | `ciclos_encerrados` |
| `ENCERRAMENTO_RECUSADO` | Pedido de encerrar recusado | `motivo`: `sem_ciclo_ativo`, `lacre_aberto` ou `nf_retorno_ausente` |
| `VINCULO_RECUSADO` | Pedido de abrir ciclo com um ciclo ativo | `motivo`: `ciclo_ativo` |
| `NF_RETORNO_LANCADA` | NF de retorno lançada | — |
| `ALERTA_ATRASO` | O ciclo passou do prazo (uma vez por ciclo) | — |
| `ALERTA_PERMANENCIA` | O ciclo passou do limiar de permanência (uma vez por ciclo) | — |
| `LIMIAR_ALTERADO` | Limiar de permanência alterado | `limiar_dias` |
| `STATUS_SEMANAL` | Status periódico do ciclo (a cada 7 dias por padrão, RN07) | — |
| `STATUS` | Dispositivo ligado ou religado | `contexto_restaurado` |
| `BATERIA_BAIXA` | Bateria abaixo de 20% (RN10) | — |
| `SENSOR_BATERIA_FALHA` | Leitura zero da bateria: falha do sensor, não bateria vazia | `bateria_pct=null` no status |
| `GNSS_SEM_FIX` | Perdeu a posição GNSS (RN22) | `motivo` (`sem_fix`, `sem_dados` ou `sinal_fraco`) e `satelites` |
| `GNSS_RECUPERADO` | A posição GNSS voltou | — |
| `DISPOSITIVO_DESLIGADO` | Dispositivo desligado logicamente | — |

**Dicas para quem for integrar o dashboard**
- Assine `status`, `evento`, `online` e `cmd/resposta` **antes** de publicar o primeiro comando, para não perder a resposta.
- Gere um `id` novo a cada comando e case a resposta pelo `id`. Como o QoS é 0, a mensagem pode se perder; vale um tempo de espera (por exemplo 5 s) antes de tentar de novo.
- Trate o `status` como o retrato atual e o `evento` como o histórico; o `online` diz se o dispositivo está presente (`offline` chega em até cerca de 45 s depois de a energia cair).
- O dashboard roda no navegador e usa MQTT por WebSocket (`ws://<broker>:8083/mqtt` no broker local de desenvolvimento; com o EMQX Cloud, o dashboard usou WebSocket seguro (WSS) no ensaio de 18/11/2026, descrito em "Dashboard"). Usuário e senha do broker nunca entram no repositório.

</details>

<details>
<summary>Como reproduzir os ensaios no MQTT Explorer</summary>

**Pré-requisitos.** Wi-Fi de **2,4 GHz** (o ESP32 não usa 5 GHz), sem login por navegador e com a porta **8883** liberada; a rede do Inteli provavelmente não serve, e o hotspot do celular costuma servir. Cada placa precisa de `MQTT_CLIENT_ID` e `MQTT_DEVICE_ID` próprios no `secrets.h`, senão duas placas se derrubam no mesmo broker. Os pinos 12, 5 e 15 são pinos de boot: não segurar CICLO nem AUTORIZAR ao ligar.

**Como acompanhar no MQTT Explorer.**

1. Instalar o MQTT Explorer (mqtt-explorer.com) e criar uma conexão com o host do deployment, porta 8883, TLS ligado, e o usuário e a senha MQTT do deployment (criados em *Access Control* no EMQX, e não o e-mail da conta; com o e-mail, o firmware recebe `estado=5`, não autorizado).
2. Em *Advanced*, retirar `#` e `$SYS/#` da lista de assinaturas e assinar `guaratracking/#`; o EMQX recusa a assinatura de `#`.
3. Ligar o protótipo: devem aparecer `online = online` e o `status` retidos, e o LCD mostra "MQTT ok / TLS" por 2 s.
4. Para enviar um comando, publicar em `guaratracking/<device_id>/cmd` um JSON como os acima, com texto no corpo (um Publish sem texto chega vazio e recebe `json_vazio`), e ler a resposta em `cmd/resposta`.

</details>

#### Dashboard

O dashboard é a interface web do sistema. Ele assina `status`, `evento`, `online` e `cmd/resposta` e publica em `cmd`, sempre sob `guaratracking/<device_id>/`, pelo mesmo broker do ESP32. Uma chave no topo alterna entre **Demonstração**, com dados fictícios para apresentar ao parceiro, e **Dispositivo real**, que lê a telemetria e envia os comandos ao protótipo pelo MQTT.

O menu muda conforme a persona: Geraldo (PCM) vê o painel, os novos envios, as trajetórias dos ativos, o calendário de prazos e onde os ativos estão; Clarice (Fiscal) vê as pendências, os prazos fiscais e a consulta de ativo; Izidio (Logística) vê os gargalos, o transporte e as oficinas. As telas técnicas da TAG (equipamentos, alertas, ciclos e retornos, dispositivos e relatórios) ficam num grupo à parte.

As figuras abaixo são do ensaio de 18/11/2026, com o protótipo de 3 botões ligado ao EMQX Cloud (TLS no ESP32 e WebSocket seguro no dashboard).

<table>
<tr>
<td align="center" valign="top" width="34%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131PrototipoDashboardBateria.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131PrototipoDashboardBateria.png" alt="Protótipo e dashboard mostrando a mesma bateria de 32%" width="100%"></a><br><em>Figura 3.4.3-4 — Protótipo e dashboard lado a lado: o potenciômetro em 32% aparece no LCD ("Bateria: 32% normal") e no quadro de bateria do dashboard. Fonte: foto do grupo, 18/11/2026.</em></td>
<td align="center" valign="top" width="66%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131DashboardEstadoFisico.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131DashboardEstadoFisico.png" alt="Tela do equipamento no modo MQTT com o ESP32 físico" width="100%"></a><br><em>Figura 3.4.3-5 — Tela do equipamento no modo "MQTT · ESP32 físico": lacre íntegro, bateria em 32%, conexão com o broker e fila local em 0/8, com o horário do último contato. Fonte: captura do dashboard, 18/11/2026.</em></td>
</tr>
</table>

<table>
<tr>
<td align="center" valign="top" width="50%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131CmdAbrirCiclo.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131CmdAbrirCiclo.png" alt="Comando Abrir ciclo executado pelo ESP32" width="100%"></a><br><em>Figura 3.4.3-6 — Comando "Abrir ciclo" enviado pelo dashboard, com as três etapas registradas: criado, publicado no broker e executado pelo ESP32, a partir da resposta em <code>cmd/resposta</code>. Fonte: captura do dashboard, 18/11/2026.</em></td>
<td align="center" valign="top" width="50%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131DashboardOfflineLwt.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131DashboardOfflineLwt.png" alt="Quadro de comunicação com conexão perdida pelo LWT" width="100%"></a><br><em>Figura 3.4.3-7 — Depois de tirar o USB do protótipo, o quadro de comunicação passa a "Conexão perdida (LWT)", pela mensagem <code>offline</code> que o broker publica em <code>online</code>. Fonte: captura do dashboard, 18/11/2026.</em></td>
</tr>
</table>

**Limitações.** Neste ensaio, o firmware ainda não publicava coordenadas no MQTT, então o mapa no modo "Dispositivo real" não era evidência de GNSS físico; a posição do ESP32 físico foi ensaiada depois, no CT92 e no CT93 (seção 3.4.4). O estado recebido fica só na memória do navegador: não há backend, autenticação de usuários nem histórico persistido. As telas por persona usam dados de demonstração. O ensaio também não executou a abertura física do lacre dentro e fora da janela de autorização (planejada como CT88, para a placa v19).

#### Casos de teste

Condições comuns: firmware `bancada-3botoes` (protótipo de 3 botões), alimentação USB estável, Serial a 115200 baud, Wi-Fi de 2,4 GHz com a porta 8883 liberada, EMQX Cloud no ar, `secrets.h` preenchido com nomes únicos e MQTT Explorer assinando `guaratracking/#`. Os CT70 em diante não alteram os CTs anteriores.

Os casos cobrem o acompanhamento remoto por Geraldo (P1-C2: CT70, CT74 e CT78), a violação e a retirada autorizada do lacre (P1-C3: CT71, CT75 e CT85), falhas de comunicação e de comando que não podem se passar por estado normal (P1-C4: CT72, CT73, CT76 e CT77) e o ciclo com as NF de remessa e de retorno acompanhado por Clarice (P2-C2: CT83 e CT84). A coluna "RF / RN" indica os requisitos funcionais e as regras de negócio de cada caso, da seção 3.3.

| CT | RF / RN | Configuração do ambiente | Ação do usuário | Resposta esperada do sistema |
|---|---|---|---|---|
| CT70 | RF008, RF009 | Broker no ar; dispositivo sem energia | Ligar o protótipo | O LCD mostra "MQTT ok" por 2 s; o broker recebe `online = online` e o `status` retidos |
| CT71 | RF006, RF009, RF032; RN05 | CT70 aprovado; lacre fechado | Abrir o lacre por comando (`lacre` `aberto`, sem autorização vigente) | O evento `VIOLACAO_LACRE` chega em `evento` no mesmo segundo; o `status` retido passa a mostrar o lacre violado; o LCD mostra "VIOLACAO registrada" e o buzzer toca |
| CT72 | RF008, RF010; RN09 | CT70 aprovado; fila zerada | Desligar o Wi-Fi ou o broker, gerar eventos, restabelecer | A tela de conexão do LCD mostra `MQTT: sem sinal` e a fila subindo; ao voltar, os eventos chegam ao broker na ordem em que ocorreram e a fila zera (RN09) |
| CT73 | RF009 | CT70 aprovado | Cortar a alimentação do protótipo | Em até 45 s o broker publica `offline` em `online`; ao religar, volta a `online` |
| CT74 | RF009, RF034 | CT70 aprovado; dispositivo ligado | Publicar `{"id":"1","acao":"avancar"}` em `cmd`, e depois `voltar` | `cmd/resposta` devolve `ok:true` com o mesmo `id`; o LCD troca para a tela seguinte e depois volta |
| CT75 | RF006, RF009; RN05 | CT74 aprovado; lacre fechado | Publicar `{"id":"2","acao":"lacre","valor":"aberto"}` e depois `"fechado"` | `ok:true` nas duas; o estado simulado do lacre abre e fecha, com o `evento` e o `status` correspondentes |
| CT76 | RF009 | CT74 aprovado | Publicar `{"id":"3","acao":"abrir"}`, depois o mesmo `lacre` aberto duas vezes, e um Publish sem texto | `ok:false` com `acao_desconhecida`, `lacre_ja_aberto` e `json_vazio`; nada muda no dispositivo |
| CT77 | RF008, RF009, RF010; RN09 | CT74 aprovado | Publicar `{"id":"4","acao":"rede","valor":"desligada","segundos":60}` | `ok:true`; o dispositivo fica sem rede simulada e os eventos entram na fila; ao fim dos 60 s a rede volta sozinha e a fila é enviada |
| CT78 | RF009, RF034 | CT74 aprovado | Publicar `desligar` e, em seguida, `avancar` e `ligar` | `desligar` e `ligar` respondem `ok:true`; `avancar` com o dispositivo desligado responde `ok:false` com `dispositivo_desligado` |
| CT83 | RF002, RF009, RF016, RF033; RN02, RN11, RN21 | CT74 aprovado; sem ciclo ativo | Publicar `remessa` e `nf_retorno` sem ciclo; iniciar o ciclo (`ciclo_iniciar`); publicar `remessa` com um número válido e um inválido; `nf_retorno` duas vezes; `ciclo_encerrar` | Sem ciclo, `remessa` e `nf_retorno` respondem `sem_ciclo_ativo`; com ciclo, a NF aparece na tela de NF do LCD, o número inválido responde `nf_invalida`, a NF de retorno é aceita uma vez (`nf_ja_lancada` na segunda) e o ciclo encerra |
| CT84 | RF009, RF016; RN11 | CT74 aprovado; lacre fechado; sem ciclo ativo; dashboard no modo "Dispositivo real" | Pelo dashboard: abrir o ciclo; lançar a NF da remessa; tentar encerrar sem NF de retorno; lançar a NF de retorno; encerrar o ciclo | Cada comando aparece como "Executado pelo ESP32" a partir da resposta em `cmd/resposta`; o encerramento sem NF de retorno é recusado com `nf_retorno_ausente`; com a NF de retorno, o ciclo é encerrado e o dispositivo volta a ficar sem ciclo ativo |
| CT85 | RF007, RF009; RN06 | CT74 aprovado; lacre fechado | Publicar `{"id":"129-a1","acao":"autorizar"}` em `cmd` (pelo dashboard ou pelo MQTT Explorer) | `cmd/resposta` devolve `ok:true` com `janela_dias:3` e `valida_ate_ms`; o `evento` traz `AUTORIZACAO_REGISTRADA`; enquanto a autorização vale, o `status` mostra o lacre como `indeterminado` |

#### Resultados

Estado em 19/11/2026. O CT70, o CT71, o CT72, o CT73, o CT74, o CT75, o CT76, o CT77, o CT78 e o CT83 foram executados no protótipo de 3 botões contra o EMQX Cloud. O CT84 e o CT85 foram executados pelo dashboard com o ESP32 físico em 18/11/2026, e o CT85 foi repetido pelo MQTT Explorer em 19/11/2026. Os fluxos que não foram executados nesta sprint estão em "Casos planejados para a próxima sprint", no fim desta parte. A numeração pula do CT78 para o CT83: os números CT79 a CT82 foram reservados no planejamento para casos de hardware (debounce, LCD sem LED, lacre em anel e bateria real). O debounce e a sinalização sem LED estão cobertos pelas exceções do início da seção e pelo CT71; o lacre em anel foi executado como CT81, na seção 3.4.4, e a bateria real é verificada pelo CT90 e pelo CT91.

| CT | Situação | Resultado observado | O que falta |
|---|---|---|---|
| CT70 | Aprovado | Wi-Fi e conexão TLS em cerca de 7 s depois do boot; "MQTT ok / TLS" no LCD; `online` e `status` retidos no Explorer; a fila restaurada (1 evento) é reenviada e a Serial mostra `0 pendentes` (vídeo) | — |
| CT71 | Aprovado | A violação por comando (`lacre` `aberto`) gera `VIOLACAO_LACRE` no `evento` e o `status` passa a mostrar o lacre violado; o fechamento gera `LACRE_FECHADO`; conferido com e sem ciclo ativo, no LCD e no buzzer (vídeo) | — |
| CT72 | Aprovado — evidência parcial | Com o Wi-Fi fora, a fila subiu e a tela de conexão do LCD mostrou o MQTT sem sinal e a fila; ao religar, os eventos foram enviados na ordem e a fila zerou (vídeo). Faltam Serial e capturas do Explorer no repositório para auditoria independente. | Adicionar logs e capturas redigidas, com firmware e horário do ensaio |
| CT73 | Aprovado — escopo e medição a reconciliar | `offline` foi observado após tirar o USB; o vídeo mostra o protótipo de 3 botões e o `online = offline` no Explorer. O valor de cerca de 34 s precisa ser confirmado pelo vídeo/cronômetro e pelo escopo real da montagem. | Registrar firmware, montagem e método de medição |
| CT74 | Aprovado | `avancar` troca para a tela seguinte e `voltar` retorna, com `ok:true` e o `id` devolvido, visíveis no Explorer e no LCD (vídeo) | — |
| CT75 | Aprovado | `lacre` `aberto` e `fechado` com `ok:true`, com o `evento` e o `status` correspondentes (vídeo) | — |
| CT76 | Aprovado | `acao_desconhecida`, `lacre_ja_aberto`, `lacre_ja_fechado` e `json_vazio` recusados com `ok:false` e o `erro` esperado, sem mudar o dispositivo; o comando recusado também acende o LCD (vídeo) | — |
| CT77 | Aprovado | `rede` desligada por tempo com `ok:true`; a fila subiu durante o prazo e, ao fim, os eventos foram enviados na ordem e a fila zerou ([vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct77RedeDesligada3Botoes.mp4)). Repetido em 30/11/2026 às 16:24, no firmware `bancada-3botoes-anel` (protótipo de 3 botões, `prototipo-001-guilherme`) com um ciclo ativo: `{"id":"ct77","acao":"rede","valor":"desligada","segundos":60}` teve `ok:true` e o `online` passou a `offline`; durante o prazo a fila guardou um `STATUS_SEMANAL` a cada ~7 s até 8 pendentes e, cheia, descartou o mais antigo não crítico (`FILA_CHEIA`); às 16:25:34 a rede voltou sozinha, o `online` voltou a `online` e os 8 eventos chegaram ao broker na ordem de `uptime_ms`, com a fila zerada ([log da Serial](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct77RedeDesligada.serial.txt) e [captura do broker](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct77RedeDesligada.mqtt.txt), feita por um cliente MQTT inscrito em `evento`, `cmd`, `cmd/resposta` e `online`, no lugar do MQTT Explorer). Sem confirmação de entrega pelo servidor (ver CT09). | — |
| CT78 | Aprovado | `desligar` e `ligar` com `ok:true` e `avancar` desligado recusado com `dispositivo_desligado`; pelo botão ON/OFF o `evento` também muda, e o tipo observado foi `STATUS_SEMANAL` (vídeo) | — |
| CT83 | Aprovado | Executado conforme o roteiro: `remessa` e `nf_retorno` recusados sem ciclo (`sem_ciclo_ativo`); com ciclo, NF inválida recusada (`nf_invalida`) e válida exibida no LCD; NF de retorno aceita uma vez (`nf_ja_lancada` na segunda); ciclo encerrado (vídeo) | — |
| CT84 | Aprovado, com ressalva | Pelo dashboard e no ESP32 físico (18/11/2026): ciclo aberto e NF da remessa com "Executado pelo ESP32" (Figura 3.4.3-6); encerramento sem NF de retorno recusado; NF de retorno lançada; ciclo encerrado. Ressalva: a recusa e o encerramento foram conferidos durante o ensaio, sem captura própria. | Casos complementares planejados (CT86 e CT87) |
| CT85 | Aprovado | Pelo dashboard (18/11/2026), o `autorizar` apareceu como "Executado pelo ESP32". Pelo MQTT Explorer (19/11/2026), a resposta trouxe `ok:true`, `janela_dias:3` e `valida_ate_ms`; o `evento` trouxe `AUTORIZACAO_REGISTRADA`; e o `status` passou a `indeterminado` enquanto a autorização valia. | Caso complementar planejado para a placa v19 (CT88) |

O relatório da rodada física do dashboard, com ambiente, resultados, limites e links para as capturas, está em [`issue-131-integracao-dashboard-fisica.md`](outros/reports/Sprint03/issue-131-integracao-dashboard-fisica.md). Ele também registra bateria por potenciômetro, inspeção do `status` no MQTTX, Last Will e reconexão, sem usar esses resultados para aprovar os passos do lacre que não foram executados.

<a name="evidencias-ct70"></a>
<details>
<summary>CT70 — Conexão e `status` retido: evidências</summary>

Vídeo do ensaio, com o LCD ("MQTT ok / TLS") e o Explorer (host mascarado): [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct70Conexao3Botoes.mp4).

![CT70: Explorer com online e status](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct70ExplorerOnlineStatus3Botoes.png)

*Figura 3.4.3-CT70-1 — `online` e `status` retidos no MQTT Explorer. Fonte: captura do MQTT Explorer, 15/11/2026.*

![CT70: Serial com a conexão](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct70Serial3Botoes.png)

*Figura 3.4.3-CT70-2 — Serial no boot: conexão ao broker, reenvio de 1 evento da fila e `0 pendentes`, com o host mascarado. Fonte: captura do terminal do PlatformIO, 15/11/2026.*

</details>

<a name="evidencias-ct71"></a>
<details>
<summary>CT71 — Violação do lacre: evidências</summary>

Vídeo do ensaio, com o LCD, o buzzer e o Explorer: [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct71Violacao3Botoes.mp4). O vídeo mostra a abertura por comando, o `VIOLACAO_LACRE` no `evento`, o `status` com o lacre violado, o buzzer e, depois do fechamento, o `LACRE_FECHADO`.

</details>

<a name="evidencias-ct72"></a>
<details>
<summary>CT72 — Fila sem rede: evidências</summary>

Vídeo do ensaio, com a Serial, o LCD e o Explorer: [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct72FilaSemRede3Botoes.mp4).

</details>

<a name="evidencias-ct73"></a>
<details>
<summary>CT73 — Queda de energia e Last Will: evidências</summary>

Vídeo da queda de energia no protótipo de 3 botões (USB desligado, LCD apagando, `online = offline` no Explorer e cronômetro; a linha do host do broker está tarjada): [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct73QuedaEnergia3Botoes.mp4).

</details>

<a name="evidencias-ct74-ct78"></a>
<details>
<summary>CT74 a CT78 e CT83 — Comandos do dashboard: evidências</summary>

Vídeos do ensaio, com o Explorer, o protótipo e o LCD: CT74 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct74Comandos3Botoes.mp4), CT75 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct75Lacre3Botoes.mp4), CT76 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct76Recusas3Botoes.mp4), CT77 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct77RedeDesligada3Botoes.mp4), CT78 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct78Desligado3Botoes.mp4) e CT83 [Vídeo](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct83Nf3Botoes.mp4). 

</details>

**Anomalias encontradas.**

1. *Brownout* em loop no boot do rádio, três vezes no dia, com o 5 V do USB do notebook, o LCD e o GNSS; recolocar o 5 V do GNSS resolveu, e a correção definitiva é uma fonte de 5 V e 2 A ou um capacitor de 470 a 1000 µF perto do ESP32.
2. No demo (1 s = 1 dia), o `STATUS_SEMANAL` sai a cada 7 s e cobre o último `evento` no Explorer; o `status` deixou de ser republicado por eventos periódicos, mas o evento continua saindo.
3. O boot imprimia que o envio ao broker estava pendente; a mensagem foi corrigida.
4. A NF de retorno era aceita sem ciclo ativo e repetida; agora é recusada sem ciclo e lançada uma vez por ciclo (RN11).
5. O firmware agora registra se a assinatura de `cmd` foi enviada, mas, com o PubSubClient, não sabe se a ACL do broker a aceitou.
6. Em uma das montagens, o GNSS só recebe caracteres quando se mexe nos fios, por mau contato no conector de 4 vias.

#### Casos planejados para a próxima sprint

Os casos abaixo estão **PLANEJADOS** e **NÃO EXECUTADOS**; nenhuma linha é resultado de teste. Eles completam o CT84 e o CT85 com fluxos que dependem de lacre físico e do botão de ciclo, que o protótipo de 3 botões não tem.

| CT | RF / RN | Configuração do ambiente | Ação do usuário | Resposta esperada do sistema |
|---|---|---|---|---|
| CT86 | RF009; RNF06 | Lacre fechado; sem autorização vigente (executado em 30/11/2026 com o ciclo 4 ativo, ver 3.4.4) | Publicar em `cmd` um JSON incompleto e outro com a chave `acao` repetida | Os dois respondem `ok:false` com `json_invalido`, sem abrir ciclo nem registrar autorização |
| CT87 | RF016, RF035; RN11 | Montagem com o botão CICLO e a chave do lacre (executado em 30/11/2026 com o anel do lacre e o encerramento pelo dashboard, ver 3.4.4); ciclo ativo com NF de retorno | Abrir o lacre e pedir o encerramento; fechar o lacre e encerrar segurando CICLO por 3 s | Com o lacre aberto, recusa com `lacre_aberto`; fechado, `CICLO_ENCERRADO` e "Ciclo encerrado" no LCD; o comando e o botão usam o mesmo estado do ciclo |
| CT88 | RF006, RF007, RF032; RN05, RN06 | Lacre fechado; modo demo (1 s = 1 dia) | Autorizar e abrir o lacre dentro da janela de 3 dias; fechar; autorizar de novo e abrir depois do vencimento | Dentro da janela, `RETIRADA_AUTORIZADA` e "Retirada autorizada" no LCD, sem buzzer; depois do vencimento, `VIOLACAO_LACRE`, "VIOLACAO registrada" e buzzer (RN06) |

#### Organização do firmware

Tudo do MQTT fica em `src/firmware/main.cpp`, dentro de `#if MQTT_ENABLED`; sem MQTT, o firmware se comporta como na 3.4.2. Os tópicos (`TopicStatus`, `TopicEvento`, `TopicOnline`, `TopicCmd` e `TopicCmdResposta`) e os tempos (`MqttStatusMs` de 60 s e `MqttStatusMinMs` de 1 s) são constantes no início do bloco do MQTT; os pinos ficam em `src/firmware/include/config.h`.

| Função | O que faz |
|---|---|
| `updateMqtt()` | Mantém o Wi-Fi e o broker, conecta com o Last Will em `online`, assina `cmd`, reenvia a fila e republica o `status` |
| `publishEvent()` | Envia o JSON do evento à Serial e ao tópico `evento`; se não sair, o evento fica na fila (RN09) |
| `publishMqttStatus()` | Publica o `status` retido |
| `handleDashboardCommand()` | Valida e executa o comando de `cmd` e responde em `cmd/resposta` com `{id,acao,ok[,erro]}` |
| `dashboard_cmd.h` | Lê o JSON do comando (id, ação, valor e segundos) e os limites do payload, testado no host por `src/scripts/verify-host.sh` |

#### Planejamento da case e do lacre

Esta subseção registra um **planejamento**, e não um protótipo construído: a case do dispositivo de campo e o lacre de fita condutiva foram modelados numa prévia 3D, para discutir com o parceiro antes de imprimir ou montar qualquer peça. Nada aqui foi fabricado ou ensaiado, e nenhum CT da 3.4.3 depende dela. A prévia interativa, em que dá para girar o modelo, abrir a tampa, trocar a bateria, abrir o fecho e cortar o lacre, está em [prévia 3D da case e do lacre](https://claude.ai/artifact/CTM5yGoxRUnEzvGQbZfsoz).

**Por que existe.** O protótipo da bancada usa um botão (ou um comando MQTT) no lugar do lacre, um potenciômetro no lugar da bateria e uma case de demonstração (seção 3.4.2), que não foi pensada para ficar presa a um equipamento. A prévia antecipa o dispositivo de campo: onde cada componente fica, como a bateria é trocada sem abrir a eletrônica, como o lacre denuncia a retirada (RF006, RN05) e como a case se prende ao equipamento (RNF08.4).

![Case fechada com o lacre de fita íntegro](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/caseFechada.png)

*Figura 3.4.3-8 — Case fechada, com o LCD e os botões Voltar e Avançar na tampa, a antena de rede atrás e o lacre de fita à esquerda. O LCD mostra "LACRE: OK / GPIO27 = LOW". Fonte: captura da prévia 3D do grupo, 19/11/2026.*

**A case.** A case tem dois andares e uma só tampa, em cima:

- **Tampa:** LCD 16x2, botões Voltar (GPIO26) e Avançar (GPIO25) e a antena GNSS cerâmica por dentro. A antena de rede fica do lado de fora, ligada ao módulo SIM.
- **Andar de cima:** a bateria, que sai por cima abrindo só a tampa, sem mexer na eletrônica.
- **Andar de baixo (área de controle):** ESP32, módulo SIM, módulo GNSS, buzzer atrás da grade da frente e o botão ON/OFF. Fica atrás de uma porta com parafusos de segurança, que só a manutenção abre.

| Medida | Valor (mm) |
|---|---|
| Externa | 117 × 87 × 51 |
| Interna | 112 × 82 × 46 |
| Parede | 2,5 |
| Altura da área de controle | 17 |
| Altura do compartimento da bateria | 26,5 |

<table>
<tr>
<td align="center" valign="top" width="50%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/caseRaioX.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/caseRaioX.png" alt="Case em raio-X, com os componentes internos" width="100%"></a><br><em>Figura 3.4.3-9 — Raio-X da case: bateria no andar de cima, área de controle embaixo, porta da área de controle e o fio de cobre que atravessa a fita do lacre. Fonte: captura da prévia 3D do grupo, 19/11/2026.</em></td>
<td align="center" valign="top" width="50%"><a href="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/caseTampaAberta.png"><img src="../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/caseTampaAberta.png" alt="Case com a tampa aberta para a troca da bateria" width="100%"></a><br><em>Figura 3.4.3-10 — Tampa aberta: a bateria sai por cima, e a área de controle continua fechada. Fonte: captura da prévia 3D do grupo, 19/11/2026.</em></td>
</tr>
</table>

**O lacre.** É uma fita com um fio de cobre por dentro, presa à case e fechada por um fecho. O fio fecha o circuito entre o GPIO27 e o GND. Abrir o fecho ou cortar a fita interrompe o circuito, e o firmware usa a mesma leitura que já existe hoje: `INPUT_PULLUP`, interrupção em `CHANGE` e debounce de 60 ms (`SealDebounceMs`).

| Situação | Circuito | GPIO27 | Lacre |
|---|---|---|---|
| Lacre fechado | Fechado ao GND | LOW | Íntegro |
| Fecho aberto | Aberto | HIGH | Rompido |
| Fita cortada | Aberto | HIGH | Rompido |

![Lacre cortado, com o LCD indicando o rompimento](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/lacreRompido.png)

*Figura 3.4.3-11 — Fita cortada: o circuito abre, o GPIO27 vai a HIGH e o LCD passa a "LACRE: ROMPIDO". Fonte: captura da prévia 3D do grupo, 19/11/2026.*

**Três propostas de fixação.** A forma de prender a case ao equipamento ainda não foi escolhida e depende do parceiro:

| Proposta | Como prende | Como o lacre denuncia a retirada |
|---|---|---|
| A · Abraçadeiras | Duas abraçadeiras passam pelos canais de uma base em sela, com borracha embaixo | As duas pontas da fita ficam presas no mesmo lado da case, e a alça passa pelo anel do equipamento, como um chaveiro |
| B · Garra no olhal | Uma garra com dois grampos U aperta o olhal num canal em V, e a case se parafusa na garra por dentro | A fita sai de uma lateral, passa por dentro do olhal e volta pela outra |
| C · Case sobre o olhal | A case fica 22 mm mais comprida, o olhal entra numa câmara fechada e um pino M6 atravessa a ponta da case | Um laço de cabo condutor passa pelo furo do olhal dentro da câmara, escondido |

![Propostas de fixação A, B e C](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/case-lacre/fixacoesABC.png)

*Figura 3.4.3-12 — As três propostas de fixação em raio-X: A, com abraçadeiras numa base em sela; B, com garra no olhal; C, com o olhal dentro de uma câmara da case. Fonte: capturas da prévia 3D do grupo, 19/11/2026.*

**Conferência de encaixe.** O modelo testa cada componente, com as medidas levantadas na bancada, contra o volume interno da case e contra as outras peças: Todos os componentes cabem; a tabela mostra a folga de cada um.

<details>
<summary>Conferência de encaixe por componente</summary>

| Componente | Medidas (mm) | Onde fica | Folga lateral mínima | Situação |
|---|---|---|---|---|
| Bateria | 75,9 × 40,75 × 20,6 | Sobre a porta | encostada | Cabe |
| ESP32 | 48 × 28 × 13 | Área de controle | 2,0 mm | Cabe |
| Módulo SIM/celular | 25 × 23 × 9 (estimado) | Área de controle | 1,5 mm | Cabe |
| Módulo GNSS (com pinos) | 35,7 × 26,53 × 11,2 | Área de controle | 1,7 mm | Cabe |
| Buzzer | Ø 11,95 × 9,5 | Parede frontal | encostado | Cabe |
| Transistor (com pinos) | 18,54 × 4,7 × 3,45 | Área de controle | 12,6 mm | Cabe |
| Botão ON/OFF | 6 × 6 | Área de controle | 7,0 mm | Cabe |
| LCD 16x2 | 79,8 × 36,25 × 18,2 | Tampa | 2,6 mm | Cabe |
| Antena GNSS cerâmica | 25 × 25 × 8 | Tampa | 3,5 mm | Cabe |
| Botões Voltar e Avançar | 6 × 6 | Tampa | 14,0 mm | Cabe |

</details>

**Limitações.** As posições internas são uma proposta de arranjo, e cada peça é tratada como uma caixa com as medidas da lista; jumpers e cabos não entram na conta. As medidas do módulo SIM são estimadas, a antena cerâmica é provisória e a bateria e o lacre de fita ainda não foram montados na bancada; o lacre definitivo e a bateria real ficam para a próxima sprint. A case não foi impressa nem ensaiada quanto a fixação, vedação, impacto ou temperatura.

<a name="artefato-12"></a>

### 3.4.4. Protótipo Físico do Projeto (online) (sprint 4)	

Esta seção apresenta os ensaios do GuaráTracking com ESP32 físico, broker MQTT e dashboard. O protótipo registrou a violação de um lacre durante um ciclo ativo (CT89) e recusou o encerramento de um ciclo com o lacre aberto (CT87). O ambiente com dois LEDs informacionais passou em teste em computador; os LEDs externos foram depois dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4), e a pendência foi encerrada na [seção 3.4.5](#prototipo-final-testes).

<a name="artefato-12-aud-esp32-mqtt"></a>

#### AUD-ESP32-MQTT — Recuperação de uma evidência após reconexão

Em 14/12/2026, o grupo registrou uma evidência de status MQTT da ESP32 física no painel em modo observador, com o firmware de bancada de três botões e o broker EMQX Cloud. Na auditoria, o registro recebeu a origem **ESP32 físico**, o identificador **AUD-ESP32-MQTT**, o tipo **Log MQTT** e a referência da amostra.

O boot foi confirmado pela serial às **15:35:36.746** e o broker recebeu um novo status às **15:35:40.787**, em horário de Brasília (UTC−3). O registro permaneceu consultável durante o reinício e foi recuperado pelos filtros de caso de teste e origem após a recarga da página, no mesmo navegador e endereço do painel.

**Alcance do ensaio.** A persistência foi verificada para esse registro local. A trilha compartilhada com identificação do usuário (RF023 e CT-F23) permanece pendente.

**Verificação automatizada com dados fictícios.** Os testes Playwright exercitam o registro no IndexedDB pela tela de auditoria. O roteiro de [cadastro e consulta](../src/frontend/e2e/dashboard.spec.ts) verifica o registro com fuso, a rejeição de duplicatas e a recuperação por ciclo ou caso de teste após recarregar a página. O roteiro de [reconexão MQTT](../src/frontend/e2e/mqtt-desconexao.spec.ts) verifica que uma evidência vinculada a um caso de teste permanece acessível após reconectar ao broker simulado.

[Amostra anonimizada do status MQTT](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/status-mqtt-esp32.json) · [Captura da consulta](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/auditoria-esp32-mqtt.png) · [Log do reinício e da reconexão](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/resultado-reconexao-esp32.txt).

<a name="artefato-12-evidencias"></a>

#### Evidências por critério do barema

| Critério | Resultado comprovado e evidência | Alcance |
|---|---|---|
| **Duas saídas informacionais em LEDs** | Os LEDs externos foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4). O LCD e o buzzer fazem a sinalização local: no [CT89](#artefato-12-ct89), a violação do lacre apareceu no LCD e acionou o buzzer. | **Item dispensado por proposta do grupo com o acordo do professor. Sinalização por LCD e buzzer verificada no protótipo físico (ver [3.4.5](#prototipo-final-testes)).** |
| **Duas entradas booleanas por botões** | AVANÇAR (GPIO25) e VOLTAR (GPIO4) foram acionados no ESP32 físico. O LCD percorreu seis telas em ordem circular nos dois sentidos e apagou após cerca de 15 s de inatividade. [CT97](#artefato-12-ct97) · [Vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.mp4). | **Verificado na montagem física em protoboard.** |
| **Dois sensores distintos, um analógico e um digital** | Analógico: o potenciômetro físico no ADC1/GPIO34 representou o nível da bateria. O LCD e o dashboard exibiram 32% no ensaio online anterior, e o CT60 registrou duas passagens pelo limiar de bateria baixa. Digital: o anel de fio no GPIO27 registrou abertura e fechamento físicos no CT89. [Foto do LCD e do dashboard em 32%](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131PrototipoDashboardBateria.png) · [Log do ADC no CT60](../assets/3-desenvolvimento-resultados/3.4.2-prototipo-fisico-offline/ct60-limiares-bateria.serial.txt) · [CT89](#artefato-12-ct89). | **Entradas analógica e digital verificadas fisicamente em montagens distintas.** O potenciômetro forneceu um estímulo real no ADC com nível de bateria simulado. A medição calibrada do pack pelo divisor e o ensaio conjunto no CT102 ficam como trabalho futuro (ver [3.4.5](#prototipo-final-testes)). |
| **Componente de comunicação serial** | LCD 16×2 I²C, com SDA no GPIO21 e SCL no GPIO22 na montagem de três botões. O visor executou a navegação física do CT97. A placa v17 fotografada também mostra o LCD ligado ao J3. [CT97](#artefato-12-ct97) · [Foto da placa v17](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/placaGrupoBancada.png) · [Pinagem da placa](../src/firmware/placa_do_grupo/README.md). | **Verificado no protótipo físico.** |
| **Comunicação MQTT com broker** | O ESP32 publicou `evento` e `status` no EMQX Cloud. No CT87, o painel enviou `cmd` e recebeu `cmd/resposta`. [Log MQTT do CT89](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mqtt.txt) · [Painel do CT87](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87Dashboard.png). | **Verificado com ESP32 físico e broker remoto.** |
| **Dashboard para registro dos dados** | O painel recebeu a leitura analógica no ensaio de 18/11/2026, registrou o alerta no CT89 e mostrou o estado retido na primeira atualização de uma nova sessão no CT98. [Leitura de 32% no painel](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131DashboardEstadoFisico.png) · [Alerta do CT89](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89Dashboard.jpg) · [CT98](#artefato-12-ct98). | **Registro e consulta verificados no modo MQTT.** O histórico de eventos e alertas fica em memória na sessão do navegador. O broker fornece o último estado retido. |
| **Atuador ou alerta associado a uma regra de negócio do TAPI** | RN05, TAPI MVP 5: retirar o anel sem autorização durante a manutenção gera `VIOLACAO_LACRE` com `critico:true`, sinalização local pelo buzzer e alerta “Violação de lacre” em Alertas. O alerta permaneceu aberto mesmo depois de fechar o anel. [CT89](#artefato-12-ct89) · [Log do evento](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mqtt.txt) · [Captura do alerta](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89Dashboard.jpg). | **Evento e alerta comprovados em ensaio físico.** A equipe ouviu o buzzer e leu o LCD durante o ensaio. O vídeo disponível está sem áudio. |
| **Dois ou mais casos aprovados com diagramas de sequência UML e descrições objetivas** | CT87 (P2 Clarice, RN11): recusa de encerramento com o lacre aberto e aceitação depois do fechamento, com NF de retorno já registrada. CT89 (P1 Geraldo, RN05): violação do lacre físico, alerta e retorno ao estado íntegro. Cada caso contém pré-condições, ação, resposta esperada, registro observado e diagrama editável. [CT87 e seu diagrama](#artefato-12-ct87) · [CT89 e seu diagrama](#artefato-12-ct89). | **Dois ensaios físicos com resultado observado**, incluindo recusa e fluxo bem-sucedido. O CT87 passou no reteste após um reinício por subtensão. |
| **Ilustrações do protótipo e conclusões preliminares** | Foto da placa v17 em bancada e capturas do dashboard nos casos executados. As conclusões consolidam o funcionamento, as condições observadas e o que precisa de medição física. [Figuras do protótipo](#artefato-12-figuras) · [Conclusões preliminares](#artefato-12-conclusoes). | A foto mostra a montagem usada pelo grupo, com LCD e buzzer. A versão final do protótipo está na [seção 3.4.5](#prototipo-final-figuras). |

#### Como ler os casos de teste

As linhas de vida representam quem participa do fluxo. As publicações MQTT são mensagens assíncronas, e respostas de protocolo como `CONNACK` são tracejadas. O fragmento `alt` representa escolhas previstas sob condições observáveis, como o estado do lacre. O fragmento `loop` representa passos repetidos. Cada resultado cita o registro que permite distinguir o ocorrido em bancada do previsto no diagrama. [UML 2.5.1, capítulo 17](https://www.omg.org/spec/UML/2.5.1) · [Modelo editável do grupo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/moldeCt.mmd).

#### Código e reprodução

| Entrega no repositório | Arquivos de entrada |
|---|---|
| Firmware do dispositivo | [Código-fonte](../src/firmware/main.cpp) · [Pinos e opções](../src/firmware/include/config.h) · [Ambientes e dependências](../platformio.ini) · [Guia de gravação](../src/firmware/README.md). |
| Dashboard, MQTT e alertas | [Dashboard web](../src/frontend/) · [Recepção de telemetria e alertas](../src/frontend/src/services/mqtt.ts) · [Guia MQTT e WSS](../src/frontend/README.md). |
| Broker | [Configuração EMQX local](../src/broker/emqx/docker-compose.yml) · [Instruções de execução e conexão](../src/broker/emqx/README.md). Os ensaios físicos usaram EMQX Cloud. |
| Verificação integrada | [Teste CT102 em computador](../src/firmware/tests/firmware_artefato12_tests.cpp) · [Script de verificação](../src/scripts/verify-host.sh) · [Roteiro de montagem e ensaio físico](outros/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/roteiro-ensaio-artefato12.md). |

#### Casos de teste

##### CT71 — Violação do lacre

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF009, RF032; RN05 |
| Persona | P1 Geraldo — P1-C3 Lacre aberto |
| Configuração do ambiente | Firmware `bancada-3botoes` (protótipo de 3 botões); CT70 aprovado; dispositivo online no broker; lacre fechado; sem autorização de retirada vigente |
| Ação do usuário | Abrir o lacre por comando (`lacre` `aberto`) e, depois, fechá-lo (`lacre` `fechado`) |
| Resposta esperada | Com o lacre fechado, o evento `VIOLACAO_LACRE` chega em `evento`, o `status` retido passa a mostrar o lacre violado, o LCD mostra "VIOLACAO registrada" e o buzzer toca por até 30 s; ao fechar, chega `LACRE_FECHADO`, o buzzer para e o `status` volta a `integro`. Com o lacre já aberto, o comando é recusado com `ok:false` e `lacre_ja_aberto`, sem novo evento |
| Situação | Aprovado no protótipo de 3 botões (seção 3.4.3), com as mensagens conferidas no MQTT Explorer; a exibição da violação no dashboard não foi conferida neste caso. O caminho de falha foi verificado no CT76 |

![Diagrama de sequência do CT71: abertura do lacre sem autorização gera a violação no broker, no LCD e no buzzer; o lacre já aberto gera recusa do comando](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct71Violacao.svg)

*Figura 3.4.4-1 — Diagrama de sequência do CT71. O contato físico do lacre não participa: no protótipo de 3 botões, a abertura é simulada pelo comando `lacre`. Fonte: elaboração do grupo, com base no firmware e nos ensaios da seção 3.4.3.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct71Violacao.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct71Violacao.mmd).

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/ct71Violacao3Botoes.mp4), com o LCD, o buzzer e o MQTT Explorer, e [evidências do CT76](#evidencias-ct74-ct78) para a recusa com `lacre_ja_aberto`.

##### CT81 — Lacre como anel no GPIO27

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF009, RF032; RN05 |
| Persona | P1 Geraldo — P1-C3 Lacre aberto |
| Configuração do ambiente | Firmware `bancada-3botoes-anel` no protótipo de 3 botões montado em protoboard, com o anel do lacre feito por um fio entre o GPIO27 e o GND (entrada com pull-up interno: fio ligado = nível baixo = lacre fechado); dispositivo `prototipo-001-arthur` online no EMQX Cloud; ciclo 8 ativo; anel fechado; sem autorização de retirada vigente; cliente MQTT inscrito nos tópicos do dispositivo |
| Ação do usuário | Retirar o fio do anel e, alguns segundos depois, recolocá-lo |
| Resposta esperada | Ao retirar o fio, o GPIO27 vai a nível alto e, depois de 60 ms estáveis, o LCD mostra "VIOLACAO registrada", o buzzer toca, `VIOLACAO_LACRE` chega em `evento` com `critico:true` e o `status` retido passa a `lacre: violado`. Ao recolocar o fio, o buzzer para, chega `LACRE_FECHADO` e o `status` volta a `integro` |
| Critério de reprovação | Reprova se a retirada estável não produzir `VIOLACAO_LACRE` ou se o fechamento estável não restaurar `lacre: integro` no broker. |
| Situação | Aprovado em 03/12/2026. O descarte de pulsos menores que 60 ms e a recusa do comando `lacre` com `lacre_fisico` (com o anel ligado, o estado do lacre vem do pino) são verificados no teste host `src/firmware/tests/firmware_seal_ring_tests.cpp`, e não neste ensaio |

![Diagrama de sequência do CT81: retirar o fio do anel leva o GPIO27 a nível alto e gera a violação no LCD, no buzzer e no broker; recolocar o fio gera o fechamento do lacre](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct81LacreAnel.svg)

*Figura 3.4.4-2 — Diagrama de sequência do CT81. O fluxo começa na abertura do contato físico e termina no registro da abertura e do fechamento pelo cliente MQTT. Fonte: elaboração do grupo, com base no firmware e no ensaio de 03/12/2026.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct81LacreAnel.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct81LacreAnel.mmd).

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct81LacreAnel.mp4), sem áudio, com o fio do anel saindo e voltando na protoboard e o LCD acendendo; e [log do broker](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct81LacreAnel.mqtt.txt), com `VIOLACAO_LACRE` (`critico:true`, ciclo 8 ativo) e o `status` com `lacre: violado` às 19:24:44, e `LACRE_FECHADO` com o `status` de volta a `integro` às 19:24:47 (horário de Brasília). No vídeo o texto do LCD não é legível; a mensagem "VIOLACAO registrada" e o buzzer foram conferidos por quem executou o ensaio.

##### CT86 — JSON inválido em `cmd`

| Campo | Descrição |
|---|---|
| RF / RNF | RF009; RNF06 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento |
| Configuração do ambiente | Firmware `bancada-3botoes` (protótipo de 3 botões); dispositivo `prototipo-001-guilherme` online no broker; lacre fechado; ciclo 4 ativo; sem autorização de retirada vigente; dashboard em modo MQTT com o ESP32 físico |
| Ação do usuário | No dashboard, em Dispositivos, escolher a ação "JSON livre (teste)" e publicar em `cmd`, como digitado, um JSON incompleto (`{"id":"ct86-a","acao":"ciclo_encerrar"`) e, depois, um JSON com a chave `acao` repetida (`{"id":"ct86-b","acao":"autorizar","acao":"ciclo_encerrar"}`) |
| Resposta esperada | Os dois pedidos são recusados com `ok:false` e `json_invalido` em `cmd/resposta`, antes de qualquer efeito: o ciclo continua ativo, o lacre íntegro e nenhuma autorização é registrada; o dashboard mostra "Recusado pelo ESP32: json_invalido" |
| Critério de reprovação | Reprova se algum dos textos inválidos provocar efeito no ciclo, no lacre ou na autorização, ou se o dashboard não exibir a recusa. |
| Situação | Aprovado em 30/11/2026, pelo dashboard e com o ESP32 físico |

![Diagrama de sequência do CT86: o JSON incompleto e o JSON com a chave acao repetida são recusados com json_invalido, sem alterar o ciclo nem a autorização](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86JsonInvalido.svg)

*Figura 3.4.4-3 — Diagrama de sequência do CT86. Quando o ESP32 não consegue ler o pedido, a resposta sai com `id` e `acao` vazios; o dashboard liga essa resposta ao JSON livre que está aguardando. Fonte: elaboração do grupo, com base no firmware e no ensaio de 30/11/2026.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86JsonInvalido.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86JsonInvalido.mmd).

**Evidência:** [captura do dashboard](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86Dashboard.png), com os dois pedidos, o texto publicado em `cmd` e a `cmd/resposta` de cada um, e [log da Serial](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86JsonInvalido.serial.txt), com os dois `cmd` recebidos às 14:49:15 e às 14:49:33, as duas respostas `json_invalido` e o `status` antes e depois com `ciclo_id` 4, `ciclo_ativo` verdadeiro e o lacre íntegro, sem evento de ciclo ou de autorização.

![Captura do dashboard no CT86: dois pedidos de JSON livre recusados pelo ESP32 com json_invalido](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct86Dashboard.png)

*Figura 3.4.4-4 — Dashboard em modo MQTT durante o CT86, com o ESP32 físico. Fonte: elaboração do grupo.*

<a name="artefato-12-ct87"></a>

##### CT87 — Encerramento com o lacre aberto

| Campo | Descrição |
|---|---|
| RF / RN | RF016, RF035; RN11 |
| Persona | P2 Clarice — P2-C2 Ciclo e NF |
| Configuração do ambiente | Firmware `bancada-3botoes-anel`: protótipo de 3 botões com o lacre como anel, um fio do GPIO27 ao GND; dispositivo `prototipo-001-guilherme` online no broker; ciclo 4 ativo; NF de retorno lançada pelo dashboard; anel ligado (lacre fechado) |
| Ação do usuário | Tirar o fio do anel e, com o lacre aberto, pedir "Encerrar ciclo" no dashboard; recolocar o fio e pedir "Encerrar ciclo" de novo |
| Resposta esperada | Com o lacre aberto, o pedido é recusado com `encerramento_recusado` e motivo `lacre_aberto`, o evento `ENCERRAMENTO_RECUSADO` chega em `evento` e o LCD mostra "Nao encerrado / lacre aberto"; com o fio de volta, chega `LACRE_FECHADO` e o novo pedido gera `CICLO_ENCERRADO`, com `ok:true` e "Ciclo encerrado" no LCD |
| Critério de reprovação | Reprova se o primeiro pedido encerrar o ciclo ou se o segundo, com o lacre fechado e a NF de retorno registrada, continuar recusado. |
| Situação | Aprovado em 30/11/2026, com adaptação: nenhum protótipo do grupo tem o botão CICLO nem a chave do lacre previstos no plano do caso (seção 3.4.3), então o lacre físico é o anel do GPIO27 e o encerramento é pedido pelo dashboard, que usa o mesmo estado do ciclo do botão |

![Diagrama de sequência do CT87: com o anel do lacre aberto, o encerramento é recusado com lacre_aberto; com o anel de volta, o encerramento gera CICLO_ENCERRADO](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.svg)

*Figura 3.4.4-5 — Diagrama de sequência do CT87. Abrir o anel sem autorização vigente também gera a violação do lacre, que não é o objeto deste caso. Fonte: elaboração do grupo, com base no firmware e no ensaio de 30/11/2026.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.mmd).

**Resultado observado em 30/11/2026.** A tabela transcreve os campos que decidem a aprovação, com horário de Brasília. [Log da Serial](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.serial.txt) · [Captura das respostas no dashboard](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87Dashboard.png) · [Vídeo do LCD durante o ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.mp4).

| Ação observada | Hora | Evento e resposta | Efeito no ciclo 4 |
|---|---|---|---|
| Solicitar encerramento com o anel retirado | 16:15:35 | `ENCERRAMENTO_RECUSADO`; `ok:false`; `motivo:lacre_aberto` | `ciclo_ativo:true` |
| Recolocar o anel | 16:15:48 | `LACRE_FECHADO` | `ciclo_ativo:true` |
| Repetir o pedido, com a NF de retorno previamente registrada | 16:15:58 | `CICLO_ENCERRADO`; `ok:true` | `ciclo_ativo:false` |

![Captura do dashboard no CT87: encerramento recusado com lacre_aberto e, depois, executado pelo ESP32](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87Dashboard.png)

*Figura 3.4.4-6 — Dashboard em modo MQTT durante o CT87, com o ESP32 físico. Fonte: elaboração do grupo.*

**Observações do ensaio:**

- Na primeira abertura do anel (16:14:18), a violação ligou o buzzer e o ESP32 reiniciou por queda de tensão (`Brownout detector was triggered` no log). O contexto do ciclo voltou da NVS e o ensaio foi repetido. O buzzer está ligado direto ao GPIO13 desde que o resistor de 100 Ω foi retirado (seção 3.4.3); a queda precisa ser tratada na alimentação ou no buzzer antes da próxima entrega.
- A autorização de retirada registrada às 16:14:54 para evitar o buzzer já tinha vencido quando o anel foi aberto às 16:15:26: no firmware de demonstração um dia dura cerca de 1 s, e a janela é de 3 dias. Por isso a segunda abertura também saiu como `VIOLACAO_LACRE`, o que não altera o resultado do encerramento.

##### CT88 — Retirada autorizada dentro da janela e violação depois do vencimento

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF007, RF032; RN05, RN06 |
| Persona | P1 Geraldo — P1-C3 Lacre aberto |
| Configuração do ambiente | Firmware `bancada-3botoes-anel` na placa do grupo, com o anel do lacre no conector J7 (GPIO27 e GND); dispositivo `prototipo-001-luiz` online no broker; dashboard em modo MQTT com o ESP32 físico; ciclo ativo; anel fechado; sem autorização vigente. No ambiente de demonstração, 1 dia do ciclo dura 1 s, então a janela de 3 dias dura 3 s; uma pessoa fica no dashboard e outra com a mão no anel |
| Ação do usuário | A. No dashboard, pedir "Autorizar retirada" e, assim que o LCD mostrar "Autorizacao ok", retirar o anel; depois, recolocá-lo. B. Pedir "Autorizar retirada" de novo, esperar 10 s e retirar o anel; depois, recolocá-lo |
| Resposta esperada | A. O `autorizar` volta com `ok:true`, `janela_dias:3` e `valida_ate_ms`, e chega `AUTORIZACAO_REGISTRADA`. Dentro da janela, a abertura gera `RETIRADA_AUTORIZADA` com `critico:false`, o LCD mostra "Retirada autorizada", o buzzer não toca e o dashboard registra o evento "Retirada autorizada realizada", sem alerta; ao recolocar o anel, chega `LACRE_REAPLICADO`. B. Com a autorização vencida, a abertura gera `VIOLACAO_LACRE` com `critico:true`, o LCD mostra "VIOLACAO registrada", o buzzer toca e o dashboard mostra o lacre "Violado" e o alerta de lacre; ao recolocar o anel, chega `LACRE_FECHADO` e o buzzer para |
| Situação | Planejado para a placa v19. Não executado na versão final: os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5, e o grupo priorizou concluir a montagem. O CT85 (seção 3.4.3) já verificou o registro da autorização; este caso verifica a abertura do lacre dentro e fora da janela |

![Diagrama de sequência do CT88: a autorização pelo dashboard permite retirar o anel sem alarme dentro da janela; depois do vencimento, a abertura vira violação](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct88AutorizacaoAnel.svg)

*Figura 3.4.4-7 — Diagrama de sequência do CT88. O bloco `alt` separa a abertura dentro da janela, que é retirada autorizada (RN06), da abertura depois do vencimento, que é violação (RN05). A autorização é consumida na primeira abertura. Fonte: elaboração do grupo, com base no firmware.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct88AutorizacaoAnel.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct88AutorizacaoAnel.mmd).

**Evidência:** a registrar na execução: vídeo com o LCD, o buzzer e o anel nas partes A e B, captura do dashboard com o evento da retirada autorizada e o alerta da violação, e log da Serial ou do broker com `AUTORIZACAO_REGISTRADA`, `RETIRADA_AUTORIZADA`, `LACRE_REAPLICADO`, a segunda `AUTORIZACAO_REGISTRADA`, `VIOLACAO_LACRE` e `LACRE_FECHADO`.

<a name="artefato-12-ct89"></a>

##### CT89 — Violação do anel do lacre com ciclo ativo

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF009, RF032; RN05 |
| Persona | P1 Geraldo — P1-C3 Lacre aberto |
| Configuração do ambiente | Firmware `bancada-3botoes-anel` no protótipo de 3 botões montado em protoboard, com o anel do lacre feito por um fio entre o GPIO27 e o GND; dispositivo `prototipo-001-arthur` online no broker; dashboard em modo MQTT com o ESP32 físico, aberto em Alertas; ciclo 8 ativo; anel fechado; sem autorização vigente |
| Ação do usuário | Retirar o anel com o ciclo ativo e, depois de conferir o alerta no dashboard, recolocá-lo |
| Resposta esperada | Na abertura, o LCD mostra "VIOLACAO registrada" e o buzzer toca de forma intermitente; `VIOLACAO_LACRE` chega em `evento` com `critico:true` e `ciclo_ativo:true`; o `status` retido passa a `lacre: violado`; e o dashboard mostra o lacre "Violado" e o alerta de lacre em Alertas. Ao recolocar o anel, o buzzer para, o LCD mostra "Lacre fechado apos violacao", chega `LACRE_FECHADO`, o `status` volta a `integro` e o alerta continua em Alertas até ser tratado |
| Critério de reprovação | Reprova se a abertura sem autorização não gerar o evento crítico e o alerta, ou se o fechamento apagar o alerta aberto antes de seu tratamento. |
| Situação | Aprovado em 03/12/2026. Difere do CT71 porque a abertura vem do anel físico, e não do comando `lacre`, e porque confere o alerta no dashboard. Diferente do CT87, a violação não reiniciou o ESP32: o `uptime_ms` dos eventos seguiu crescendo |

![Diagrama de sequência do CT89: a retirada do anel sem autorização gera a violação no LCD, no buzzer, no broker e no dashboard; recolocar o anel para o buzzer e devolve o lacre a íntegro](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.svg)

*Figura 3.4.4-8 — Diagrama de sequência do CT89. O fluxo relaciona a abertura do anel, a sinalização local e o alerta consultado por Geraldo. Fonte: elaboração do grupo, com base no firmware.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mmd).

**Resultado observado em 03/12/2026.** O cliente MQTT registrou os eventos e os estados abaixo, em horário de Brasília. A captura do dashboard mostra “Violação de lacre” em aberto após o fechamento. No vídeo é possível ver a abertura e o fechamento do contato. A mensagem do LCD e a atuação do buzzer foram conferidas pela equipe em bancada. [Log MQTT](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mqtt.txt) · [Captura do alerta](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89Dashboard.jpg) · [Vídeo sem áudio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mp4).

| Ação observada | Recebimento de `evento` | Dados do evento | Recebimento de `status` |
|---|---|---|---|
| Retirar o anel com o ciclo 8 ativo e sem autorização | 19:35:39,700 | `VIOLACAO_LACRE`, `critico:true`, `ciclo_ativo:true` | 19:35:39,763 · `lacre:violado` |
| Recolocar o anel | 19:36:01,540 | `LACRE_FECHADO`, `ciclo_ativo:true` | 19:36:01,543 · `lacre:integro` |

![Captura do dashboard no CT89: alerta de violação de lacre aberto em Alertas](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89Dashboard.jpg)

*Figura 3.4.4-9 — Dashboard em modo MQTT durante o CT89, com o ESP32 físico, depois de o anel voltar: o alerta continua aberto até ser tratado. Fonte: elaboração do grupo.*

##### CT90 — Bateria baixa de ponta a ponta

| Campo | Descrição |
|---|---|
| RF / RN | RF009, RF019, RF027 e RF034; RN10 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento |
| Configuração do ambiente | Pack 2S protegido, divisor de 100 kΩ / 33 kΩ conferido com multímetro, firmware `bancada-3botoes-bateria-real`, LCD ativo e ESP32 e dashboard conectados ao mesmo broker MQTT |
| Ação do usuário | Com o pack e a saída do divisor medidos, registrar os pontos correspondentes a 26%, 20% e 19%; em cada ponto, observar o LCD, o tópico `status`, o tópico `evento` e a tela do equipamento no dashboard |
| Resposta esperada | Em cada ponto, LCD e `status.bateria_pct` mostram a mesma porcentagem. Abaixo de 20%, o LCD mostra `BAIXA`, o ESP32 publica um único `BATERIA_BAIXA` e o dashboard mostra 19% e abre o alerta `Bateria baixa`. Com valor ausente, o dashboard mostra `Sem leitura`; uma falha declarada mostra `Falha de leitura`, sem reaproveitar a porcentagem anterior nem inventar 0% |
| Situação | **Não executado no protótipo físico em 02/12/2026.** Os contratos do firmware e do dashboard possuem cobertura automatizada, mas não há medição real do pack e da saída do divisor, calibração, captura conjunta nem vídeo que comprovem a passagem por GPIO34, LCD, broker e dashboard |

![Diagrama de sequência do CT90: com o pack real abaixo de 20%, o LCD mostra BAIXA, o ESP32 publica a porcentagem e um único BATERIA_BAIXA e o dashboard abre o alerta; sem leitura válida, o dashboard mostra Sem leitura ou Falha de leitura](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct90BateriaPontaAPonta.svg)

*Figura 3.4.4-10 — Diagrama de sequência do CT90 com pack 2S e divisor resistivo. A coluna de sinalização local conserva o nome do molde UML do projeto; neste caso, somente o LCD participa. Fonte: elaboração do grupo, com base no firmware e no contrato MQTT.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct90BateriaPontaAPonta.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct90BateriaPontaAPonta.mmd) · [Registro da preparação](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct90Resultado.md).

**Evidências e limites:** o teste `src/frontend/tests/batteryContract.node.test.mjs` cobre 0%, 20%, 100%, ausência, falha, faixa inválida e histerese; `src/firmware/tests/firmware_battery_contract_tests.cpp` compara a mesma leitura no LCD e no MQTT, enquanto `src/firmware/tests/firmware_battery_real_tests.cpp` cobre a conversão do divisor e a falha por leitura nula. O simulador MQTT reproduz 26% → 20% → 19% e `BATERIA_BAIXA` quando iniciado com `MQTT_BATTERY_CT90=1`, permitindo repetir o trecho broker–dashboard. A [evidência anterior de 32% no LCD e no dashboard](../assets/3-desenvolvimento-resultados/3.4.3-prototipo-mqtt-i2c/issue131PrototipoDashboardBateria.png) comprova uma integração anterior, mas não substitui o CT90: não mede o pack nem o divisor e não mostra o limiar de 20%, o evento ou o alerta.

##### CT91 — Rearme da bateria real acima de 25%

| Campo | Descrição |
|---|---|
| RF / RN | RF009, RF019 e RF027; RN10 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento |
| Configuração do ambiente | Pack 2S protegido, divisor de 100 kΩ / 33 kΩ conferido com multímetro, firmware `bancada-3botoes-bateria-real`, LCD ativo e dashboard conectado ao mesmo broker |
| Ação do usuário | Partir de 26%, descer a 19%, passar por 20% e 25%, voltar a 19%, subir a 26% e cair novamente a 19% |
| Resposta esperada | O primeiro 19% gera um único `BATERIA_BAIXA`. Leituras de 20% e 25% e a queda seguinte para 19% não repetem o alerta. Somente 26% rearma a regra; a nova queda para 19% gera o segundo evento. LCD, `status` e dashboard mostram a mesma porcentagem |
| Critério de reprovação | Reprova se houver nova emissão de `BATERIA_BAIXA` antes de passar de 25% ou se a segunda queda abaixo de 20% não emitir o evento após o rearme. |
| Situação | **Não executado no protótipo físico em 02/12/2026.** A regra e o roteiro broker–dashboard possuem cobertura automatizada, mas não existem medição real, captura conjunta nem vídeo para aprovar o caso |

![Diagrama de sequência do CT91: a primeira queda abaixo de 20% gera um único alerta, as leituras entre 20% e 25% não repetem o alerta e só a volta acima de 25% rearma a regra para o segundo alerta](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct91HistereseBateriaReal.svg)

*Figura 3.4.4-11 — Diagrama de sequência do CT91. Como no CT90, somente o LCD participa da sinalização local. Fonte: elaboração do grupo, com base na RN10 e no firmware.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct91HistereseBateriaReal.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct91HistereseBateriaReal.mmd) · [Registro da preparação e do resultado](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct91Resultado.md).

Os testes host `src/firmware/tests/battery_real_rules_tests.cpp` e `src/firmware/tests/firmware_battery_real_tests.cpp` cobrem a conversão calculada do divisor, 0 mV como falha com telemetria nula, os pontos provisórios de 7,0 V e 8,4 V e a sequência completa da histerese. O simulador MQTT usa essa sequência com `MQTT_BATTERY_CT91=1`. A aprovação ainda exige preencher as medições do manual e gravar a execução contínua no pack real.

<a name="artefato-12-ct92"></a>

##### CT92 — Posição com fix no status e no dashboard

| Campo | Descrição |
|---|---|
| RF / RN | RF005, RF009, RF015 (somente a última posição); RN08 · RNF01.1, RNF04.2 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento |
| Configuração do ambiente | Firmware `bancada-3botoes` com a posição no `status`; GNSS ligado ao ESP32 pela UART a 9.600 bit/s, com a antena voltada para o céu, ao ar livre ou junto a uma janela; dispositivo online no broker; dashboard conectado ao mesmo dispositivo |
| Ação do usuário | Aguardar o primeiro fix, consultar a posição no LCD e abrir o equipamento no dashboard |
| Resposta esperada | O LCD mostra "Ultima posicao" com a idade. O `status` traz `gnss_fix` verdadeiro, `latitude`, `longitude` e `gnss_idade_s`. O dashboard mostra as coordenadas, o fix informado e a idade. Antes do primeiro fix e sem ponto salvo, `latitude`, `longitude` e `gnss_idade_s` são `null` e nenhuma coordenada aparece. Com um ponto salvo antes de reiniciar, ele vem com `gnss_idade_s` `null` e o dashboard o mostra sem horário de coleta |
| Situação | Aprovado, com evidência parcial, em 01/12/2026; ver os resultados da seção. Faltam o registro do LCD e do dashboard e a verificação do HDOP. O registro que falta exige um novo ensaio com o protótipo montado, que ficou pronto sem prazo para isso na Sprint 5; por isso fica planejado para a placa v19. A verificação do HDOP depende também de o firmware passar a aplicar o limite da RN08 |

![Diagrama de sequência do CT92: com fix, o ESP32 publica a última posição e a idade no status e o dashboard mostra as duas; sem fix e sem ponto salvo, os campos vão nulos e nenhuma coordenada aparece](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92PosicaoFix.svg)

*Figura 3.4.4-12 — Diagrama de sequência do CT92. Fonte: elaboração do grupo, com base no firmware.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92PosicaoFix.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92PosicaoFix.mmd).

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92GnssFix.mp4), com o `status` no MQTT Explorer depois do fix.

<a name="artefato-12-ct93"></a>

##### CT93 — Perda do fix: a última posição continua datada

| Campo | Descrição |
|---|---|
| RF / RN | RF005, RF009, RF031; RN08, RN22 · RNF04.2 |
| Persona | P1 Geraldo — P1-C4 Falha |
| Configuração do ambiente | CT92 aprovado; dispositivo com fix e posição já mostrada no dashboard |
| Ação do usuário | Bloquear o sinal do GNSS (levar a antena para um local sem visada do céu ou cobri-la com metal) e, depois, restaurá-lo |
| Resposta esperada | Na coleta seguinte, chega um único `GNSS_SEM_FIX` em `evento`. O `status` passa a `gnss_fix` falso, mantém a última `latitude` e `longitude` e a `gnss_idade_s` cresce. O dashboard mostra "GNSS sem fix", a idade e o aviso de que a posição é antiga. Com o sinal de volta, chega um único `GNSS_RECUPERADO` e a posição volta a ser atualizada |
| Situação | Aprovado, com evidência parcial, em 02/12 e 03/12/2026: a perda do sinal aparece no LCD e no `status`, e a volta do sinal só no LCD. Faltam o tipo `GNSS_SEM_FIX` legível, a volta no `status` com `GNSS_RECUPERADO` e o aviso no dashboard. O registro que falta exige um novo ensaio com o protótipo montado, que ficou pronto sem prazo para isso na Sprint 5; por isso fica planejado para a placa v19 |

![Diagrama de sequência do CT93: ao perder o sinal, o ESP32 registra GNSS_SEM_FIX uma vez e mantém a última posição com a idade crescendo; com o sinal de volta, registra GNSS_RECUPERADO e atualiza a posição](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93PerdaFix.svg)

*Figura 3.4.4-13 — Diagrama de sequência do CT93. Fonte: elaboração do grupo, com base no firmware.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93PerdaFix.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93PerdaFix.mmd).

**Evidência:** em 02/12/2026, a antena coberta com uma lata de alumínio por cerca de 1 minuto não derrubou o fix; dentro do galpão do Inteli o sinal parou e o LCD passou a mostrar a idade da última posição, sem apagá-la, e de volta ao ar livre voltou a "Ultima posicao ha 0 s" ([vídeo de 02/12](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93GnssPerdaFix.mp4), [print da volta do sinal](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93Print4LcdVoltaSinal.png)). Em 03/12/2026, sob o teto de um galpão sem visada do céu, o LCD mostrou "Ultima posicao ha 21 s" e o MQTT Explorer registrou o `status` com `gnss_fix` falso, a última `latitude` e `longitude` mantidas e a `gnss_idade_s` passando de 25 s para 35 s; o tópico `evento` trouxe uma mensagem com `motivo` `sem_fix` e `satelites` 0, sem o tipo legível na tela ([vídeo editado, sem áudio e acelerado](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93GnssPerdaFixMqtt.mp4), [print do `evento`](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93Print3MqttEventoSemFix.png)).

![LCD do protótipo sem sinal do GNSS, mostrando "Ultima posicao ha 21 s"](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93Print1LcdPerdaSinal.png)

*Figura 3.4.4-14 — LCD durante a perda do sinal no CT93: a última posição é mantida e a idade cresce. Fonte: elaboração do grupo, gravação de 03/12/2026.*

![MQTT Explorer com o status do dispositivo em gnss_fix falso e a última latitude mantida](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93Print2MqttStatusSemFix.png)

*Figura 3.4.4-15 — `status` no MQTT Explorer durante a perda do sinal no CT93, com `gnss_fix` falso e a última posição mantida. Fonte: elaboração do grupo, gravação de 03/12/2026.*

<a name="artefato-12-ct94"></a>

##### CT94 — Queda do Wi-Fi durante uma violação

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF008, RF010; RN05, RN09 · RNF05.3 |
| Persona | P2 Clarice — P2-C4 Falha |
| Configuração do ambiente | Firmware `bancada-3botoes-anel` no protótipo de 3 botões montado em protoboard; dispositivo `prototipo-001-arthur` conectado ao EMQX Cloud; ciclo ativo; anel do lacre fechado; cliente MQTT inscrito nos tópicos do dispositivo |
| Ação do usuário | Desligar a rede Wi-Fi, abrir e fechar o anel do lacre sem rede e religar a rede |
| Resposta esperada | Sem rede, o LCD mostra "MQTT: sem sinal" e a fila cresce; a violação aparece no LCD e fica guardada. Com a rede de volta, os eventos chegam ao broker na ordem em que ocorreram, com o `uptime_ms` original, e a fila volta a zero |
| Critério de reprovação | Reprova se algum evento da fila se perder, chegar fora de ordem ou perder o `uptime_ms` original. |
| Situação | Aprovado em 03/12/2026 |

**Resultado observado.** Sem rede, a fila mostrada no LCD subiu de 0 para 7 eventos, com "VIOLACAO registrada" na abertura do anel. Às 19:52:59 (horário de Brasília), o broker publicou o `offline` do Last Will e, em seguida, o dispositivo voltou a `online`. Os sete eventos chegaram em menos de 1 s, na ordem do `uptime_ms`: `STATUS_SEMANAL`, `VIOLACAO_LACRE`, `STATUS_SEMANAL`, `LACRE_FECHADO`, dois `STATUS_SEMANAL` e `GNSS_SEM_FIX`. Depois, o `status` informou `fila` 0 e o LCD mostrou "MQTT: conectado" com a fila vazia. Pela diferença de `uptime_ms`, a violação chegou ao broker cerca de 22 s depois de ocorrer.

**Limite.** O dispositivo só tem o relógio de `uptime_ms`, sem data e hora absolutas. O dashboard não foi registrado neste ensaio.

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct94QuedaWifiViolacao.mp4), sem áudio, com o LCD; e [log do broker](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct94QuedaWifiViolacao.mqtt.txt), com a queda, o reenvio e a fila vazia (horários em UTC; Brasília = UTC−3).

##### CT95 — Senha do broker incorreta

| Campo | Descrição |
|---|---|
| RF / RN | RF008, RF009, RF010; RN09 · apoio ao RNF06.4 |
| Persona | P2 Clarice — P2-C4 Falha |
| Configuração do ambiente | Firmware `bancada-3botoes-anel` no protótipo de 3 botões montado em protoboard, gravado com a senha do broker alterada; Wi-Fi de 2,4 GHz disponível; dispositivo `prototipo-001-luiz`; dashboard em modo MQTT com o mesmo `device_id`; anel do lacre fechado; sem autorização de retirada vigente |
| Ação do usuário | Ligar o dispositivo com a senha errada, retirar e recolocar o anel do lacre e, ao final, gravar de novo o firmware com a senha correta |
| Resposta esperada | O Wi-Fi conecta, mas o broker recusa a conexão por credencial inválida. O ESP32 continua funcionando e tenta de novo a cada 10 s. O LCD mostra "MQTT: sem sinal" e a quantidade de eventos na fila. A abertura e o fechamento do anel aparecem no LCD e entram na fila local, sem chegar ao broker; o dashboard continua com "Conexão perdida (LWT)" e o lacre "Íntegro". Com a senha correta, o dispositivo volta a `online` |
| Critério de reprovação | Reprova se a credencial inválida for aceita, se houver publicação nova do dispositivo com essa configuração ou se a abertura e o fechamento deixarem de ser registrados localmente. |
| Situação | Aprovado em 04/12/2026. O reenvio dos eventos guardados depois da reconexão não foi acompanhado no broker neste ensaio |

![Diagrama de sequência do CT95: o broker recusa a senha errada, o ESP32 continua funcionando, guarda a abertura e o fechamento do anel na fila e mostra o aviso no LCD; com a senha correta, volta a online](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.svg)

*Figura 3.4.4-16 — Diagrama de sequência do CT95. A recusa do broker é seguida de registro local e de uma nova conexão com a configuração corrigida. Fonte: elaboração do grupo, com base no firmware e no ensaio de 04/12/2026.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.mmd).

**Resultado observado.** A cada tentativa, a Serial mostrou `[mqtt] falha na conexao, estado=4`, código de credencial inválida, com o Wi-Fi conectado e o ESP32 em funcionamento. O LCD mostrou "MQTT: sem sinal" com a fila subindo de 4 para 8 eventos; ao retirar o anel, "VIOLACAO registrada" e o buzzer; ao recolocar, "Lacre fechado apos violacao". Durante cerca de 1 min de escuta antes da regravação, o broker não recebeu nenhuma mensagem do dispositivo, só as mensagens retidas anteriores, com `offline` no tópico `online`. O dashboard manteve "Conexão perdida (LWT)" e o lacre "Íntegro". Gravado de novo com a senha correta, o dispositivo voltou a `online` às 10:43:49 e o `status` informou a fila vazia.

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.mp4), sem áudio, com o LCD e, ao final, a captura do dashboard; [log da Serial](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.serial.txt), com a recusa `estado=4`; e [log do broker](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95SenhaBrokerIncorreta.mqtt.txt), com o período sem mensagem nova e a volta a `online` (horários em UTC; Brasília = UTC−3).

![Captura do dashboard no CT95: prototipo-001-luiz com conexão perdida e lacre íntegro enquanto o LCD registra a violação](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct95Dashboard.jpg)

*Figura 3.4.4-17 — Dashboard em modo MQTT durante o CT95, às 10:42 (horário de Brasília): a violação mostrada no LCD não chegou ao broker. Fonte: elaboração do grupo.*

<a name="artefato-12-ct96"></a>

##### CT96 — LCD e buzzer acompanham o estado do dashboard

| Campo | Descrição |
|---|---|
| RF / RN | RF008, RF009, RF010, RF032; RN05, RN09 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento; P1-C3 Lacre aberto |
| Configuração do ambiente | Firmware `bancada-3botoes` na placa do grupo; Wi-Fi de 2,4 GHz por um ponto de acesso que o operador consegue desligar e que **somente o ESP32 usa**; computador do dashboard e do MQTT Explorer ligado ao broker por outra rede (cabo, outra rede Wi-Fi ou rede móvel), para continuar online durante a queda; EMQX Cloud; keep-alive do ESP32 de 30 s; dashboard em modo MQTT com o mesmo `device_id` do ESP32; MQTT Explorer conectado ao mesmo broker, inscrito em `online` e usado para enviar o comando `lacre` e ler `cmd/resposta`; LCD na tela Conexão; lacre fechado; sem autorização de retirada vigente; fila de eventos vazia; cronômetro e câmera enquadrando o LCD, o buzzer, o dashboard e o MQTT Explorer |
| Ação do usuário | 1. Ligar o dispositivo e aguardar a conexão. 2. Desligar o ponto de acesso e disparar o cronômetro. A queda deve ser só a do ponto de acesso: não usar o comando `rede`, que publica `offline` diretamente, nem desligar o dispositivo. Como o LCD apaga após 15 s sem uso, tocar uma vez em AVANÇAR ou VOLTAR para reacendê-lo: o primeiro toque só acende o visor, sem trocar de tela, e a tela Conexão volta a aparecer. Anotar dois tempos, contados a partir do desligamento: quando o `offline` aparece no tópico `online` do MQTT Explorer e quando o dashboard muda para "Conexão perdida (LWT)". Depois, religar o ponto de acesso. 3. Depois que o LCD e o dashboard mostrarem a reconexão, enviar pelo MQTT Explorer o comando de abertura (`lacre` `aberto`), repetir o mesmo comando e, por fim, enviar o de fechamento (`lacre` `fechado`) |
| Resposta esperada | 1. O LCD mostra "MQTT ok" e, na tela Conexão, "MQTT: conectado" e "Fila: 0 eventos"; o dashboard mostra "Conectado ao broker". 2. Logo após a queda, o LCD mostra "Sem sinal" e, ao ser reaceso, "MQTT: sem sinal" na tela Conexão; o dashboard e o MQTT Explorer continuam conectados ao broker. Sem o ponto de acesso, o ESP32 não consegue publicar nada; por isso, o `offline` que chega ao tópico `online` durante a queda só pode ser o Last Will, publicado pelo broker quando o keep-alive vence. O broker deve encerrar a conexão após 45 s sem receber pacote de controle (1,5 × o keep-alive de 30 s). A medição começa no desligamento do ponto de acesso e inclui a entrega do Last Will e o processamento por cada cliente; o prazo de keep-alive e o tempo percebido no dashboard são medidas distintas. Ao religar, o ESP32 reconecta sozinho, publica `online` e o LCD e o dashboard voltam a mostrar a conexão. 3. Na primeira abertura, o LCD mostra "VIOLACAO registrada", o buzzer toca de forma intermitente e o dashboard mostra o lacre "Violado". O comando repetido é recusado em `cmd/resposta` com `ok:false` e `lacre_ja_aberto`, sem novo evento, e o dashboard continua em "Violado". Ao fechar, o LCD mostra "Lacre fechado apos violacao", o buzzer para e o dashboard volta a "Íntegro". Em cada etapa, o LCD e o dashboard mostram o mesmo estado, exceto durante a espera pelo Last Will |
| Critério de reprovação | Reprova se, após a janela de detecção da queda no broker, o estado remoto não indicar a perda, se a retomada não restabelecer o estado online ou se os estados de lacre divergirem após receber as atualizações. |
| Situação | Planejado para a placa v19. Não executado na versão final: os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5, e o grupo priorizou concluir a montagem. No ensaio, registrar separadamente o tempo até o `offline` no tópico `online` e o tempo até a mudança do dashboard, e gravar o LCD, o buzzer, o dashboard e o MQTT Explorer no mesmo vídeo |

![Diagrama de sequência do CT96: conexão ao broker, perda e retorno da conexão e, depois da reconexão, violação do lacre, com o LCD, o buzzer e o dashboard mostrando o mesmo estado](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct96EstadoLocalDashboard.svg)

*Figura 3.4.4-18 — Diagrama de sequência do CT96. Os LEDs externos foram dispensados, por isso a sinalização local é feita pelo LCD e pelo buzzer. O MQTT Explorer envia comandos e recebe `cmd/resposta`. O dashboard recebe as publicações em uma sessão MQTT própria. O contato físico do lacre não participa: a abertura é simulada pelo comando `lacre`. Fonte: elaboração do grupo, com base no firmware e no dashboard.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct96EstadoLocalDashboard.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct96EstadoLocalDashboard.mmd).

**Evidência:** a registrar na execução: o tempo até o `offline` no tópico `online`, o tempo até a mudança do dashboard e um único vídeo com o LCD, o buzzer, o dashboard e o MQTT Explorer.

<a name="artefato-12-ct97"></a>

##### CT97 — Navegação do LCD conferida com o dashboard

| Campo | Descrição |
|---|---|
| RF / RN | RF034; sem RN, porque o comportamento da interface é definido no próprio RF |
| Persona | P1 Geraldo — P1-C2 Acompanhamento |
| Configuração do ambiente | Firmware `bancada-3botoes` no protótipo de três botões em protoboard, alimentado só pelo cabo USB; LCD 16x2 I2C com SDA no GPIO21 e SCL no GPIO22; AVANÇAR no GPIO25 e VOLTAR no GPIO4; Wi-Fi de 2,4 GHz; EMQX Cloud; dashboard em modo **Dispositivo real**, com o mesmo `device_id` do ESP32, aberto no detalhe do equipamento; ciclo ativo, com a NF de remessa `NF-000123` registrada pelo dashboard; lacre fechado; fila vazia; GNSS sem fix; leitura da bateria desabilitada no firmware (`BATTERY_INPUT_ENABLED=0`); modo demonstração, em que 1 dia do ciclo dura 1 s; LCD apagado |
| Ação do usuário | 1. Tocar uma vez em AVANÇAR para acender o LCD. 2. Tocar em AVANÇAR seis vezes, parando em cada tela e comparando-a com o campo correspondente do dashboard. 3. Tocar em VOLTAR até percorrer as telas no sentido inverso e voltar à NF. 4. Ficar 15 s sem tocar nos botões |
| Resposta esperada | 1. O LCD acende sem trocar de tela. 2. As telas seguem a ordem NF, Prazo, Última posição, Bateria, Lacre e Conexão e, depois da Conexão, voltam à NF. Cada tela mostra o mesmo valor do dashboard: a NF de remessa; os dias fora; "sem fix ainda" e "GNSS sem fix"; "sem sensor" e "Sem leitura"; "Lacre INTEGRO" e "Íntegro"; "MQTT: conectado" e "Conectado ao broker"; "Fila: 0 eventos" e a fila local "0/8". 3. Da NF, VOLTAR vai para a Conexão e segue a ordem inversa até a NF. 4. O LCD e a luz de fundo apagam |
| Critério de reprovação | Reprova se algum botão não navegar na direção prevista, se a sequência não for circular ou se os campos equivalentes divergirem quando comparados no mesmo instante. |
| Situação | Aprovado, com ressalva na tela Prazo. Executado em 03/12/2026 |

![Diagrama de sequência do CT97: o operador percorre as seis telas do LCD com AVANÇAR e VOLTAR e compara cada uma com o campo correspondente do dashboard](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.svg)

*Figura 3.4.4-19 — Diagrama de sequência do CT97. O operador aciona os dois botões e compara as leituras exibidas pelo LCD e pelo dashboard. O dashboard só mostra o estado recebido pelo `status`; nenhum comando é enviado durante a navegação. Fonte: elaboração do grupo, com base no firmware e no dashboard.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.mmd).

**Resultado observado.** O primeiro toque em AVANÇAR acendeu o LCD na tela da NF. Com AVANÇAR, o LCD passou por esta sequência:

1. "NF da remessa" e `NF-000123`;
2. "Dia 6640/5" e "ATRASO: 6635 dia";
3. "Ultima posicao" e "sem fix ainda";
4. "Bateria" e "sem sensor";
5. "Lacre INTEGRO" e "fechado";
6. "MQTT: conectado" e "Fila: 0 eventos";
7. de novo a NF.

Com VOLTAR, o LCD foi da NF para a Conexão e seguiu por Lacre, Bateria, Última posição e Prazo ("Dia 6711/5" e "ATRASO: 6706 dia") até a NF. Cerca de 15 s depois do último toque, o LCD e a luz de fundo apagaram. No dashboard, a NF de remessa, "GNSS sem fix", a bateria "Sem leitura", o lacre "Íntegro", "Conectado ao broker" e a fila local "0/8" mostraram os mesmos valores do LCD.

**Ressalva na tela Prazo.** No vídeo, o dashboard mostra 6692 dias fora e, cerca de 17 s depois, o LCD mostra o dia 6711. As observações ocorreram em instantes diferentes no modo demonstração, em que 1 s representa 1 dia. O ensaio não confirma igualdade dos contadores no mesmo instante. O LCD também mostra o prazo total do ciclo, de 5 dias, e o atraso. O `status` não envia o prazo total, só os dias fora, por isso o dashboard mostra "Prazo previsto: Não informado" e "Atraso atual: 0 dias".

**Evidência:** [vídeo do ensaio](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct97NavegacaoLcd.mp4), com o LCD e o dashboard no mesmo vídeo.

<a name="artefato-12-ct98"></a>

##### CT98 — Dashboard aberto após uma violação do lacre

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF009, RF015; RN05 |
| Persona | P1 Geraldo — P1-C3 Lacre aberto |
| Configuração do ambiente | ESP32 online no EMQX Cloud, com ciclo ativo, lacre fechado e sem autorização de retirada vigente. Dashboard fechado, com o modo Dispositivo real configurado para o mesmo broker e `device_id`. |
| Ação do usuário | Com o dashboard fechado, provocar a violação e usar um cliente MQTT para verificar que o broker entrega `status` com `lacre = violado` e `RETAIN = 1` a uma nova assinatura. Em seguida, abrir o dashboard em uma nova sessão com o mesmo dispositivo, sem provocar outra violação. Se a montagem de três botões for usada, acionar a violação por comando `lacre` com valor `aberto` e registrar que a entrada foi simulada no firmware. |
| Resposta esperada | Após conectar e assinar o tópico `guaratracking/<device_id>/status`, o dashboard exibe **Violado** na primeira atualização com o `status` retido, sem depender de um novo evento `VIOLACAO_LACRE` nem de uma nova publicação periódica. O caso falha se, tendo recebido o `status` retido de violação, o painel exibir outro estado ou só mostrar a violação após uma nova publicação. |
| Situação | Aprovado em 03/12/2026 com ESP32 real e abertura do lacre simulada por comando MQTT. |

![Diagrama de sequência do CT98: com o dashboard fechado, a violação gera o status retido com o lacre violado; uma nova assinatura recebe esse status com RETAIN igual a 1 e o dashboard aberto em nova sessão mostra Violado na primeira atualização](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98DashboardNovaSessao.svg)

*Figura 3.4.4-20 — Diagrama de sequência do CT98. O contato físico do lacre não participa: a abertura é simulada por comando publicado no MQTT Explorer. Fonte: elaboração do grupo, com base no firmware e no dashboard.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98DashboardNovaSessao.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98DashboardNovaSessao.mmd).

**Evidência de bancada (03/12/2026).** O ensaio usou um ESP32 real na protoboard com o perfil `bancada-3botoes` e ciclo ativo. O comando MQTT `lacre=aberto` simulou a abertura sem autorização vigente.

- **Broker MQTT.** Após a abertura, um cliente abriu uma nova assinatura do tópico `guaratracking/<device_id>/status` e recebeu `lacre=violado`, `ciclo_ativo=true` e `RETAIN=1`. O indicador `RETAIN` veio do pacote MQTT.
- **Nova sessão do dashboard.** A violação foi provocada com o painel fechado. A gravação mostra o LCD indicando a violação, a abertura de uma janela anônima por volta de `00:20`, a conexão ao broker e a exibição de **Violado** assim que os dados da TAG aparecem, por volta de `00:30`. Nenhuma nova abertura do lacre foi provocada durante o carregamento. [Vídeo da nova sessão](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98AberturaNovaSessao.mp4)
- **Evidência complementar.** Na primeira gravação, o painel já estava aberto quando ocorreu a violação. Em `00:24`, o dashboard e o LCD indicam **Violado**. [Vídeo com o painel aberto](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98ViolacaoDashboard.mp4)

![Dashboard em nova sessão, conectado ao broker, com o lacre violado](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98AberturaNovaSessao.png)

*Figura 3.4.4-21 — Dashboard aberto em nova sessão durante o CT98, com o lacre violado recebido pelo `status` retido. Fonte: elaboração do grupo, gravação de bancada de 03/12/2026.*

![Dashboard e LCD do protótipo indicando o lacre violado](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct98ViolacaoDashboard.png)

*Figura 3.4.4-22 — Dashboard e LCD do protótipo com o lacre violado, com o painel já aberto no momento da violação. Fonte: elaboração do grupo, gravação de bancada de 03/12/2026.*

##### CT99 — Dashboard sem acesso ao broker

| Campo | Descrição |
|---|---|
| RF / RN | RF015, quanto à apresentação da telemetria no painel. A interrupção do acesso pelo navegador não equivale à ausência de comunicação da placa prevista na RN14. |
| Persona | P1 Geraldo — P1-C4 Falha |
| Configuração do ambiente | ESP32 ligado ao EMQX Cloud. Dashboard em modo Dispositivo real, com a telemetria da placa visível e o horário do último contato identificado. |
| Ação do usuário | Desconectar o computador da internet sem recarregar o dashboard nem desligar a placa. Observar o painel durante a interrupção. Restabelecer a internet e aguardar um novo `status`. |
| Resposta esperada | O painel avisa que perdeu a conexão com o broker e conserva os últimos valores com indicação de que estão desatualizados. Na reconexão, aplica o `status` retido sem remover a indicação. O aviso desaparece após chegar um `status` não retido. |
| Critério de reprovação | Reprova se o painel apagar a última telemetria durante a queda ou voltar a apresentá-la como atual antes do primeiro `status` novo. |
| Situação | Reteste de 25/11/2026 aprovado, com evidência física parcial complementada por teste automatizado. |

![Diagrama de sequência do CT99: com a rede do computador interrompida, o dashboard avisa a desconexão e marca os dados como desatualizados; na volta, aplica o status retido mantendo o aviso e só o remove com um status novo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99DashboardSemBroker.svg)

*Figura 3.4.4-23 — Diagrama de sequência do CT99. O sensor e a sinalização local não participam: a interrupção é só entre o computador e o broker. Fonte: elaboração do grupo, com base no dashboard.*

[Abrir diagrama em SVG](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99DashboardSemBroker.svg) · [Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99DashboardSemBroker.mmd).

**Evidência:** [vídeo do reteste](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99RetesteDesconexao.mp4) e [captura durante a interrupção](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99UltimoEstadoDashboard.png). Na gravação de tela com o ESP32 real, o painel preserva o lacre e a leitura de bateria. Em `00:36`, o cartão **Comunicação** mostra **Último estado da placa: conectado ao broker**. Após a retomada das atualizações, o cartão volta a exibir a conexão normal. O banner geral de desconexão não aparece no trecho registrado. O [teste automatizado no navegador](../src/frontend/e2e/mqtt-desconexao.spec.ts), com broker simulado, verificou o banner, a indicação de dados desatualizados e sua remoção após um `status` novo.

![Dashboard durante a interrupção, com os valores de lacre e bateria preservados e o selo de último estado da placa](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct99UltimoEstadoDashboard.png)

*Figura 3.4.4-24 — Dashboard durante a interrupção do acesso ao broker no CT99, com a última telemetria preservada. Fonte: elaboração do grupo, gravação de tela do reteste de 25/11/2026.*

<a name="artefato-12-ct102"></a>

##### CT102 — Operação integrada com LCD, buzzer e retorno da conexão

| Campo | Descrição |
|---|---|
| RF / RN | RF006, RF007, RF009, RF010, RF019, RF027, RF032, RF034; RN05, RN06, RN09, RN10 |
| Persona | P1 Geraldo — P1-C2 Acompanhamento e P1-C3 Lacre aberto |
| Pré-condições | Ciclo ativo e sem autorização de retirada. Lacre fechado. Dois botões de navegação, LCD e buzzer conectados. Leitura da bateria pelo divisor, no ambiente `bancada-artefato12-bateria-real`. Broker disponível e dashboard conectado. |
| Ação | Usar AVANÇAR e VOLTAR. Interromper o acesso do ESP32 ao broker. Abrir e fechar o anel, recuperar a conexão e conferir os eventos. Variar a tensão na entrada do divisor até a leitura passar de 26% para 19% e conferir o valor na tela Bateria do LCD e no dashboard. |
| Resposta esperada | A abertura sem autorização aciona LCD e buzzer, inclusive durante a queda da rede. Fechar o anel interrompe o buzzer. A reconexão envia `VIOLACAO_LACRE` e `LACRE_FECHADO`. O LCD e o `status` indicam 19% e o evento `BATERIA_BAIXA` ocorre uma vez. |
| Critério de reprovação | Algum botão não altera a tela no sentido esperado, o LCD ou o buzzer divergem do estado local, os eventos não chegam após reconectar, a leitura diverge entre LCD e painel ou o alerta de bateria baixa não é registrado. |
| Resultado em host | Firmware compilado para o computador com substitutos de GPIO, Wi-Fi e cliente MQTT. As duas escalas de leitura do ADC (bruta e pelo divisor) foram exercitadas. Passaram a navegação, o descarte de um pulso curto, a retirada autorizada sem alarme, a violação no LCD e no buzzer sem rede, o reenvio após restaurar o Wi-Fi simulado, a leitura de 19% com o evento correspondente e o desligamento do equipamento. O teste também confere duas saídas de LED, que vêm do ambiente `bancada-artefato12`, definido antes da dispensa dos LEDs. |
| Resultado físico | Não executado nesta entrega: o ensaio físico integrado fica como trabalho futuro, já sem os LEDs externos, que foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4). A tensão do divisor, o comportamento sob carga do buzzer e a entrega ao dashboard pela placa seguem nos CT90, CT91 e CT96 (ver [3.4.5](#prototipo-final-testes)). |

![Diagrama de sequência do CT102: os dois botões mudam a tela, a abertura sem rede gera sinalização local e eventos pendentes, a reconexão envia a fila e a leitura abaixo de 20% gera alerta no painel](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct102MontagemIntegrada.svg)

*Figura 3.4.4-25 — Fluxo de aceitação da montagem integrada. O diagrama representa o percurso a validar na placa. Fonte: elaboração do grupo com base no firmware e no contrato MQTT.*

[Fonte editável em Mermaid](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct102MontagemIntegrada.mmd) · [Teste em host](../src/firmware/tests/firmware_artefato12_tests.cpp) · [Roteiro da execução física](outros/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/roteiro-ensaio-artefato12.md).

<a name="artefato-12-figuras"></a>

#### Fotos do protótipo e do dashboard

A Figura 3.4.4-26 mostra a placa do grupo (versão 17, descrita na seção 3.3.6) na bancada, com o ESP32 encaixado e o LCD 16x2 com módulo I2C, o buzzer, os botões e as antenas ligados por cabos aos conectores da placa. As capturas do dashboard em modo MQTT com o ESP32 físico estão junto dos casos em que foram registradas (Figuras 3.4.4-4, 3.4.4-6, 3.4.4-9, 3.4.4-17, 3.4.4-21, 3.4.4-22 e 3.4.4-24).

![Placa do grupo na bancada, vista de cima, com o ESP32, o LCD 16x2 com módulo I2C, o buzzer, os botões e as antenas ligados por cabos](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/placaGrupoBancada.png)

*Figura 3.4.4-26 — Placa do grupo montada na bancada. Fonte: elaboração do grupo.*

#### Resultados

| CT | Situação | Resultado observado | O que falta |
|---|---|---|---|
| CT71 | Aprovado | A violação por comando gera `VIOLACAO_LACRE` no `evento` e o `status` passa a mostrar o lacre violado; o fechamento gera `LACRE_FECHADO` e o `status` volta a `integro`; conferido no LCD, no buzzer e no MQTT Explorer (seção 3.4.3) | Conferir a violação no dashboard |
| CT81 | Aprovado | Retirar o fio do anel gerou `VIOLACAO_LACRE` crítico e o `status` violado; recolocar gerou `LACRE_FECHADO` e o `status` íntegro; LCD e buzzer conferidos no ensaio | Texto do LCD legível no vídeo |
| CT86 | Aprovado | O JSON incompleto e o JSON com a chave `acao` repetida foram recusados com `ok:false` e `json_invalido`; o ciclo 4 seguiu ativo, o lacre íntegro e nenhuma autorização foi registrada; conferido no dashboard e na Serial | — |
| CT87 | Aprovado, com adaptação | Com o anel do lacre aberto, o encerramento pelo dashboard foi recusado com `lacre_aberto`; com o anel de volta, `LACRE_FECHADO` e `CICLO_ENCERRADO` com `ok:true`; conferido no LCD, no dashboard e na Serial | Botão CICLO não existe nos protótipos; queda de tensão ao tocar o buzzer |
| CT88 | Planejado para a placa v19 | Não executado na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5 | Executar na placa v19, com a abertura dentro e fora da janela de autorização |
| CT89 | Aprovado | Com o ciclo 8 ativo, abrir o anel gerou `VIOLACAO_LACRE` crítico, o `status` violado e o alerta "Violação de lacre" em Alertas; ao recolocar, `LACRE_FECHADO` e o `status` íntegro, com o alerta mantido; LCD e buzzer conferidos no ensaio | Texto do LCD legível no vídeo |
| CT90 | **Não executado no protótipo físico** | Contratos automatizados do firmware e do dashboard cobrem valores, falha e indisponibilidade; o registro anterior de 32% nas duas interfaces (seção 3.4.3) veio do potenciômetro, já removido, e não da bateria real | Medir pack e saída do divisor, calibrar a porcentagem e registrar em uma captura conjunta LCD, `status`, evento `BATERIA_BAIXA` e alerta no dashboard, com vídeo e logs |
| CT91 | **Não executado no protótipo físico** | Teste host cobre divisor, escala provisória e sequência 26→19→20→25→19→26→19; simulador cobre broker–dashboard | Montar e medir o divisor, calibrar a porcentagem e anexar vídeo/log com pack real, LCD, broker e dashboard |
| CT92 | Aprovado — evidência parcial | Em 01/12/2026, com o ATGM336H-5N no protótipo, o Serial registrou `fix=valido` 3 s depois do boot. O grupo relata que o LCD ("Ultima posicao"), o `status` (`gnss_fix` verdadeiro, `latitude`, `longitude` e `gnss_idade_s`) e o dashboard concordaram. O [vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92GnssFix.mp4) mostra o `status` no MQTT Explorer, com as coordenadas ilegíveis. | Planejados para a placa v19: captura redigida do `status`, foto do LCD na tela de posição, tela do dashboard e verificação do HDOP (RN08) |
| CT93 | Aprovado — evidência parcial | Em 02/12/2026, dentro do galpão, o LCD manteve a última posição com a idade crescendo e, de volta ao ar livre, voltou a "Ultima posicao ha 0 s". Em 03/12/2026, sem visada do céu, o `status` passou a `gnss_fix` falso, manteve a última `latitude` e `longitude` e a `gnss_idade_s` cresceu de 25 s para 35 s; o `evento` trouxe `motivo` `sem_fix` com `satelites` 0 (vídeos e prints) | Planejados para a placa v19: registrar o tipo `GNSS_SEM_FIX` legível, a volta do sinal no `status` (`gnss_fix` verdadeiro) com o `GNSS_RECUPERADO` e o aviso de posição antiga no dashboard |
| CT94 | Aprovado | Sem Wi-Fi, a abertura e o fechamento do anel ficaram na fila, que chegou a 7 eventos; com a rede de volta, os 7 chegaram ao broker na ordem, com o `uptime_ms` original, e o `status` informou a fila vazia; conferido no LCD e no log do broker | Registrar o alerta no dashboard depois do reenvio |
| CT95 | Aprovado | Com a senha errada, o broker recusou a conexão (`estado=4`) e nenhuma mensagem do dispositivo chegou a ele; o LCD mostrou "MQTT: sem sinal" e a fila subindo até 8 eventos, com a violação e o fechamento do anel; o dashboard manteve a conexão perdida e o lacre íntegro; com a senha correta, o dispositivo voltou a `online` | Conferir no broker o reenvio da fila depois da reconexão |
| CT96 | Planejado para a placa v19 | Não executado na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5 | Executar na placa v19, registrar separadamente o tempo até o `offline` no tópico `online` e até a mudança do dashboard e gravar o LCD, o buzzer, o dashboard e o MQTT Explorer no mesmo vídeo |
| CT97 | Aprovado, com ressalva | AVANÇAR e VOLTAR percorreram as seis telas em ordem circular nos dois sentidos; NF, ausência de fix e de sensor de bateria, lacre, conexão e fila coerentes com o dashboard; LCD apagou após cerca de 15 s. Os dias fora foram lidos em instantes diferentes | Enviar o prazo total no `status` e mostrar no dashboard o prazo e o atraso; repetir na placa do grupo |
| CT98 | Aprovado em 03/12/2026 | Uma nova assinatura recebeu `lacre=violado` com `RETAIN=1`. O dashboard exibiu **Violado** na primeira atualização da nova sessão, após a abertura simulada com ESP32 real. | — |
| CT99 | Aprovado no reteste de 25/11/2026 — evidência física parcial | A gravação com ESP32 real mostra a última telemetria preservada, o selo **Último estado da placa** e a retomada das atualizações. O banner geral e a indicação de desatualização foram verificados no teste automatizado com broker simulado. | Registrar o banner geral durante um ensaio com ESP32 real. |
| <a name="artefato-12-ct100"></a>CT100 | Aprovado em simulação, sem ensaio de campo | Posições simuladas pelo painel por ruas entre a usina (Inteli) e a oficina (Poli USP): o ativo com NF seguiu para a oficina e o ativo sem NF gerou aviso de alta prioridade. O painel avaliou a cerca com posições simuladas e, quando aplicável, publica o comando `alarme` para a placa; o GNSS não se moveu de fato. | Evidência: [Vídeo da Sprint Review de 04/12/2026](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct100CercaTrajetoSimulado.mp4), com cartela de abertura, cercas no mapa, trajeto e aviso. Além dessa visualização, há também a possibilidade de acessar o link a seguir para visualizar no drive: [Link para acesso no Google Drive](https://drive.google.com/file/d/11_raxUiK-zHPFgoytmqiQf-HJCQ2PMz0/view?usp=sharing) |
| CT101 | Aprovado em simulação, sem ensaio de campo | O painel exibiu o comando `alarme` de 10 s enviado ao dispositivo na saída sem NF. O trecho não registra o buzzer da placa tocando. | Evidência: [Vídeo da Sprint Review de 04/12/2026](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct100CercaTrajetoSimulado.mp4), com cartela de abertura, cercas no mapa, trajeto e aviso. Além dessa visualização, há também a possibilidade de acessar o link a seguir para visualizar no drive: [Link para acesso no Google Drive](https://drive.google.com/file/d/11_raxUiK-zHPFgoytmqiQf-HJCQ2PMz0/view?usp=sharing) |
| CT102 | Aprovado em host nos dois perfis. Ensaio físico como trabalho futuro, sem os LEDs dispensados (Tabela 3.3.7-4) | As saídas observadas no firmware foram coerentes com os comandos dos botões, a abertura autorizada, a violação, o fechamento, a reconexão, o ADC e o desligamento lógico | — (ver [3.4.5](#prototipo-final-testes)) |


<a name="artefato-12-conclusoes"></a>

#### Conclusões preliminares

A montagem física online demonstrou a detecção do lacre, a sinalização local, o alerta no dashboard e a recusa de encerramento com lacre aberto. O ensaio de navegação demonstrou os dois botões e o LCD I²C. Os LEDs externos foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4), e a violação é sinalizada pelo LCD e pelo buzzer.

**Lacre.** A violação gera `VIOLACAO_LACRE`, atualiza o `status` retido e aciona o LCD e o buzzer; o fechamento gera `LACRE_FECHADO` e devolve o lacre a íntegro (CT71). Com o lacre físico ligado ao GPIO27, o encerramento do ciclo é recusado enquanto o lacre está aberto e aceito depois que ele é fechado (CT87), o que confirma que a regra de encerramento depende do estado real do lacre, e não apenas do comando recebido. Com o anel físico, a retirada gera a mesma violação, com o evento marcado como crítico (CT81), e, com o ciclo ativo, o dashboard abre o alerta de violação, que continua aberto até ser tratado (CT89).

**Comandos.** O ESP32 valida o pedido inteiro antes de executá-lo: JSON incompleto ou com chave repetida é recusado com `json_invalido`, sem alterar o ciclo, o lacre ou a autorização (CT86). Nos comandos cuja resposta chega ao dashboard, este apresenta a execução ou a recusa. Uma resposta pode não chegar, por exemplo, em caso de desconexão: nesse caso, o painel indica espera esgotada e o operador deve conferir estado e eventos antes de repetir a ação.

**Conexão.** Com a senha do broker errada, a conexão é recusada a cada tentativa e nada do dispositivo chega ao broker, mas o ESP32 continua funcionando: o LCD avisa a falha de conexão, a violação e o fechamento do lacre aparecem no equipamento e ficam guardados na fila local (CT95). O reenvio depois que a conexão volta foi acompanhado no broker no CT94, com queda do Wi-Fi: os sete eventos guardados chegaram na ordem, sem perda. Com a senha do broker corrigida (CT95), o reenvio ainda não foi acompanhado.

**Consulta no LCD.** Os botões AVANÇAR e VOLTAR percorrem as seis telas em ordem circular nos dois sentidos, e a NF, a indicação de posição indisponível, a ausência do sensor de bateria, o lacre, a conexão e a fila coincidem com o dashboard; o LCD apaga cerca de 15 s depois do último toque (CT97). O prazo total do ciclo ainda não vai no `status`, por isso o dashboard não mostra o prazo nem o atraso que aparecem no LCD.

**Dashboard.** No CT98, quem abriu o painel depois de uma violação viu o lacre como violado na primeira atualização recebida, sem novo evento, pois o broker entregou o `status` retido. Esse resultado não garante disponibilidade permanente: no MQTT 3.1.1, mensagens retidas com QoS 0 podem ser descartadas pelo servidor, e QoS 0 não confirma a entrega ([OASIS, especificação MQTT 3.1.1, seções 3.3.1 e 4.3](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/mqtt-v3.1.1.html)). Quando o computador perde o acesso ao broker, o painel conserva a última telemetria e indica que ela é o último estado conhecido da placa, e volta ao normal com as próximas atualizações (CT99). O aviso geral de desconexão foi confirmado apenas no teste automatizado com broker simulado.

**Posição.** Com o módulo ATGM336H-5N, o dispositivo obtém o fix poucos segundos depois de ligado e publica a última posição com a idade (CT92). Quando o sinal se perde, o LCD e o `status` mantêm a última posição e a idade cresce, em vez de a coordenada ser apagada (CT93); a volta do sinal no `status` e o aviso de posição antiga no dashboard ficam planejados para a placa v19. Isso atende à necessidade de saber onde o equipamento foi visto pela última vez e há quanto tempo.

**Bateria.** Os testes automatizados cobrem o alerta abaixo de 20% e o rearme acima de 25%. Na versão final, a placa v17 não tem o divisor da bateria, então a tensão não é lida e os CT90 e CT91 não foram executados ([seção 3.4.5](#prototipo-final-testes)).

**Próximo ensaio integrado.** O CT102 verificou no computador a lógica do firmware nos dois perfis. O ensaio físico integrado fica como trabalho futuro, já sem os LEDs, que foram dispensados. O roteiro de registrar os instantes de abertura, sinalização local, recepção no broker e exibição do alerta continua válido para separar a latência da conexão do tempo de detecção.

**Pontos de atenção.** No CT87, o ESP32 reiniciou por subtensão logo após o acionamento do buzzer ligado ao GPIO13; o contexto do ciclo foi restaurado da memória não volátil, mas a alimentação do buzzer precisa ser revista. No CT89, com o mesmo anel, a violação não reiniciou o ESP32. A precisão da posição (HDOP) ainda não foi verificada, e o comportamento do LCD e do buzzer durante a perda e a volta da conexão com o broker (CT96) fica planejado para a placa v19.


### 3.4.5. Protótipo Final do Projeto (sprint 5)	

Esta seção apresenta a versão final do protótipo do GuaráTracking: a placa do grupo v17, a case em MDF, o firmware e o painel da Sprint 5, além da situação dos casos de teste nessa versão. Ela parte da seção 3.4.4. Os ensaios e as figuras de lá são citados pelo número e não se repetem aqui.

**Pontos levantados pelos professores.** A devolutiva da seção 3.4.4 (Artefato 12) apontou três melhorias. A situação de cada uma na versão final é esta:

- **Validação física da leitura da bateria (CT90 e CT91).** Não atendida nesta entrega. A v17, montada na case, não tem o divisor da bateria, então a placa não lê a tensão. Em 16/12/2026, as tensões foram medidas com multímetro em bancada, em valores aproximados (3,7 V por célula, 7,4 V na saída da proteção BMS e 5,0 V na saída do LM2596), o que confirma as tensões da cadeia de alimentação, mas não a leitura pelo ESP32. A v18 e a v19 já trazem o divisor e foram usinadas; a calibração e os CT90 e CT91 ficam para a montagem da v19.
- **Reenvio dos eventos após a reconexão (CT95 e CT102).** Atendida em parte. O reenvio foi comprovado no broker com o ESP32 físico no [CT94](#artefato-12-ct94): depois da queda do Wi-Fi, os sete eventos guardados chegaram na ordem, com o `uptime_ms` original. No CT95, com a senha do broker corrigida, o `status` informou a fila vazia, mas o reenvio de cada evento não foi acompanhado no broker. O CT102 segue aprovado só em host. Os dois ficam para o ensaio integrado na v19.
- **Estabilidade da alimentação ao acionar o buzzer (CT87).** Atendida em parte. No CT89, com o mesmo anel, o ESP32 não reiniciou. Na versão final, a placa deixou o USB do computador e passou a ser alimentada pelas células 18650 e pelo regulador LM2596 (Tabela 3.4.5-1), mas a regulação sob carga, com o buzzer tocando, ainda não foi medida.

Os LEDs informacionais do barema também saíram: os LEDs externos foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4), e o dispositivo sinaliza a violação pelo LCD e pelo buzzer (RF032). Por isso, o ensaio físico integrado do CT102 fica como trabalho futuro, sem os LEDs. A Tabela 3.3.7-4 reúne os pontos dos professores sobre as outras seções.

<a name="prototipo-final-mudancas"></a>

#### O que mudou desde a 3.4.4

**Tabela 3.4.5-1 — Versão final do protótipo em relação à Sprint 4.**

| Parte | Na seção 3.4.4 | Na versão final | Situação |
|---|---|---|---|
| Placa | v17 em bancada, com módulos ligados por cabos (Figura 3.4.4-26) | [Placa v17](../src/firmware/placa_do_grupo/README.md), a mesma da 3.4.4, agora dentro da case: lacre (J7, R1 de 1 kΩ e C1 de 100 nF), energia (J8, SW4, J9 e J10), J5 vazio e sem solda, e C2 e J11 reservados ao módulo 4G, que não foi instalado. A montagem da v19 fica para os próximos passos. A v19 mantém o divisor da v18 e afasta os furos do J7. As duas versões foram usinadas e seguem sem solda | Montada e ligada pela bateria, sem o USB do computador (Figura 3.4.5-1). Sem o divisor, a placa não lê a tensão da bateria |
| Microcontrolador | ESP32 DevKitC | ESP32 DevKitC com módulo ESP32-32U e antena Wi-Fi externa, que sai pela parede da case | Montado na v17 |
| Alimentação | USB do computador | Duas células 18650 em série, proteção BMS 2S, chave SW4, regulador LM2596 (5,0 V medidos na saída, sem carga, no ensaio registrado no README da placa) e carregador IP2326 | Ligada na montagem: a placa funciona pela bateria (Figura 3.4.5-1). Em 16/12/2026, as tensões medidas em bancada com multímetro, em valores aproximados, foram de 3,7 V em cada célula, 7,4 V na saída da proteção BMS e 5,0 V na saída do LM2596; o carregador IP2326 também funcionou em bancada. O disparo da proteção BMS, a regulação sob carga e a autonomia não foram ensaiados |
| Lacre | Anel de fio no GPIO27, em protoboard (CT89) | Entrada do lacre no J7 da v17 (R1 e C1), para o anel de fio | Violação pelo anel mostrada no [vídeo de demonstração](https://youtu.be/FUAS-HSJmuE), com o protótipo na case, sem caso de teste formal nessa montagem; o ensaio formal na case fica como trabalho futuro |
| Botões | AVANÇAR e VOLTAR na placa ou na protoboard | AVANÇAR e VOLTAR trocados por botões de painel maiores, na tampa da case, ligados à placa por jumpers; ON/OFF (SW1) soldado na placa | Ligados na montagem da case |
| Case | Prévia 3D, sem fabricação (3.4.3) | MDF de 3 mm cortado a laser, em três andares (células; placa e energia; LCD e botões na tampa), com sela para abraçadeiras (proposta A da 3.4.3) | Cortada e montada com a placa dentro (Figura 3.4.5-3). [Arquivos de corte e modelo 3D](outros/3-desenvolvimento-resultados/3.4.5-prototipo-final/case-mdf-v18/), desenhados sobre a v18, que tem as mesmas medidas da v17 |
| LCD | Seis telas (CT97) | Sete telas: a nova mostra o nome da placa no broker e abre ao ligar | Verificado nos testes em computador |
| Comandos no firmware | Comandos da 3.4.3 e `alarme` | `alarme` repetido pelo mesmo ativo e motivo em até 2 min responde `duplicado` sem reiniciar o buzzer; `ciclo_encerrar` com valor `forcado` fecha o ciclo mesmo com lacre aberto ou sem NF de retorno; `cercas` faz a placa, no modo economia, enviar com mais frequência perto da usina e da oficina (RN26) | Verificado nos testes em computador ([CT104](#ct104)) |
| Painel | Telemetria, comandos e alertas em MQTT | Cerca virtual com troca automática da etapa (RF036, RN23), central de avisos e `alarme` para a placa (RF037, RN24), login com três perfis (RF021, RN15), navegação por perfil, auditoria de evidências, localização do usuário no mapa e encerramento forçado do ciclo | Cerca e alarme aprovados em simulação (CT100 e CT101). Acesso sem credencial recusado no [CT105](#ct105). Auditoria verificada com ESP32 físico |

<a name="prototipo-final-figuras"></a>

#### Figuras da versão final

O [vídeo de demonstração](https://youtu.be/FUAS-HSJmuE) (2 min 24 s, também no README) mostra o protótipo funcionando com o painel, da abertura do ciclo ao encerramento, passando pela violação do lacre, feita pelo anel com o protótipo na case de MDF. Os cadastros são fictícios, a posição no mapa é simulada e as cenas do painel foram gravadas antes do login por perfil.

A Figura 3.4.5-1 mostra a placa v17 fora da case, com todos os módulos ligados e alimentada pela bateria, sem o cabo USB. A Figura 3.4.5-2 mostra a fiação da tampa durante a montagem, e a Figura 3.4.5-3, o protótipo fechado na case.

![Placa v17 vista de cima, ligada pela bateria e sem cabo USB: ESP32 com antena Wi-Fi externa, módulo GNSS, regulador LM2596, proteção BMS, carregador, suporte com as duas células 18650 e a tampa da case com o LCD e os botões VOLTAR e AVANÇAR ligados por jumpers](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/placa-v17-montada.jpg)

*Figura 3.4.5-1 — Placa v17 fora da case, com os módulos ligados e alimentada pela bateria. Fonte: foto do grupo.*

![Montagem da case com a tampa aberta: por trás da tampa, os botões VOLTAR e AVANÇAR e o LCD ligados à placa v17 por jumpers; a placa, o regulador LM2596, a proteção BMS, o suporte das células 18650 e a parede lateral com a passagem dos cabos ficam sobre a bancada](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/tampa-case-fiacao.jpg)

*Figura 3.4.5-2 — Fiação da tampa da case durante a montagem: botões e LCD ligados à placa v17 por jumpers. Fonte: foto do grupo.*

![Protótipo fechado na case de MDF, com o LCD, os botões VOLTAR e AVANÇAR, a gravação GuaraTracking e os furos do buzzer na tampa e a antena Wi-Fi na lateral](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/prototipo-na-case.jpg)

*Figura 3.4.5-3 — Protótipo montado na case de MDF. Fonte: foto do grupo.*

O painel da versão final é o mesmo da 3.4.4, mais as telas da Sprint 5. As Figuras 3.4.5-4 e 3.4.5-5 mostram a cerca virtual no teste de trajeto do painel, em Demonstração: um ativo com NF e outro sem NF percorrem o mesmo trajeto entre a cerca da usina e a cerca de uma oficina fictícia. O ativo com NF muda de etapa ao sair da usina e ao entrar na oficina. O ativo sem NF não muda de etapa e gera o alarme de saída sem NF. O [vídeo da Sprint Review de 04/12/2026](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct100CercaTrajetoSimulado.mp4) mostra o mesmo tipo de teste em outro trajeto, do Inteli à Poli USP (CT100 e CT101).

![Mapa do painel com a cerca da usina, a cerca da Oficina Alfa Motores e o trajeto entre elas; o ponto em vermelho perto da usina marca o alarme do ativo sem NF](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/painel-cerca-trajeto-mapa.png)

*Figura 3.4.5-4 — Mapa "Onde estão" depois do teste de trajeto: cercas virtuais da usina e da oficina, trajeto percorrido e ponto do alarme na saída da usina. Ativos, oficina e posições simulados pelo painel. Fonte: captura do painel, 15/12/2026.*

![Linha do tempo do teste de trajeto com cinco eventos: saída da usina e entrada na oficina do ativo com NF, alarme de saída sem NF e passagens pelas cercas sem mudança de etapa do ativo sem NF](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/painel-cerca-linha-do-tempo.png)

*Figura 3.4.5-5 — Linha do tempo do mesmo teste. O ativo com NF muda de etapa pelas cercas; o ativo sem NF gera o alarme de alta prioridade e não muda de etapa. Fonte: captura do painel, 15/12/2026.*

A Figura 3.4.5-6 mostra a auditoria de evidências com um registro de telemetria da ESP32 física.

![Tela de auditoria do painel com o registro AUD-ESP32-MQTT, de origem ESP32 físico e tipo Log MQTT, encontrado pelos filtros de caso de teste e origem após recarregar a página](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/auditoria-esp32-mqtt.png)

*Figura 3.4.5-6 — Auditoria de evidências no painel: o registro da telemetria da ESP32 física continuou disponível depois do reinício da placa e da recarga da página. Fonte: captura do painel, 14/12/2026.*

<a name="prototipo-final-fluxo"></a>

#### Fluxo alterado: cerca virtual e alarme remoto

O fluxo que mudou na Sprint 5 é o da cerca virtual. Antes, a etapa do ativo era registrada à mão no painel. Agora o painel decide a etapa pela posição recebida e, na situação de risco, envia o `alarme` para a placa. A Figura 3.4.5-7 descreve esse fluxo, ensaiado em simulação nos CT100 e CT101 e com uma observação em campo em 07/12/2026.

```mermaid
sequenceDiagram
    autonumber
    participant D as Dispositivo (ESP32 + GNSS)
    participant B as Broker EMQX
    participant P as Painel (cerca virtual)
    actor G as Geraldo (PCM)
    loop cerca de uma vez por minuto
        D-)B: status (latitude, longitude, gnss_fix, lacre)
        B-)P: status
        P->>P: compara a posição com as cercas (margem e confirmação da RN23)
    end
    alt ativo com NF de remessa cruzou a borda
        P->>P: troca a etapa (a caminho, na oficina, de volta)
        P-->>G: histórico da etapa no ativo
    else ativo sem NF saiu da usina ou lacre aberto fora de área autorizada
        P-->>G: aviso de alta prioridade na central de avisos
        P-)B: cmd {acao: alarme, segundos, chave}
        B-)D: cmd
        alt mesma chave nos últimos 2 min
            D-)B: cmd/resposta {ok: true, duplicado: true}
        else alarme novo
            D->>D: toca o buzzer pelo tempo pedido (até 30 s)
            D-)B: cmd/resposta {ok: true, segundos}
        end
        B-)P: cmd/resposta
    end
```

*Figura 3.4.5-7 — Diagrama de sequência da cerca virtual e do alarme remoto. Uma posição sem fix atual não conta como leitura para a troca de etapa. Fonte: elaboração do grupo com base no firmware (`src/firmware/main.cpp`) e nas regras da cerca no painel.*

<a name="prototipo-final-testes"></a>

#### Situação dos testes na versão final

**Tabela 3.4.5-2 — Casos de teste e verificações na versão final.**

| Caso ou verificação | Requisitos | Situação | Resultado e evidência | Limite |
|---|---|---|---|---|
| Testes do firmware em computador | RF037, RN25 | Aprovados em 16/12/2026 | [`src/scripts/verify-host.sh`](../src/scripts/verify-host.sh) passou, incluindo a tela com o nome da placa, o encerramento forçado e o descarte do alarme repetido | Sem hardware: GPIO, Wi-Fi e MQTT são substitutos de teste |
| [CT104](#ct104) — testes automatizados da Sprint 5 | RF011, RF016, RF036; RN11, RN23, RN25, RN26 | Aprovado em host em 15/12 e 16/12/2026 | Testes do painel e do firmware no computador: encerramento forçado, posição sem fix atual, confirmação da saída, remoção de oficina, tela de identificação e intervalo por proximidade | Sem a placa e sem medição de consumo |
| [CT105](#ct105) — acesso sem credencial válida | RF021; RN15; RNF06.1 | Aprovado em 16/12/2026 | Sem conta válida, o painel mostra só o login e o banco não devolve linhas nem aceita gravação (Figura 3.4.5-8) | Não cobre o broker nem a permissão por operação |
| Teste de guerrilha do painel ([registro](outros/3-desenvolvimento-resultados/3.4.5-prototipo-final/teste-de-guerrilha.md)) | — | Não é caso de teste | Três participantes de fora do grupo, um em cada perfil: 10 das 11 tarefas concluídas sem ajuda. Na outra, o participante confundiu o horário da posição com o do último sinal da TAG | Amostra pequena; parte das tarefas em Demonstração; commit testado não registrado |
| Auditoria com ESP32 física (AUD-ESP32-MQTT) | — | Aprovado em 14/12/2026 | Registro de origem **ESP32 físico** cadastrado, mantido durante o reinício da placa e recuperado após recarregar o painel ([horários](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/auditoria-esp32/resultado-reconexao-esp32.txt) · Figura 3.4.5-6) | Persistência no mesmo navegador e endereço; sem identificação do usuário |
| Paridade do painel entre Demonstração e MQTT | — | Executado em 08/12/2026 | As telas têm estrutura comum; os relatórios seguem indisponíveis no modo MQTT ([roteiro de reprodução](../src/frontend/README.md#paridade-do-dashboard-sem-hardware)) | Simulador MQTT e broker local, sem ESP32 física |
| CT100 — cerca no trajeto | RF036; RN23 | Aprovado em simulação | O ativo com NF muda de etapa pelas cercas (Figuras 3.4.5-4 e 3.4.5-5) | Posições simuladas pelo painel; o GNSS não se moveu |
| CT101 — alarme na saída sem NF | RF037; RN23 | Aprovado em simulação | O painel envia o `alarme` ao dispositivo na saída sem NF (Figura 3.4.5-5) | O buzzer da placa não foi registrado nesse ensaio |
| Observação em campo de 07/12/2026 | RF036; RN23 | Não é caso de teste | Troca automática para "Em reparo" e "Na usina sem baixa" com o protótipo em protoboard (ver "Cerca virtual em campo", abaixo) | Sem ensaio de campo formal; o lacre na oficina sem NF e o buzzer não foram observados |
| Ensaio da v17 na case (lacre, buzzer e painel) | RF006, RF009, RF032; RN05 | Trabalho futuro | Não executado na versão final: abrir e fechar o anel com a placa fechada na case, conferir o buzzer e o alerta no painel | Até esse ensaio, o lacre, o buzzer e o alerta só têm ensaio formal em protoboard (CT87 e CT89) |
| CT88 e CT96 | RF006–RF010, RF032; RN05, RN06, RN09 | Planejados para a placa v19 | Não executados na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5; o CT96 está detalhado na Tabela 3.4.5-3 | Não executados na placa montada na case |
| CT90 e CT91 | RF009, RF019, RF027, RF034; RN10 | Não executados | A v17 não tem o divisor da bateria, então a placa não lê a tensão | A leitura e a calibração dependem de uma placa com o divisor |
| [CT102](#artefato-12-ct102) | RF006, RF007, RF009, RF010, RF019, RF027, RF032, RF034; RN05, RN06, RN09, RN10 | Trabalho futuro | Aprovado em host. Os LEDs foram dispensados na Sprint 4, por proposta do grupo com o acordo do professor (Tabela 3.3.7-4), e a lógica dos botões, do lacre, da reconexão e da bateria continua coberta pelos testes em computador | Ensaio físico integrado não executado nesta entrega |

<a name="prototipo-final-cts-gravados"></a>

A Tabela 3.4.5-3 reúne os dados de seis casos da 3.4.4. Os ensaios registrados (CT87, CT89, CT92, CT93 e CT100) são da Sprint 4, em protoboard ou em simulação, e não da placa v17 montada na case; o CT96 não foi executado. O commit testado não foi registrado nos ensaios: os SHAs marcados como inferidos são os mais prováveis pela data do ensaio, pelos logs e pelos vídeos.

**Tabela 3.4.5-3 — Consolidação dos CT87, CT89, CT92, CT93, CT96 e CT100.**

| CT | Requisitos | SHA | Ambiente | Entrada | Esperado | Observado | Evidência | Estado |
|---|---|---|---|---|---|---|---|---|
| [CT87](#artefato-12-ct87) | RF016, RF035; RN11 | `e238d3c`, inferido (`bancada-3botoes-anel`) | Protótipo de 3 botões em protoboard, lacre como anel no GPIO27, dashboard em modo MQTT; 30/11/2026 | Pedir o encerramento do ciclo 4 pelo dashboard com o anel aberto e, depois, com o anel fechado e a NF de retorno registrada | Recusa com `lacre_aberto` com o anel aberto; `CICLO_ENCERRADO` com o anel fechado | Recusa às 16:15:35 e encerramento às 16:15:58, conferidos no LCD, no dashboard e na Serial. Na primeira abertura, o ESP32 reiniciou por subtensão ao tocar o buzzer | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.mp4) · [Serial](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct87EncerramentoLacre.serial.txt) | Aprovado, com adaptação: sem botão CICLO, o encerramento é pedido pelo dashboard |
| [CT89](#artefato-12-ct89) | RF006, RF009, RF032; RN05 | `b7b71d1`, inferido (`bancada-3botoes-anel`) | Protótipo de 3 botões em protoboard, anel no GPIO27, dashboard em modo MQTT com o ESP32 físico; 03/12/2026 | Retirar e recolocar o anel com o ciclo 8 ativo e sem autorização de retirada | `VIOLACAO_LACRE` crítico, LCD, buzzer e alerta no dashboard; o alerta continua aberto após o fechamento | `VIOLACAO_LACRE` às 19:35:39 e `LACRE_FECHADO` às 19:36:01; alerta mantido em Alertas; LCD e buzzer conferidos em bancada; sem reinício do ESP32 | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mp4) · [Log MQTT](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct89ViolacaoAnel.mqtt.txt) | Aprovado |
| [CT92](#artefato-12-ct92) | RF005, RF009, RF015; RN08 | `45f82d4`, inferido (`bancada-3botoes`) | GNSS ATGM336H-5N pela UART, antena com visada do céu; 01/12/2026 | Aguardar o primeiro fix e consultar o LCD, o `status` e o dashboard | `gnss_fix` verdadeiro, latitude, longitude e idade no `status` e no dashboard; "Ultima posicao" no LCD | Fix válido 3 s depois do boot; o vídeo mostra o `status` no MQTT Explorer, com as coordenadas ilegíveis | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct92GnssFix.mp4) | Aprovado, com evidência parcial: o registro do LCD e do dashboard e a verificação do HDOP ficam planejados para a placa v19 |
| [CT93](#artefato-12-ct93) | RF005, RF009, RF031; RN08, RN22 | 02/12: `45f82d4` ou `ffb6d84`; 03/12: `b7b71d1`; inferidos | Antena dentro de galpão, sem visada do céu; 02/12 e 03/12/2026 | Bloquear o sinal do GNSS e restaurá-lo | Um único `GNSS_SEM_FIX`, última posição mantida e datada, aviso de posição antiga no dashboard; um único `GNSS_RECUPERADO` na volta | `status` com `gnss_fix` falso, última posição mantida e idade de 25 s para 35 s; `evento` com `motivo` `sem_fix`; volta do sinal só no LCD | [Vídeo de 02/12](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93GnssPerdaFix.mp4) · [Vídeo de 03/12](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct93GnssPerdaFixMqtt.mp4) | Aprovado, com evidência parcial: o tipo `GNSS_SEM_FIX` legível, a volta no `status` com `GNSS_RECUPERADO` e o aviso no dashboard ficam planejados para a placa v19 |
| [CT96](#artefato-12-ct96) | RF008, RF009, RF010, RF032; RN05, RN09 | Não executado; firmware previsto em 16/12/2026: `8cbb559` (`bancada-3botoes`) | Previsto: placa do grupo, ponto de acesso usado só pelo ESP32, EMQX Cloud, keep-alive de 30 s | Desligar e religar o ponto de acesso; enviar `lacre` aberto, repetido e fechado | `offline` pelo Last Will; LCD e dashboard com o mesmo estado, exceto na espera pelo Last Will; comando repetido recusado com `lacre_ja_aberto` | Não executado | — | Planejado para a placa v19: não executado na versão final, porque os imprevistos na montagem do protótipo final consumiram o prazo da Sprint 5, e o grupo priorizou concluir a montagem |
| [CT100](#artefato-12-ct100) | RF036; RN23 | `26d862c`, inferido (painel) | Painel com posições simuladas, sem GNSS em movimento | Dois ativos, um com NF e outro sem NF, no trajeto simulado da usina (Inteli) à oficina (Poli USP) | O ativo com NF muda de etapa pelas cercas; o ativo sem NF gera aviso de alta prioridade | Como esperado, em simulação; o GNSS não se moveu | [Vídeo](../assets/3-desenvolvimento-resultados/3.4.4-prototipo-fisico-online/ct100CercaTrajetoSimulado.mp4) · [Google Drive](https://drive.google.com/file/d/11_raxUiK-zHPFgoytmqiQf-HJCQ2PMz0/view?usp=sharing) | Aprovado em simulação, sem ensaio de campo |

**O que esta seção não comprova.** A v17 foi montada na case e funciona pela bateria, mas não há ensaio formal nessa montagem. A violação pelo anel com o protótipo na case aparece no vídeo de demonstração, mas não foi registrada como caso de teste; o ensaio formal do lacre, do buzzer e do alerta no painel com a placa fechada na case fica como trabalho futuro (Tabela 3.4.5-2). O disparo da proteção BMS, a regulação sob carga e a autonomia continuam sem ensaio físico, e a placa não lê a tensão da bateria, porque a v17 não tem o divisor. No modo economia, o `alarme` enviado pelo painel não chega à placa enquanto ela dorme (seção 3.3.7). A cerca virtual e o alarme remoto têm resultado em simulação e uma observação em campo, sem ensaio de campo formal. O GuaráTracking não envia notificações por SMS nem por e-mail: os alertas aparecem na central de avisos do painel, no LCD e no buzzer do dispositivo. O aviso por e-mail ao responsável do ciclo (RF018) e o escalonamento por e-mail (RF030) continuam planejados.

#### Cerca virtual em campo

**Observação em campo de 07/12/2026 (não é um caso de teste).** Com o protótipo em protoboard `prototipo-001-luiz` e cercas de teste no campus, o painel levou o ativo de "Indo para a oficina" a "Em reparo" cerca de 30 s depois de o protótipo estar dentro da cerca de oficina (18h08); o protótipo levado para a cerca "usina teste" passou a "Na usina sem baixa" (18h14), e o ciclo foi encerrado com a NF de retorno. A saída da oficina ("Voltando") desse dia coincidiu com um clique em "Registrar saída da oficina" no painel e por isso não conta como troca automática. O lacre na oficina sem NF e o buzzer não foram observados.

<a name="ct104"></a>

#### CT104 — Testes automatizados da cerca e do ciclo (Sprint 5)

**Objetivo.** Conferir no computador, sem placa, as regras que a Sprint 5 acrescentou: encerramento forçado (RN25), posição sem fix atual fora da cerca (RN23), confirmação da saída, remoção de oficina e intervalo por proximidade das cercas (RN26).

**Versão e ambiente.** `develop` no commit `9c4d3c9`, em Windows 11, com Node.js 24.15 e g++ 16.2, sem placa.

**Passos.**

1. Em `src/frontend`, instalar as dependências com `npm ci` e rodar `npm run test:domain` e `npm test`.
2. Na raiz do repositório, rodar [`src/scripts/verify-host.sh`](../src/scripts/verify-host.sh), que compila e executa os testes do firmware no computador.

**Resultado esperado.** Todos os testes aprovados. Entre eles, o comando `forcado` encerra o ciclo mesmo com lacre aberto ou sem NF de retorno, a posição sem fix atual não muda a etapa, a tela de identificação mostra o nome da placa e o comando `cercas` escolhe o intervalo entre perto, em trânsito e longe.

**Resultado (16/12/2026): aprovado.**

| Conjunto | Aprovados |
|---|---|
| `npm run test:domain` (regras do painel, com `nearCommand.node.test.mjs`) | 189 de 189 testes |
| `npm test` (componentes, MQTT e acesso) | 39 de 39 testes |
| `src/scripts/verify-host.sh` (firmware, com `model_tests.c`, `screen_controller_tests.cpp` e `firmware_dashboard_cmd_tests.cpp`) | 15 de 15 grupos |
| `src/firmware/tests/audit` | 7 de 7 testes |

No Windows usado, o script para no atalho `python3` depois dos 15 grupos do firmware. Por isso, os testes de `src/firmware/tests/audit` foram rodados à parte, e a exportação do Wokwi, última etapa do script, não foi executada. Antes disso, os testes do painel passaram em 15/12/2026 (branch do !179) e os do painel e do firmware em 16/12/2026 (branch do #269).

**Limite.** É verificação em host: não prova o encerramento forçado, a tela de identificação nem o intervalo por proximidade na placa, não mede consumo e não substitui um ensaio em campo.

<a name="ct105"></a>

#### CT105 — Acesso ao painel e ao banco sem credencial válida

**Objetivo.** Conferir que, sem uma conta válida, o painel não mostra a carteira e o banco não entrega nem grava dados (RF021, RN15, RNF06.1).

**Versão.** Código do !197, integrado à `develop` no commit `b8cd74c`. O commit exato de cada execução não foi registrado.

**Passos.** Script Playwright contra o painel local ligado ao banco do grupo, com a migration de login aplicada: abrir `/`, `/fiscal`, `/logistica` e `/ativos` sem sessão; tentar entrar com um usuário que não existe; consultar e gravar nas tabelas `ativos`, `cercas`, `avisos` e `oficinas` pela API, sem sessão e com um token falsificado.

**Resultado esperado.** Só a tela de login, mensagem de recusa, nenhuma linha devolvida e gravação negada.

**Resultado (16/12/2026): aprovado.** As quatro rotas mostraram só a tela de login, sem nenhuma leitura da carteira antes da entrada. O usuário inexistente recebeu "Usuário ou senha incorretos". Sem sessão, as quatro tabelas devolveram zero linhas (havia dados gravados nelas) e as quatro gravações foram recusadas com HTTP 401; o token falsificado também recebeu 401.

![Tela de login do painel recusando um usuário inexistente, com a mensagem "Usuário ou senha incorretos"](../assets/3-desenvolvimento-resultados/3.4.5-prototipo-final/ct105-acesso-recusado.png)

*Figura 3.4.5-8 — Credencial inválida recusada no CT105. Fonte: captura do painel pelo grupo.*

**Complemento (16/12/2026): aprovado no painel local ligado a um Supabase simulado.** Uma conta autenticada sem papel permaneceu na tela de entrada em `/`, `/fiscal`, `/ativos` e `/logistica`, sem nenhuma leitura ou gravação. Com cada uma das três contas, o painel abriu em modo Demonstração, os itens do menu funcionaram e os endereços de outro papel, inclusive com maiúsculas, voltaram à área da conta. O build de publicação exigiu login mesmo com `VITE_SEM_LOGIN=1`.

**Conta sem papel no banco real (16/12/2026): aprovado.** Um integrante entrou pela API do banco do grupo com uma conta autenticada sem papel. Nas tabelas `ativos`, `cercas`, `avisos` e `oficinas`, a leitura respondeu HTTP 200 sem nenhuma linha e a gravação foi recusada com HTTP 403.

**Limite.** A entrada com as três contas no banco real foi conferida à parte, por um integrante, no painel local. O ensaio não cobre o broker nem a permissão por operação (no banco as três contas têm o mesmo acesso, RNF06.7).

## <a name="c4"></a>4. Conclusões e Recomendações

O GuaráTracking chegou à versão final com a placa do grupo v17, o firmware com lacre, GNSS, LCD e fila local, e o painel com cerca virtual, avisos por perfil e auditoria de evidências ([seção 3.4.5](#prototipo-final-mudancas)). Em relação ao objetivo geral, melhorar o controle dos equipamentos enviados à manutenção externa da saída ao retorno ([seção 1.1](#11-objetivos)), o protótipo demonstrou o ciclo de remessa em bancada e em simulação: a violação do lacre chega ao painel, o encerramento depende do lacre fechado e da NF de retorno, salvo o encerramento forçado pelo PCM, registrado com o motivo (RN25), e a posição muda a etapa do ativo pelas cercas. O funcionamento em uma remessa real, com o equipamento em movimento, ainda não foi medido.

A Tabela 4-1 relaciona cada objetivo específico da seção 1.1 aos testes das seções 3.4.4 e 3.4.5, ao que foi observado, ao limite do resultado e à ação recomendada à Cerradinho. A última linha não é um objetivo da 1.1: é o requisito de operar com bateria (RF019), do qual dependem os demais durante a remessa.

*Tabela 4-1 — Objetivos e requisito de bateria, testes, resultados, limites e ações recomendadas. Fonte: elaboração do grupo com base nas seções 3.4.4 e 3.4.5.*

| Objetivo ou requisito | Testes | Resultado | Limite | Ação recomendada |
|---|---|---|---|---|
| Ampliar a visibilidade dos ativos com terceiros | CT92, CT93, CT99, CT100 e observação em campo de 07/12/2026 | O dispositivo publica a última posição com a idade e a mantém quando o sinal se perde; o painel conserva a última telemetria quando perde o broker; a cerca virtual troca a etapa sozinha em simulação | Cerca aprovada só em simulação, sem ensaio de campo formal; a precisão da posição (HDOP) não foi verificada | Desenhar as cercas da usina e de cada oficina com a área real de entrada e saída e acompanhar as primeiras remessas antes de deixar a troca automática de etapa substituir a confirmação manual |
| Detectar a violação durante a remessa | CT71, CT81, CT89, CT98 | A abertura do anel gera violação crítica, LCD e buzzer locais e alerta no painel, que continua aberto até ser tratado; quem abre o painel depois vê o lacre violado | Na case, a violação pelo anel aparece só no vídeo de demonstração, sem caso de teste formal, e o ensaio formal fica como trabalho futuro; o ESP32 reiniciou por subtensão ao tocar o buzzer no CT87 | Definir no PCM quem responde ao alerta de violação, em quanto tempo e qual o procedimento com a oficina |
| Associar cada ciclo à nota fiscal | CT87, CT100, CT101, CT104 | O encerramento exige o lacre fechado e a NF de retorno, exceto no encerramento forçado (RN25, CT104); o ativo sem NF de remessa que sai da usina gera aviso de alta prioridade e o comando `alarme` | Saída sem NF e `alarme` aprovados em simulação; o buzzer não foi observado em campo | Validar com o Fiscal quem registra a NF de remessa no painel e em que momento, antes do piloto |
| Distinguir permanência prolongada de atraso | CT97, paridade do painel | O painel separa a etapa "Em reparo" do prazo vencido com a oficina e mostra o calendário de prazos | O `status` não envia o prazo total do ciclo (CT97); os prazos foram vistos com dados de demonstração | Registrar em cada envio o prazo combinado com a oficina, para que o atraso seja calculado com prazos reais |
| Reduzir a consulta e a cobrança manual | CT105, CT97 e teste de guerrilha; central de avisos sem caso de teste | O painel exige login e abre na área de cada perfil (CT105), e Geraldo, Clarice e Izidio veem só o que pede ação de cada um; no teste de guerrilha com três pessoas de fora do grupo, 10 das 11 tarefas foram concluídas sem ajuda; o LCD mostra a situação no próprio equipamento | O teste teve só três participantes, e o ganho de tempo em relação ao processo atual não foi medido | Medir no piloto o tempo para localizar um ativo e o número de cobranças manuais, antes e depois |
| Preservar o histórico dos ciclos | CT86, CT87, AUD-ESP32-MQTT | O ciclo resiste a comandos inválidos e ao reinício da placa; a auditoria guardou a evidência da ESP32 física após o reinício e a recarga do painel | O histórico de cada ativo é gravado no banco compartilhado (seção 3.3.7), só com dados fictícios. As evidências da auditoria ficam no navegador, e o registro compartilhado com o usuário de cada ação continua planejado | Definir com a TI onde o histórico dos ciclos será guardado e quem pode consultá-lo, antes do uso com dados reais |
| Requisito: operar com bateria durante a remessa (RF019) | CT90, CT91 | A lógica do alerta abaixo de 20% e do rearme acima de 25% passou nos testes em computador | A v17, placa final, não tem o divisor da bateria, então a tensão não é lida; o disparo da proteção BMS, a regulação sob carga e a autonomia não foram ensaiados | Informar a duração típica das remessas, para dimensionar a bateria e o intervalo de envio do `status` |

**Recomendação geral.** Antes de usar o GuaráTracking em remessas reais, a Cerradinho deve fazer um piloto curto com uma oficina próxima, com três medições: o tempo entre a abertura do lacre e o alerta no painel, a troca de etapa pelas cercas com o GNSS em movimento e a autonomia da bateria. Esses resultados confirmam ou corrigem os limites da Tabela 4-1 e definem se o protótipo pode seguir para um lote maior.

**Trabalhos futuros.** Além das ações da Tabela 4-1, ficam para a próxima versão do protótipo:

- **Bateria.** Montar uma placa com o divisor da bateria, calibrar a leitura com as baterias reais, ensaiar a proteção BMS e a regulação sob carga e medir a autonomia.
- **Prazo no dispositivo.** Enviar o prazo total do ciclo no `status`, para que o painel mostre o mesmo prazo e atraso do LCD (CT97).
- **Auditoria compartilhada.** Guardar no banco também as evidências da auditoria, com o usuário de cada ação.
- **Notificação por e-mail.** Enviar ao responsável do ciclo o aviso de cada alerta (RF018) e escalar por e-mail conforme os dias que faltam para o vencimento (RF030). Na versão final, os alertas ficam no painel, no LCD e no buzzer.
- **Ajustes no painel.** Aplicar os ajustes sugeridos no teste de guerrilha: horário da última posição junto ao mapa, confirmação ao salvar a nota fiscal e nome da oficina na lista de coletas.
- **Ensaio na case.** Ensaiar a v17 fechada na case de MDF: abrir e fechar o anel do lacre e conferir o buzzer e o alerta no painel, que até aqui só têm ensaio formal em protoboard.
- **Placa v19.** O protótipo final foi montado com a v17. Para a próxima versão, a v19 mantém o divisor da bateria introduzido na v18 e afasta os furos do J7. As duas placas foram usinadas. A montagem e os ensaios da v19 ficam como trabalho futuro.
- **Ensaio integrado na placa.** Acompanhar no broker o reenvio da fila depois de corrigir a senha (CT95), executar o CT102 na placa e medir a tensão do ESP32 com o buzzer tocando pela bateria (CT87), como pediu a devolutiva da Sprint 4.
- **Case em acrílico.** A case da versão final é de MDF cortado a laser. A case definitiva pode ser feita em acrílico, mantendo o projeto em três andares.

## <a name="c5"></a>5. Referências

1. CERRADINHOBIO. *CerradinhoBio supera R$ 1,5 bilhão de EBITDA e amplia lucro em 90% na Safra 2025/2026*. Disponível em: https://www.cerradinhobio.com.br/news/cerradinhobio-supera-r-15-bilhao-de-ebitda-e-amplia-lucro-em-90-na-safra-2025-2026/. Acesso em: 15 out. 2026.
2. CERRADINHOBIO. *Nossos Números/Dados de Produção*. Disponível em: https://www.cerradinhobio.com.br/a-companhia/nossos-numeros-dados-de-producao/. Acesso em: 15 out. 2026.
3. CERRADINHOBIO. *CerradinhoBio*. Disponível em: https://www.cerradinhobio.com.br/negocios-e-atividades/cerradinhobio/. Acesso em: 15 out. 2026.
4. CERRADINHOBIO. *Nossos Produtos*. Disponível em: https://www.cerradinhobio.com.br/negocios-e-atividades/nossos-produtos/. Acesso em: 15 out. 2026.
5. CERRADINHOBIO. *CerradinhoBio tem 3T24/25 com aumento de receita, expansão da produção de açúcar e melhora nos indicadores financeiros*. Disponível em: https://www.cerradinhobio.com.br/news/cerradinhobio-tem-3t24-25-com-aumento-de-receita-expansao-da-producao-de-acucar-e-melhora-nos-indicadores-financeiros/. Acesso em: 15 out. 2026.
6. CERRADINHO. *TAPI Cerradinho: Rastreamento de Ativos IoT*. Documento de referência do projeto fornecido pelo parceiro, 2026.
7. RAÍZEN. *Relatório integrado — safra 2024/25*. Disponível em: https://www.raizen.com.br/archives_files/archive81-raizen-rs24-25.pdf. Acesso em: 19 out. 2026.
8. SÃO MARTINHO. *Relatório da Administração — safra 2024/25*. Disponível em: https://ri.saomartinho.com.br/Download.aspx?Arquivo=MTU+51Kmm5DdaZuzsVXkAw%3D%3D&IdCanal=3kK+JHozjxal5isJwnwwEA%3D%3D&linguagem=pt. Acesso em: 19 out. 2026.
9. BP. *bp bioenergy — operações e capacidade de produção no Brasil*. Disponível em: https://www.bp.com/pt_br/brazil/home/produtos-e-servicos/bp-bunge-bioenergia.html. Acesso em: 19 out. 2026.
10. FS. *Etanol, unidades e capacidade de produção*. Disponível em: https://www.fs.agr.br/. Acesso em: 19 out. 2026.
11. INPASA. *Inauguração da unidade de Balsas e capacidade instalada*. Disponível em: https://www.inpasa.com.br/sala-de-imprensa/inpasa-inaugura-nova-unidade-em-balsas-ma-com-investimento-de-r-2-5-bilhoes-e-reforca-lideranca-no-etanol-de-graos/1023408. Acesso em: 19 out. 2026.
12. EPE. *Análise de Conjuntura dos Biocombustíveis 2025*. Disponível em: https://www.epe.gov.br/pt/publicacoes-dados-abertos/publicacoes/analise-de-conjuntura-dos-biocombustiveis-2025. Acesso em: 19 out. 2026.
13. ANP. *RenovaBio — metas, CBIOs e comprovação*. Disponível em: https://www.gov.br/anp/pt-br/assuntos/renovabio. Acesso em: 19 out. 2026.
14. BRASIL. *Lei nº 14.993, de 8 de outubro de 2024 — Lei do Combustível do Futuro*. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/l14993.htm. Acesso em: 19 out. 2026.
15. ANP. *Combustível Sustentável de Aviação (SAF)*. Disponível em: https://www.gov.br/anp/pt-br/assuntos/saf. Acesso em: 19 out. 2026.
16. ANP. *Biometano*. Disponível em: https://www.gov.br/anp/pt-br/assuntos/producao-e-fornecimento-de-biocombustiveis/biometano. Acesso em: 19 out. 2026.
17. ROCK CONTENT. *As 5 forças de Porter: o que são, para que servem e como aplicar?* Disponível em: https://rockcontent.com/br/blog/5-forcas-de-porter/. Acesso em: 19 out. 2026.
18. RAÍZEN. *Raízen e produtores de cana-de-açúcar debatem perspectivas para o ano-safra no Fórum de Mercado*. Disponível em: https://www.raizen.com.br/sala-de-imprensa/raizen-e-produtores-de-cana-de-acucar-debatem-perspectivas-para-o-ano-safra-no-forum-de-mercado. Acesso em: 20 out. 2026.
19. SÃO MARTINHO. *Formulário de Referência 2025*. Disponível em: https://ri.saomartinho.com.br/Download.aspx?Arquivo=zp29unVyAKR4rxhHtOgKfQ%3D%3D&IdCanal=3kK+JHozjxal5isJwnwwEA%3D%3D&linguagem=pt. Acesso em: 20 out. 2026.
20. INTELI. *5 forças template.jpeg*. Pasta de templates de negócios do projeto, 2022. Disponível em: https://drive.google.com/file/d/1Kr8A2GRrTDUFi5JslJQd7LWVOwyn8E_c/view. Acesso em: 20 out. 2026.
21. ESPRESSIF SYSTEMS. *Sleep Modes — ESP32, ESP-IDF v4.4.3*. Disponível em: https://docs.espressif.com/projects/esp-idf/en/v4.4.3/esp32/api-reference/system/sleep_modes.html. Acesso em: 21 out. 2026.
22. ESPRESSIF SYSTEMS. *System Time — ESP32, ESP-IDF v4.4.3*. Disponível em: https://docs.espressif.com/projects/esp-idf/en/v4.4.3/esp32/api-reference/system/system_time.html. Acesso em: 21 out. 2026.
23. U-BLOX. *MAX-M10S Data Sheet*. UBX-20035208, revisão R08, 30 jan. 2026. Disponível em: https://content.u-blox.com/sites/default/files/MAX-M10S_DataSheet_UBX-20035208.pdf. Acesso em: 21 out. 2026.
24. QUECTEL. *LC76G Series Hardware Design*. Versão 1.3, 25 nov. 2024. Disponível em: https://www.quectel.com/content/uploads/2023/05/Quectel_LC76G_Series_Hardware_Design_V1.3.pdf. Acesso em: 21 out. 2026.
25. WOKWI. *Supported Hardware*. Disponível em: https://docs.wokwi.com/getting-started/supported-hardware. Acesso em: 21 out. 2026.
26. WOKWI. *Custom Chips API — Getting Started*. Disponível em: https://docs.wokwi.com/chips-api/getting-started. Acesso em: 21 out. 2026.
27. DOURADO, Leonardo. *Adulto sorridente com óculos de sol na Bahia ao ar livre*. Pexels. Disponível em: https://www.pexels.com/pt-br/foto/adulto-sorridente-com-oculos-de-sol-na-bahia-ao-ar-livre-33504932/. Acesso em: 23 out. 2026.
28. MAGNIFIC. *Homem sênior que sorri*. Disponível em: https://www.magnific.com/br/fotos-gratis/homem-senior-que-sorri_990260.htm. Acesso em: 23 out. 2026.
29. ANTHROPIC. *Claude*, modelo Opus 5.5. Assistente de IA usado na diagramação e nas ilustrações dos cards das personas. Disponível em: https://claude.ai. Acesso em: 23 out. 2026.
30. PEXELS. *Licença*. Disponível em: https://www.pexels.com/pt-br/licenca/. Acesso em: 23 out. 2026.
31. OPENAI. *ChatGPT*. Assistente de IA usado para gerar a foto do rosto da persona Clarice. Disponível em: https://chatgpt.com. Acesso em: 23 out. 2026.
32. INTELI. *Value Proposition Canvas - template png*. Pasta de templates de negócios do projeto, 2022. Disponível em: https://drive.google.com/file/d/1vom1OaLU4NgDpoQ9vIaJ2lpS2YoGcUjM/view. Acesso em: 22 out. 2026.
33. CERRADINHO. *Kick-off do projeto de rastreamento de ativos com o parceiro*. Reunião de alinhamento, 16 out. 2026.
34. DIGIKEY. *Quectel LC76GPATA*. Preço de referência US$ 49,10 e consulta de estoque. Disponível em: https://www.digikey.com/en/products/detail/quectel/LC76GPATA/26239330. Acesso em: 22 out. 2026.
35. BANCO CENTRAL DO BRASIL. *Cotações e boletins — dólar dos Estados Unidos, PTAX de venda*. Cotação de 22 out. 2026: R$ 5,0383 por US$ 1. Disponível em: https://ptax.bcb.gov.br/ptax_internet/consultarUltimaCotacaoDolar.do. Acesso em: 22 out. 2026.
36. PORTAL SALÁRIO. *Engenheiro de hardware computacional — CBO 2122-10*. Base salarial do Novo CAGED; valor horário de referência: R$ 68,47. Disponível em: https://www.salario.com.br/profissao/engenheiro-de-hardware-computacional-cbo-212210/. Acesso em: 23 out. 2026.
37. PORTAL SALÁRIO. *Pesquisador em ciências da computação e informática — CBO 2031-05*. Base salarial do Novo CAGED; valor horário de referência: R$ 54,95. Disponível em: https://www.salario.com.br/profissao/pesquisador-em-ciencias-da-computacao-e-informatica-cbo-203105/. Acesso em: 23 out. 2026.
38. PORTAL SALÁRIO. *Analista de sistemas — CBO 2124-05*. Base salarial do Novo CAGED; valor horário de referência: R$ 40,28. Disponível em: https://www.salario.com.br/profissao/analista-de-sistemas-informatica-cbo-212405/. Acesso em: 23 out. 2026.
39. PORTAL SALÁRIO. *Engenheiro de software computacional básico — CBO 2122-15*. Base salarial do Novo CAGED; valor horário de referência: R$ 70,73. Disponível em: https://www.salario.com.br/profissao/engenheiro-de-software-computacional-basico-cbo-212215/. Acesso em: 23 out. 2026.
40. BRASIL. *Lei nº 13.709, de 14 de agosto de 2018 — Lei Geral de Proteção de Dados Pessoais (texto compilado)*. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm. Acesso em: 23 out. 2026.
41. AUTORIDADE NACIONAL DE PROTEÇÃO DE DADOS. *Guia orientativo para definições dos agentes de tratamento de dados pessoais e do encarregado*. Disponível em: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-para-definicoes-dos-agentes-de-tratamento-de-dados-pessoais-e-do-encarregado. Acesso em: 23 out. 2026.
42. INTELI. *Templates de Negócios do Módulo 4*. Pasta compartilhada da disciplina. Disponível em: https://drive.google.com/drive/folders/1lTqisJ_gxxtc5J5aXM8ula2kQ4MsII_M?usp=sharing. Acesso em: 23 out. 2026.
43. DIGIKITS. *ESP32 DevKit V1 WiFi Bluetooth ESP-WROOM-32*. Disponível em: https://www.digikits.com.br/esp32. Acesso em: 23 out. 2026.
44. SOLDERED. *Active GPS antenna, SMA connector*. Preço de referência US$ 14,65. Disponível em: https://soldered.com/products/active-gps-antenna-sma-connector. Acesso em: 23 out. 2026.
45. ADAFRUIT INDUSTRIES. *Lithium Ion Battery — 3.7 V 2000 mAh*. Preço de referência US$ 12,50. Disponível em: https://www.adafruit.com/product/2011. Acesso em: 16 dez. 2026.
46. SHOPEE. *Módulo carregador USB Tipo C bateria TP4056*. Anúncio via Escorrega o Preço. Disponível em: https://escorregaopreco.com.br/ofertas/shopee/2115649. Acesso em: 23 out. 2026.
47. MERCADO LIVRE. *10x Sensor Magnético Fim Curso Porta Alarme Mc38 Mc-38*. Preço de referência R$ 109,15, pacote com 10 unidades. Disponível em: https://www.mercadolivre.com.br/10x-sensor-magnetico-fim-curso-porta-alarme-mc38-mc-38/up/MLBU1479272731?pdp_filters=item_id%3AMLB4992772692. Acesso em: 16 dez. 2026.
48. NEWEGG BUSINESS. *Caixa de junção ABS IP65 100 × 68 × 50 mm*. Preço de referência US$ 10,99. Disponível em: https://www.neweggbusiness.com/p/9B-072-001K-007A7. Acesso em: 23 out. 2026.
49. MAGAZINE LUIZA. *Abraçadeira de nylon Melfi 3,6 × 300 mm, 100 peças*. Preço de referência R$ 28,55. Disponível em: https://www.magazineluiza.com.br/busca/abracadeira+nylon+melfi+branca+48mmx300mm+com+100+pecas/. Acesso em: 23 out. 2026.
50. ROBOTSHOP. *M5Stack SIM7080G CAT-M/NB-IoT Unit*. Preço de referência US$ 38,84. Disponível em: https://www.robotshop.com/es/products/m5stack-sim7080g-cat-m-nb-iot-unit. Acesso em: 23 out. 2026.
51. MAGAZINE LUIZA. *Placa fenolite 10 × 10 furada, kit com 3 placas*. Preço de referência R$ 46,97 o kit. Disponível em: https://m.magazineluiza.com.br/busca/kit+fenolite/. Acesso em: 23 out. 2026.
52. CURTO CIRCUITO. *LEDs, resistores, chaves táteis e jumpers*. Disponível em: https://curtocircuito.com.br/componentes/leds. Acesso em: 23 out. 2026.
53. ROBOCORE. *Mini chave liga-desliga e potenciômetro linear 10 kΩ*. Disponível em: https://www.robocore.net/botao-chave. Acesso em: 23 out. 2026.
54. ISO/IEC. *ISO/IEC 25010:2011 — Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — System and software quality models*. 1ª ed., 2011 (substituída pela edição de 2023). Disponível em: https://www.iso.org/standard/35733.html. Acesso em: 28 out. 2026.
55. SOUTH SAFE. *Lacre de segurança numerado para caminhão, 30 cm, pacote com 100*. Preço de referência: R$ 95,58. Disponível em: https://www.southsafe.com.br/produto/lacre-de-seguranca-numerado-p-caminhao-30cm-amarelo-pac-c-100/155652. Acesso em: 4 nov. 2026.
56. SENAI PERNAMBUCO. *Gerenciamento da Manutenção*. Disponível em: https://www.pe.senai.br/cursos/gerenciamento-da-manutencao/. Acesso em: 4 nov. 2026.
57. SENAC SÃO PAULO. *Assistente Fiscal*. Disponível em: https://www.sp.senac.br/cursos-livres/curso-de-assistente-fiscal. Acesso em: 4 nov. 2026.
58. SENAC SÃO PAULO. *Técnico em Logística*. Disponível em: https://www.sp.senac.br/cursos-tecnicos/curso-tecnico-em-logistica-presencial-ead. Acesso em: 4 nov. 2026.
59. NOVACANA. *CerradinhoBio amplia lucro em 90% em 2025/26 e aposta em etanol de milho*. 18 jun. 2026. Disponível em: https://www.novacana.com/noticias/cerradinhobio-amplia-lucro-90-2025-26-aposta-etanol-milho-180626. Acesso em: 15 dez. 2026.
60. AGÊNCIA NACIONAL DO PETRÓLEO, GÁS NATURAL E BIOCOMBUSTÍVEIS. *Revendedores de combustíveis: ANP divulga orientações devido à chegada do E30 e B15*. Disponível em: https://www.gov.br/anp/pt-br/canais_atendimento/imprensa/noticias-comunicados/revendedores-de-combustiveis-anp-divulga-orientacoes-devido-a-chegada-do-e30-e-b15/. Acesso em: 4 nov. 2026.
61. ISO/IEC. *ISO/IEC 25010:2023 — Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*. 2ª ed., 2023 (nove características). Disponível em: https://www.iso.org/standard/78176.html. Acesso em: 6 nov. 2026.
62. OPENSTAX. *University Physics Volume 2: 10.5 RC Circuits*. Disponível em: https://openstax.org/books/university-physics-volume-2/pages/10-5-rc-circuits. Acesso em: 11 nov. 2026.
63. INTELI. *Artefato de Física: Análise Experimental de Circuito RC*. Módulo 2025.2B.IN04, nov. 2025. Material interno da disciplina, com acesso restrito ao Inteli.
64. <a name="ref-64"></a>INTERNATIONAL TELECOMMUNICATION UNION. *Information technology — Open Distributed Processing — Reference Model: Overview*. Recomendação ITU-T X.901 (08/1997), também publicada como ISO/IEC 10746-1. Genebra: ITU, 1997. Disponível em: [ITU-T X.901](https://www.itu.int/rec/T-REC-X.901-199708-I/en). Acesso em: 10 nov. 2026.
65. <a name="ref-65"></a>INTERNATIONAL TELECOMMUNICATION UNION. *Information technology — Open distributed processing — Reference model: Architecture*. Recomendação ITU-T X.903 (10/2009), também publicada como ISO/IEC 10746-3. Genebra: ITU, 2009. Disponível em: [ITU-T X.903](https://www.itu.int/rec/T-REC-X.903-200910-I/en). Acesso em: 10 nov. 2026.
66. <a name="ref-66"></a>WASHIZAKI, Hironori (ed.). *Guide to the Software Engineering Body of Knowledge (SWEBOK Guide)*. Versão 4.0a, lançamento de agosto de 2026. IEEE Computer Society, 2026. Disponível em: [SWEBOK Guide — PDF](https://ieeecs-media.computer.org/media/education/swebok/swebok-v4.pdf). Acesso em: 10 nov. 2026.
67. <a name="ref-67"></a>NICHICON. *Aluminum electrolytic capacitors: UVR series, miniature sized*. Catálogo CAT.8100M. Disponível em: https://www.nichicon.co.jp/english/series_items/catalog_pdf/e-uvr.pdf. Acesso em: 18 nov. 2026.
68. <a name="ref-68"></a>MINIPA DO BRASIL. *Multímetro digital modelo ET-1002: proposta técnica*. 2012. Disponível em: https://global.cdn.magazord.com.br/casadainstrumentacao/img/2022/11/produto/180/et-1002-minipa-proposta-tecnica.pdf. Acesso em: 18 nov. 2026.
69. <a name="ref-69"></a>NIPPON CHEMI-CON. *Technical note: judicious use of aluminum electrolytic capacitors*. CAT. No. E1001A, 2026. Disponível em: https://www.chemi-con.co.jp/products/relatedfiles/capacitor/catalog/al-technote-e.pdf. Acesso em: 18 nov. 2026.

## <a name="c6"></a>6. Anexos

### 6.1. Artefato de Física — Circuito RC

#### 6.1.1. Fundamentação teórica

No circuito proposto, apresentado na Figura 6.1-1, R1 e R2 estão em paralelo, e essa associação está em série com o capacitor e a fonte de 5 V.

![Esquema do circuito RC: resistores R1 e R2 em paralelo, em série com o capacitor C e uma fonte de 5 V](../assets/6-anexos/6.1-circuito-rc/circuitoRC.png)

*Figura 6.1-1 — Circuito proposto para o experimento. Fonte: Inteli [63].*

A resistência usada no modelo de carga é a equivalente da associação:

$$
R_{\mathrm{eq}}=\frac{R_1R_2}{R_1+R_2}
$$

Ao ligar a fonte, o capacitor inicialmente descarregado acumula cargas opostas em suas placas. Sua tensão cresce rapidamente no início e depois mais lentamente; a corrente diminui à medida que a tensão no capacitor se aproxima da alimentação [62].

Para componentes ideais, alimentação constante e condição inicial $V_C(0)=0$, o modelo é [62]:

$$
V_C(t)=V_f\left(1-e^{-t/\tau}\right),\qquad \tau=R_{\mathrm{eq}}C
$$

| Símbolo | Grandeza | Unidade |
|---|---|---|
| $V_C(t)$ | Tensão no capacitor no instante $t$ | volt (V) |
| $V_f$ | Tensão final, igual à alimentação no modelo ideal | volt (V) |
| $t$ | Tempo desde o início da carga | segundo (s) |
| $\tau$ | Constante de tempo | segundo (s) |
| $R_{\mathrm{eq}}$ | Resistência equivalente | ohm (Ω) |
| $C$ | Capacitância | farad (F) |

O número $e$ é a base do logaritmo natural. A constante $\tau$ caracteriza a rapidez da carga: aumentar a resistência equivalente ou a capacitância aumenta o tempo necessário para atingir a mesma fração da tensão final [62].

Substituindo $t=\tau$:

$$
\frac{V_C(\tau)}{V_f}=1-e^{-1}\approx0{,}632
$$

Logo, após uma constante de tempo, a tensão atinge aproximadamente **63,2% do valor final**. Como $Q=CV_C$, a carga atinge a mesma porcentagem [62]. Para a alimentação nominal de 5 V deste experimento, isso corresponde a aproximadamente **3,16 V**, valor teórico, não medido. O capacitor ainda não está totalmente carregado: no modelo ideal, sua tensão se aproxima assintoticamente da alimentação.

#### 6.1.2. Projeto e cálculo

O circuito proposto deve apresentar uma constante de tempo próxima de 60 s, dentro do intervalo de 50 a 70 s. Para o grupo 1, o dimensionamento considera $R_1=68\,\mathrm{k\Omega}$ e $C=2200\,\mathrm{\mu F}$. Os valores disponíveis para R2 são 33 kΩ, 39 kΩ, 43 kΩ e 47 kΩ. Os cálculos abaixo utilizam valores nominais; não representam medições dos componentes ou resultados experimentais.

**Conversão das unidades e resistência equivalente desejada**

Para aplicar $\tau=R_{\mathrm{eq}}C$, convertem-se a resistência para ohms e a capacitância para farads:

$$
R_1=68\,000\,\Omega,\qquad C=2200\times10^{-6}\,\mathrm{F}=0{,}0022\,\mathrm{F}
$$

Com a meta de $\tau_{\mathrm{alvo}}=60\,\mathrm{s}$:

$$
R_{\mathrm{eq,alvo}}=\frac{\tau_{\mathrm{alvo}}}{C}
=\frac{60}{0{,}0022}\,\Omega
\approx27\,272{,}73\,\Omega=27{,}27\,\mathrm{k\Omega}
$$

**Determinação de R2**

Como R1 e R2 estão em paralelo, a resistência equivalente é:

$$
R_{\mathrm{eq}}=\frac{R_1R_2}{R_1+R_2}
$$

Isolando R2, passo a passo:

$$
R_{\mathrm{eq}}(R_1+R_2)=R_1R_2
$$

$$
R_{\mathrm{eq}}R_1=R_2(R_1-R_{\mathrm{eq}})
$$

$$
R_2=\frac{R_{\mathrm{eq}}R_1}{R_1-R_{\mathrm{eq}}}
=\frac{(60/0{,}0022)\times68\,000}{68\,000-(60/0{,}0022)}\,\Omega
\approx45\,535{,}71\,\Omega=45{,}54\,\mathrm{k\Omega}
$$

**Escolha entre os valores disponíveis**

A tabela compara cada opção com o valor calculado, mantendo a precisão nos cálculos e arredondando somente os resultados apresentados.

| R2 disponível | Diferença absoluta em relação a 45,54 kΩ, aproximadamente |
|---|---|
| 33 kΩ | 12,54 kΩ |
| 39 kΩ | 6,54 kΩ |
| 43 kΩ | 2,54 kΩ |
| **47 kΩ** | **1,46 kΩ** |

Seleciona-se **R2 = 47 kΩ**, pois apresenta a menor diferença em relação ao valor necessário para atingir a meta de 60 s.

**Resistência equivalente e constante de tempo finais**

Substituindo os valores nominais escolhidos:

$$
R_{\mathrm{eq,final}}=\frac{68\,000\times47\,000}{68\,000+47\,000}\,\Omega
=\frac{3\,196\,000\,000}{115\,000}\,\Omega
\approx27\,791{,}30\,\Omega=27{,}79\,\mathrm{k\Omega}
$$

A constante de tempo teórica final é:

$$
\tau_{\mathrm{teorico}}=R_{\mathrm{eq,final}}C
=\frac{68\,000\times47\,000}{68\,000+47\,000}\times0{,}0022\,\mathrm{s}
\approx61{,}14\,\mathrm{s}
$$

O resultado fica aproximadamente 1,14 s acima da meta de 60 s e atende ao intervalo exigido:

$$
50\,\mathrm{s}\leq61{,}14\,\mathrm{s}\leq70\,\mathrm{s}
$$

Assim, o dimensionamento seleciona **R1 = 68 kΩ, R2 = 47 kΩ e C = 2200 µF**, com **τ teórico ≈ 61,14 s**. Esse valor será a referência para comparar o comportamento experimental com o modelo de carga.

#### 6.1.3. Montagem do Circuito

O circuito foi montado em protoboard com os componentes definidos na seção 6.1.2: R1 = 68 kΩ e R2 = 47 kΩ ligados em paralelo, formando R_eq, em série com um capacitor eletrolítico de 2200 µF / 10 V (105 °C). A alimentação vem do pino 5V de uma ESP32 conectada ao computador por USB, e o GND da placa fecha o circuito. O terminal negativo do capacitor, marcado pela faixa no corpo do componente, fica ligado ao GND. A carga começa quando o jumper de alimentação é encaixado no pino 5V. Para descarregar o capacitor antes de cada ensaio, o mesmo jumper é passado para o GND, e o capacitor se descarrega pelos próprios resistores.

A tensão no capacitor (Vc) foi medida com um multímetro digital Minipa ET-1002 ligado em paralelo com ele. Os resistores também foram medidos fora do circuito e deram R1 = 67,3 kΩ e R2 = 47,1 kΩ. As Figuras 6.1-2 e 6.1-3 mostram o circuito montado, visto de cima e em detalhe.

![Circuito RC montado na protoboard, visto de cima: ESP32 alimentada por USB, resistores R1 e R2 em paralelo e capacitor de 2200 µF](../assets/6-anexos/6.1-circuito-rc/montagemVistaSuperior.png)

*Figura 6.1-2 — Circuito RC montado na protoboard, visto de cima. Fonte: foto do grupo, 2026.*

![Detalhe do capacitor eletrolítico de 2200 µF / 10 V e dos resistores R1 e R2 em paralelo na protoboard](../assets/6-anexos/6.1-circuito-rc/montagemDetalhe.png)

*Figura 6.1-3 — Detalhe do capacitor de 2200 µF e dos resistores R1 e R2 em paralelo. Fonte: foto do grupo, 2026.*

#### 6.1.4. Coleta de Dados

Antes do ensaio, o capacitor foi descarregado até o multímetro indicar 0,00 V. O multímetro ficou na escala de 20 V DC, com resolução de 0,01 V. A impedância de entrada dele na tensão DC é de pelo menos 1 MΩ [68], cerca de 36 vezes R_eq. Como ele ficou em paralelo com o capacitor durante todo o ensaio, esse efeito é considerado na seção 6.1.7. Todo o ensaio foi filmado com o display do multímetro enquadrado, e o instante t = 0 é o quadro em que o jumper encosta no pino 5V, quando a leitura deixa de ser 0,00 V.

Os valores da Tabela 6.1-2 foram lidos depois, quadro a quadro, nos tempos pedidos no roteiro: o ponto inicial, 20 pontos a cada 3 s no primeiro minuto, 20 pontos a cada 6 s entre 1 e 3 min e 10 pontos a cada 12 s entre 3 e 5 min, num total de 51 medições. Depois da carga, foram medidas a tensão da fonte, V₀ = 4,60 V (do pino 5V ao GND), e a tensão em que o capacitor se estabilizou, V∞ = 4,37 V. A Tabela 6.1-1 reúne os parâmetros do circuito.

| Grandeza | Nominal | Medido |
|---|---|---|
| R1 | 68 kΩ | 67,3 kΩ |
| R2 | 47 kΩ | 47,1 kΩ |
| R_eq = R1 ∥ R2 | 27,8 kΩ | 27,7 kΩ |
| C | 2200 µF (±20 %) | não medido (o multímetro não mede capacitância) |
| V₀ (pino 5V até GND) | 5,00 V | 4,60 V |
| V∞ (tensão final no capacitor) | igual a V₀ | 4,37 V |
| τ = R_eq · C | 61,1 s | 61,0 s (com os R medidos) |

*Tabela 6.1-1 — Parâmetros nominais e medidos do circuito RC. Fonte: medições do grupo, 16/11/2026.*

| n | Tempo t (s) | Tensão no capacitor Vc (V) |
|---|---|---|
| 0 | 0 | 0,00 |
| 1 | 3 | 0,22 |
| 2 | 6 | 0,41 |
| 3 | 9 | 0,60 |
| 4 | 12 | 0,77 |
| 5 | 15 | 0,95 |
| 6 | 18 | 1,09 |
| 7 | 21 | 1,26 |
| 8 | 24 | 1,39 |
| 9 | 27 | 1,53 |
| 10 | 30 | 1,65 |
| 11 | 33 | 1,79 |
| 12 | 36 | 1,89 |
| 13 | 39 | 2,01 |
| 14 | 42 | 2,11 |
| 15 | 45 | 2,22 |
| 16 | 48 | 2,31 |
| 17 | 51 | 2,41 |
| 18 | 54 | 2,49 |
| 19 | 57 | 2,58 |
| 20 | 60 | 2,65 |
| 21 | 66 | 2,80 |
| 22 | 72 | 2,92 |
| 23 | 78 | 3,04 |
| 24 | 84 | 3,13 |
| 25 | 90 | 3,22 |
| 26 | 96 | 3,29 |
| 27 | 102 | 3,36 |
| 28 | 108 | 3,43 |
| 29 | 114 | 3,49 |
| 30 | 120 | 3,54 |
| 31 | 126 | 3,59 |
| 32 | 132 | 3,64 |
| 33 | 138 | 3,69 |
| 34 | 144 | 3,73 |
| 35 | 150 | 3,76 |
| 36 | 156 | 3,81 |
| 37 | 162 | 3,84 |
| 38 | 168 | 3,87 |
| 39 | 174 | 3,90 |
| 40 | 180 | 3,93 |
| 41 | 192 | 3,98 |
| 42 | 204 | 4,03 |
| 43 | 216 | 4,07 |
| 44 | 228 | 4,10 |
| 45 | 240 | 4,13 |
| 46 | 252 | 4,16 |
| 47 | 264 | 4,18 |
| 48 | 276 | 4,20 |
| 49 | 288 | 4,22 |
| 50 | 300 | 4,24 |

*Tabela 6.1-2 — Tensão no capacitor durante a carga. Fonte: leitura quadro a quadro do vídeo da coleta, 16/11/2026.*

A incerteza de leitura é de ±0,01 V na tensão (resolução do multímetro) e de cerca de ±0,5 s no tempo, por causa da taxa de atualização do display e da marcação do instante em que o jumper encosta no pino. O vídeo da coleta está disponível em [Vídeo](../assets/6-anexos/6.1-circuito-rc/coletaRc.mp4). Ele foi acelerado 8 vezes até os 5 minutos e 32 vezes depois disso, e tem um cronômetro sobreposto que marca o tempo real do ensaio.

#### 6.1.5. Gráfico Teórico × Experimental

Os 51 pares de tempo e tensão da Tabela 6.1-2 foram plotados no Microsoft Excel como um gráfico de dispersão. O tempo $t$, em segundos, está no eixo horizontal, e a tensão no capacitor $V_C$, em volts, no eixo vertical. Cada ponto é uma leitura do multímetro. Os pontos não foram ligados por linhas, porque não há medições entre eles. A mesma figura traz a curva teórica $V_C(t)$, descrita na seção 6.1.6, para que medida e modelo possam ser comparados diretamente.

![Gráfico de dispersão da tensão no capacitor em função do tempo, de 0 a 300 s: os pontos experimentais sobem de 0 a 4,24 V, e a curva teórica com V_f = 4,60 V e τ = 61,14 s fica acima deles a partir de cerca de 30 s](../assets/6-anexos/6.1-circuito-rc/graficoRC.png)

*Figura 6.1-4 — Carga do capacitor no circuito RC: dados experimentais (pontos) e curva teórica (linha). Fonte: elaborado pelo grupo a partir da Tabela 6.1-2, 2026.*

#### 6.1.6. Análise Comparativa

A curva teórica da Figura 6.1-4 usa a equação da seção 6.1.1, $V_C(t)=V_f\left(1-e^{-t/\tau}\right)$, com dois parâmetros:

- **$\tau = 61{,}14\ \text{s}$**, a constante de tempo teórica calculada na seção 6.1.2 com os valores nominais de R1, R2 e C.
- **$V_f = 4{,}60\ \text{V}$**, a tensão medida no pino 5V da ESP32 (Tabela 6.1-1).

O valor de 5 V é só o nominal do pino. A tensão que de fato carregou o capacitor foi 4,60 V, por causa da queda no circuito de alimentação da placa. Com 5 V, boa parte da distância entre a curva e os pontos viria de uma fonte que não existiu no ensaio. Ela não diria nada sobre o comportamento do circuito. A tensão final do capacitor, $V_\infty = 4{,}37\ \text{V}$, também não entra na curva: ela é um resultado do experimento, e usá-la seria ajustar o modelo aos próprios dados. Como $V_0$ foi medido uma vez, depois da carga, e variou entre 4,40 V e 4,60 V de um ensaio para outro, a curva tem uma incerteza da mesma ordem na tensão final.

A Tabela 6.1-3 compara alguns instantes da Tabela 6.1-2 com os valores da curva teórica.

| Tempo t (s) | Vc teórico (V) | Vc medido (V) | Diferença (V) | Diferença relativa ao teórico |
|---|---|---|---|---|
| 3 | 0,22 | 0,22 | 0,00 | 0 % |
| 30 | 1,78 | 1,65 | 0,13 | 7 % |
| 60 | 2,88 | 2,65 | 0,23 | 8 % |
| 120 | 3,95 | 3,54 | 0,41 | 10 % |
| 180 | 4,36 | 3,93 | 0,43 | 10 % |
| 300 | 4,57 | 4,24 | 0,33 | 7 % |

*Tabela 6.1-3 — Tensão teórica ($V_f$ = 4,60 V, τ = 61,14 s) e medida em instantes selecionados. Fonte: elaborado pelo grupo a partir da Tabela 6.1-2, 2026.*

Os pontos experimentais têm a mesma forma da curva teórica: sobem rápido no início e desaceleram conforme o capacitor carrega. Nos primeiros segundos, medida e teoria coincidem. A partir de cerca de 30 s, os pontos ficam sempre abaixo da curva. A diferença chega a cerca de 0,4 V entre 120 s e 180 s e diminui um pouco até 300 s. A seção 6.1.7 determina a constante de tempo experimental e discute as causas dessa diferença.

#### 6.1.7. Interpretação e Conclusão

O gráfico da seção 6.1.5 mostra que os pontos experimentais seguem a forma exponencial prevista pelo modelo: a tensão sobe rápido no início e desacelera conforme o capacitor se aproxima da carga máxima. Nos primeiros segundos, medida e teoria praticamente coincidem. Em t = 3 s, a tensão medida (0,22 V) é igual à teórica, e o capacitor carregou no início a cerca de 0,073 V/s, contra os 0,075 V/s previstos por V₀/τ = 4,60 V / 61,1 s.

A partir de uns 30 s, os pontos passam a ficar sempre abaixo da curva teórica. A diferença cresce até cerca de 0,4 V (10 %) entre 120 s e 180 s e cai um pouco no fim do intervalo, chegando a 0,33 V em t = 300 s. A tensão no capacitor também nunca chegou à da fonte: ela subiu devagar até se estabilizar em V∞ = 4,37 V, enquanto a fonte media V₀ = 4,60 V. Num circuito RC ideal, a corrente zera ao fim da carga e o capacitor atinge V₀, então essa diferença indica que alguma corrente continuou saindo do nó do capacitor para o GND.

Parte dessa corrente passa pelo próprio multímetro. Na tensão DC, o ET-1002 tem impedância de entrada de pelo menos 1 MΩ [68], e ele ficou em paralelo com o capacitor durante todo o ensaio. O resto é corrente de fuga do capacitor eletrolítico, cujo dielétrico não isola perfeitamente. Os dois efeitos podem ser representados por uma única resistência R_p em paralelo com o capacitor, que forma um divisor de tensão com R_eq. Para a tensão final ser 4,37 V, essa resistência precisa valer:

$$R_{p} = R_{eq} \cdot \frac{V_\infty}{V_0 - V_\infty} = 27{,}7\ \text{k}\Omega \cdot \frac{4{,}37\ \text{V}}{4{,}60\ \text{V} - 4{,}37\ \text{V}} \approx 526\ \text{k}\Omega$$

Só o multímetro já levaria a tensão final para cerca de 4,48 V. O restante corresponde a uma fuga do capacitor da ordem de 1,1 MΩ.

Pelo teorema de Thévenin, essa resistência em paralelo também muda a constante de tempo: o capacitor passa a carregar por R_eq ∥ R_p ≈ 26,3 kΩ, o que dá τ ≈ 57,9 s. A carga fica um pouco mais rápida, mas tende a uma tensão menor que V₀, e por isso a curva medida fica abaixo da teórica. A inclinação inicial não muda, porque a razão entre a tensão final e τ continua igual a V₀/(R_eq·C), o que bate com a concordância dos primeiros segundos.

Esse modelo, porém, não explica a curva inteira. Com uma resistência fixa, a tensão já estaria em cerca de 4,35 V aos 300 s, mas o valor medido foi 4,24 V, e o capacitor ainda subiu devagar até 4,37 V por volta dos 9 minutos. Uma única exponencial também não se ajusta a todos os pontos: usando só os primeiros 120 s, o ajuste dá τ ≈ 56 s e tensão final de 4,02 V; usando os 300 s, dá τ ≈ 60 s e 4,17 V. Essa cauda lenta é compatível com dois comportamentos de eletrolíticos: a corrente de fuga diminui aos poucos depois que a tensão é aplicada, e o dielétrico continua absorvendo carga lentamente (absorção dielétrica) [69].

Por causa disso, o τ experimental depende da tensão final adotada. A Tabela 6.1-4 reúne as três estimativas calculadas a partir da Tabela 6.1-2.

| Método | Tensão final usada | τ experimental | Desvio em relação a 61,1 s |
|---|---|---|---|
| 63,2 % da tensão em que o capacitor se estabilizou | 4,37 V (medida) | 64,5 s | +5,5 % |
| 63,2 % da tensão da fonte | 4,60 V (medida) | 71,4 s | +16,9 % |
| Ajuste por mínimos quadrados dos 51 pontos, com tensão final e τ livres | 4,17 V (ajustada) | 60,4 ± 0,5 s | −1,1 % |

*Tabela 6.1-4 — Estimativas do τ experimental. Fonte: cálculos do grupo a partir da Tabela 6.1-2.*

A estimativa principal usa V∞ = 4,37 V, porque é a tensão em que o capacitor de fato se estabilizou. Com o multímetro e a fuga em paralelo, ele nunca chegaria a 4,60 V, então 63,2 % de V₀ não corresponde a nenhum ponto característico da carga real e superestima τ. Com 0,632 × 4,37 V ≈ 2,76 V, o valor fica entre t = 60 s (2,65 V) e t = 66 s (2,80 V) na Tabela 6.1-2. Interpolando linearmente:

$$\tau_{exp} \approx 60\ \text{s} + \frac{2{,}76 - 2{,}65}{2{,}80 - 2{,}65} \cdot 6\ \text{s} \approx 64{,}5\ \text{s}$$

Em relação ao valor teórico da seção 6.1.2 (τ ≈ 61,1 s), o desvio é de:

$$\frac{64{,}5 - 61{,}1}{61{,}1} \times 100\% \approx 5{,}5\%$$

O ajuste de curva, que usa os 51 pontos de uma vez, dá uma segunda estimativa de 60,4 s, cerca de 1 % abaixo do teórico. As duas ficam dentro da faixa de projeto de 60 ± 10 s. A diferença de uns 4 s entre elas vem da cauda lenta: o V∞ de 4,37 V inclui a subida que aconteceu depois dos 5 minutos, e o ajuste de 0 a 300 s não chega a vê-la.

A maior incerteza do valor teórico é a tolerância do capacitor. Eletrolíticos de alumínio costumam ter ±20 % de tolerância na capacitância [67], o que, sozinho, permite τ entre aproximadamente 49 s e 73 s e cobre as três estimativas da Tabela 6.1-4. Não deu para medir a capacitância real, porque o multímetro usado não tem essa função. Os resistores pesam bem menos: medidos fora do circuito, deram R1 = 67,3 kΩ e R2 = 47,1 kΩ, no máximo 1 % longe dos valores nominais. Com eles, R_eq = 27,7 kΩ e τ = 61,0 s, uma diferença desprezível em relação ao τ nominal.

O multímetro e a corrente de fuga, discutidos acima, baixam a tensão final e deixam a curva medida abaixo da teórica a partir dos 30 s. A fonte também contribui: o pino 5V da ESP32 recebe a tensão da porta USB através de um diodo de proteção, por isso ficou abaixo de 5 V (4,60 V), e variou entre os ensaios, de 4,40 V a 4,60 V. Por fim, o multímetro tem resolução de 0,01 V e atualiza o display poucas vezes por segundo. Junto com a marcação do instante t = 0 (o contato do jumper), isso dá uma incerteza de cerca de ±0,5 s nos tempos, que pesa mais nos primeiros pontos, quando a tensão muda mais rápido.

Em resumo, o experimento reproduziu a carga exponencial de um capacitor num circuito RC. O τ experimental ficou entre 60,4 s (ajuste de curva) e 64,5 s (63,2 % da tensão final medida), no máximo 5,5 % longe do teórico de 61,1 s, dentro da margem de projeto e da tolerância do capacitor. O modelo ideal descreve bem o início da carga, mas não o final: o multímetro em paralelo e a fuga do eletrolítico fazem a tensão se estabilizar abaixo da fonte, e a fuga que diminui com o tempo e a absorção dielétrica deixam uma cauda lenta que uma única exponencial não acompanha. Para uma comparação mais precisa, o próximo passo seria medir a capacitância real com um capacímetro, usar uma fonte regulada e medir a tensão com um instrumento de impedância de entrada maior (de 10 MΩ, por exemplo).

#### 6.1.8. Vídeo Demonstrativo

O vídeo narrado, com cerca de 3 minutos, apresenta o projeto e o cálculo do circuito, a montagem na protoboard, a coleta dos dados, o gráfico com a curva teórica e a interpretação dos resultados. Ele foi gravado sobre uma apresentação de slides que reúne as fotos da montagem (Figuras 6.1-2 e 6.1-3), um trecho do vídeo da coleta e o gráfico da Figura 6.1-4.

Vídeo demonstrativo: [Artefato de Física — Circuito RC (Google Drive)](https://drive.google.com/file/d/1LB0Egmgq9LytTfGO2OgCxAWUxI-NO74W/view?usp=sharing)
