## Artefato 12

Documentação: Preencher seção 3.4.4.

Instruções:

- Seção 3.4.4: Registre diversas situações de uso de seu sistema como um todo, indicando exemplos de ação do usuário e resposta do sistema, apontando não apenas casos de sucesso, mas também de falha nos comportamentos do sistema. Desta vez, utilize diagramas de sequência UML para descrever os fluxos de teste do sistema (você pode utilizar o seguinte template para referência, mas não esqueça de colocar no contexto do seu projeto: https://miro.com/pt/modelos/diagrama-sequencia-uml/).


Siga as nomenclaturas e convenções já utilizadas anteriormente, e não se esqueça dos alinhamentos de negócios e experiência do usuário para pensar em situações representativas. Além dos diagramas, inclua figuras do protótipo físico e dashboards, além de descrições dos testes realizados para ilustrar o funcionamento do protótipo.


- Código do projeto: código do dispositivo físico (firmware) e código da solução web (broker, dashboard, notificações etc.) devem estar publicados integralmente e de forma organizada no repositório Gitlab.

CRITÉRIOS DE QUALIDADE 


SEM EVIDÊNCIAS - Nota 0.
Não existe artefato a ser entregue.

INSUFICIENTE - Nota de 0,1 até 2,5.
O artefato possui ao menos 2 saídas informacionais em LEDs, ao menos 2 entradas de dados booleanas por meio de botões, ao menos 2 sensores distintos, um componente de comunicação serial, mas não possui comunicação com broker usando MQTT, não apresenta dashboard para registro dos dados, não possui ao menos 1 atuador e/ou alerta específico do projeto com comportamento de acordo com regra de negócio do TAPI e/ou requisito previamente mapeados. Não apresenta o mínimo de 2 casos de teste em diagrama de sequência UML.

BÁSICO - Nota de 2,6 até 5,0.
O artefato possui ao menos 2 saídas informacionais em LEDs, ao menos 2 entradas de dados booleanas por meio de botões, ao menos 2 sensores distintos, um componente de comunicação serial, comunicação com broker usando MQTT, mas não apresenta dashboard para registro dos dados, não possui ao menos 1 atuador e/ou alerta específico do projeto com comportamento de acordo com regra de negócio do TAPI e/ou requisito previamente mapeados. Não apresenta o mínimo de 2 casos de teste em diagrama de sequência UML.

INTERMEDIÁRIO - Nota de 5,1 até 7,5.
O artefato possui ao menos 2 saídas informacionais em LEDs, ao menos 2 entradas de dados booleanas por meio de botões, ao menos 2 sensores distintos, um componente de comunicação serial, comunicação com broker usando MQTT, apresenta dashboard para registro dos dados, mas não possui ao menos 1 atuador e/ou alerta específico do projeto com comportamento de acordo com regra de negócio do TAPI e/ou requisito previamente mapeados. Apresenta o mínimo de 2 casos de teste em diagrama de sequência UML, com descrições, mas há elementos incorretos.

AVANÇADO - Nota de 7,6 até 10.
O artefato possui ao menos 2 saídas informacionais em LEDs, ao menos 2 entradas de dados booleanas por meio de botões (exemplo, menu de opções ou RESET ou confirmações), ao menos 2 sensores distintos (sendo no mínimo, um analógico e um digital), um componente de comunicação serial (ex. display 16x2 ou sensor AHT10 com comunicação I2C, ou sensor RFID com comunicação SPI), comunicação com broker usando MQTT, apresenta dashboard para registro dos dados e possui ao menos 1 atuador e/ou alerta específico do projeto com comportamento de acordo com regra de negócio do TAPI e/ou requisitos previamente mapeada (e.g., buzzer, notificação push por IFTTT, etc). O mínimo de 2 casos de teste deve ser adicionado ao conjunto de testes, e eles estão dispostos corretamente em diagramas de sequência UML e descritos de forma objetiva, considerando ainda que o protótipo consegue passar nos casos de teste descritos. Além disso, há ilustrações e/ou fotos pertinentes do protótipo e há conclusões preliminares coerentes ao final da documentação.


Observação: lembrem-se que critérios de qualidade não são uma checklist! Os professores podem cobrar conhecimento prévio de outras sprints e até de outros módulos.


## Artefato 13

Descrição
Cada grupo deve seguir elaborando o Manual de Instruções do projeto. Neste artefato será entregue a versão incremental do manual, que deve contemplar as seções previstas:



atualização da seção 1.1 componentes externos

seção 1.2 requisitos de conectividade

seção 2 guia de montagem

seção 3 guia de instalação

seção 4 guia de configuração

seção 5 guia de operação


A versão final será entregue na próxima sprint, com as seções finais e revisões apontadas pelos professores. 


Sigam o template em Markdown disponível já no seu repositório (https://git.inteli.edu.br/templates/primeiro-ano/in04/template_m4/-/blob/main/document/TemplateManual.md)


Escrevam pensando em quem vai usar o dispositivo, e não em quem o desenvolveu.


Serão avaliadas a presença de todas as seções previstas e a atualização do histórico de revisões, a clareza e a objetividade dos textos, a qualidade das ilustrações, tabelas e esquemáticos e sua referência no texto (por exemplo, "Na Figura 1 vemos os componentes utilizados pela solução"), a coerência do manual com a solução desenvolvida e sua adequação a quem vai reproduzir a solução e usar o dispositivo.


## Artefato 14

Descrição
Documentação: Preencher seção 3.3.6.

Instruções para obter 100% da nota: Descreva as tecnologias utilizadas de forma detalhada (visão de tecnologia, do RM-ODP). Com base no diagrama de arquitetura da entrega anterior, construa uma versão de diagrama de blocos especificando as tecnologias utilizadas. Grave um vídeo descrevendo a arquitetura e especificando as tecnologias. Envie o vídeo publicando em Google Drive (ou similar) e compartilhe o link.


Faça também uma tabela dos possíveis componentes utilizados. Todos os componentes devem estar presentes na arquitetura. O diagrama de arquitetura deve:
- mostrar microcontroladores, incluindo descrições de sua função no sistema (por exemplo: "Irá processar o sinal dos sensores a cada X minutos");
- mostrar sensores, incluindo descrição de função e especificações técnicas do tipo de informação que será coletada;
- mostrar apresentadores de informação (displays), incluindo descrição de que tipo de informação será apresentada (por exemplo, "Mostrar temperatura dos sensores");
- mostrar atuadores, caso existam na solução, incluindo descrições do que irão acionar (por exemplo, "Ligar motor de irrigação durante x minutos");
- mostrar o broker MQTT e o dashboard que é a interface do usuário;
- mostrar ligações entre os elementos (com fio ou sem fio) - incluindo conexões com sensores e atuadores, conexão com WiFi, entre outros.

CRITÉRIOS DE QUALIDADE: 

SEM EVIDÊNCIAS - Nota 0.
A seção 3.3.6 não foi preenchida e o vídeo NÃO foi entregue dentro do prazo pelo grupo de alunos.

INSUFICIENTE - Nota de 0,1 até 2,5.
No vídeo, o grupo descreveu a arquitetura da solução em blocos, porém esta figura não mostra a tecnologia dos microcontroladores, nem dos sensores, nem dos displays, não mostra o broker MQTT nem a tecnologia da dashboard/interface do usuário, além de não explicar as ligações entre os elementos. A tabela de componentes está presente, mas não descreve devidamente todos os componentes da solução.

BÁSICO - Nota de 2,6 até 5,0.
No vídeo, o grupo demonstra o diagrama da arquitetura da solução em blocos, mostrando a tecnologia dos microcontroladores (incluindo descrições) e dos sensores (incluindo descrição e especificações técnicas), mas não mostra tecnologia dos displays, não mostra o broker MQTT e a tecnologia da dashboard/interface do usuário, além de não explicar as ligações entre os elementos. A tabela de componentes está presente, mas não descreve devidamente todos os componentes da solução.

INTERMEDIÁRIO - Nota de 5,1 até 7,5.
No vídeo, o grupo demonstra o diagrama da arquitetura da solução em blocos, mostrando a tecnologia dos microcontroladores (incluindo descrições), dos sensores (incluindo descrição de função e especificações técnicas), mostra a tecnologia dos dispositivos de comunicação serial (incluindo descrição), mostra o broker MQTT e a tecnologia da dashboard/interface do usuário, mas não explica as ligações entre os elementos. A tabela de componentes está presente, descrevendo devidamente todos os componentes da solução.

AVANÇADO - Nota de 7,6 até 10.
No vídeo, o grupo demonstra o diagrama da arquitetura da solução em blocos, mostrando tecnologia dos microcontroladores (incluindo descrições), dos sensores (incluindo descrição de função e especificações técnicas), dos displays (incluindo descrição de que tipo de informação será apresentada), o broker MQTT e a tecnologia da dashboard/interface do usuário, além de explicar de forma detalhada as ligações entre os elementos (e.g., protocolos de comunicação utilizados e exemplos de fluxos de mensagens enviadas e recebidas). A tabela de componentes está presente, descrevendo devidamente todos os componentes da solução.


Observação: lembrem-se que critérios de qualidade não são uma checklist! Os professores podem cobrar conhecimento prévio de outras sprints e até de outros módulos.


## Artefato 15

Manual de Instruções: Preencher seção 6 do manual.

Instruções: Descreva os materiais utilizados no MVP (protótipo físico final), o método de descarte (em formato de orientações práticas) e a vida útil desses materiais (o momento em que esses materiais deveriam ser descartados), tendo atenção aos riscos de descarte incorreto. Sugestão: crie uma tabela com as colunas "Material", "Vida útil estimada" e "Método de Descarte"

Critérios de Qualidade:
SEM EVIDÊNCIAS - Nota 0.
Documento não apresenta qualquer menção ou sugestão de descarte.

INSUFICIENTE - Nota de 0,1 até 2,5.
Documento não descreve todos os itens solicitados.

BÁSICO - Nota de 2,6 até 5,0.
Documento apresenta somente a descrição dos três itens solicitados: 1. materiais utilizados; 2. o método de descarte e 3. a vida útil desses materiais. Não há ênfase aos riscos de descarte incorreto de materiais tóxicos ou de risco ambiental imediato.

INTERMEDIÁRIO - Nota de 5,1 até 7,5.
Documento apresenta os três itens solicitados - 1. materiais utilizados;, 2. o método de descarte, e 3. a vida útil desses materiais. - dando ênfase aos riscos de descarte incorreto de materiais tóxicos ou de risco ambiental imediato.

AVANÇADO - Nota de 7,6 até 10.
Documento apresenta os três itens solicitados - 1. materiais utilizados, 2. o método de descarte, e 3. a vida útil desses materiais. - dando ênfase aos materiais tóxicos ou de risco ambiental imediato. Além disso, as orientações são expressas de maneira clara, coesa e de fácil compreensão para o leitor (considerando-se a[s] persona[s] que terá[ão] acesso a esta documentação).


Observação: lembrem-se que critérios de qualidade não são uma checklist! Os professores podem cobrar conhecimento prévio de outras sprints e até de outros módulos.
