# #244 — Comparação do dashboard em Demonstração e MQTT

- **Data:** 08/12/2026
- **Base da Sprint 05:** `39c4f9e27678bfdb8da5c3f357ae54f03feb83e1` (`develop`)
- **Ambiente:** Chromium desktop, build Vite, EMQX 5.8.9 local e simulador MQTT `prototipo-244`.

**Fontes:** Demonstração usa dados fictícios internos do painel. No MQTT, status, posição e resposta ao comando vieram do simulador via broker. O cenário sem publicação usou o mesmo broker com a sessão limpa. O teste de queda e reconexão do CT99 usou um WebSocket controlado pelo teste.

**Reprodução:** [Roteiro Playwright para paridade sem hardware](../../../../src/frontend/README.md#paridade-do-dashboard-sem-hardware).

| Tela e ação | Demonstração | MQTT simulado | Resultado da comparação |
| --- | --- | --- | --- |
| Início, Fiscal e Logística — abrir as visões de trabalho | Carteira fictícia com riscos, pendências fiscais e passagens logísticas. | Estrutura das visões disponível. A carteira ficou vazia com o cenário MQTT utilizado. | Origem e cobertura diferentes. O ensaio MQTT não incluiu uma carteira fiscal ou logística completa. |
| Novo ativo — abrir o fluxo | Assistente com ativo, foto, defeito, oficina, prazo e TAG. | Tela “Abrir o ciclo do ativo” com ação “Abrir ciclo na placa”. | Fluxos diferentes. A referência à placa pode confundir enquanto o simulador é a fonte; esta ação foi inspecionada, sem envio. |
| Visão geral de telemetria — consultar indicadores | Indicadores, tabela de atenção e eventos do cenário fictício. | Mesmos indicadores e áreas para o recorte de telemetria. A contagem variou conforme o cenário. | Estrutura compartilhada. Comparar indicadores com entradas equivalentes antes de cobrar igualdade de totais. |
| Equipamentos — pesquisar, limpar e abrir detalhe | Busca sem resultado mostra “Nenhum equipamento encontrado”. Ao limpar, a lista volta; o detalhe exibe ciclo, telemetria, comandos, histórico e laboratório de cenários. Há cadastro fictício. | Mesma busca e estado vazio por filtro. Ao limpar, foi possível abrir o detalhe de `prototipo-244`, com ciclo, telemetria, comandos e histórico. | Consulta equivalente no recorte testado. Cadastro fictício e laboratório são específicos da Demonstração. |
| Alertas — abrir a lista | Cenário com alertas e ação “Reiniciar cenário”. | Ação “Limpar sessão local”. A execução focada em status e comandos não capturou uma violação nova nessa tela. | As ações de limpeza têm escopos distintos. O tratamento de um alerta MQTT ao vivo ficou fora da cobertura observada. |
| Mapa — abrir a lista de últimas posições | Posições fictícias. Os testes da Demonstração confirmaram que perder fix preserva o último ponto válido. | Posição fictícia recebida por MQTT, confirmada no detalhe do dispositivo. A rota de mapa abriu com os controles. | Mesma finalidade. O ensaio não comparou o clique em marcadores nem carregou mapa-base externo. |
| Ciclos e retornos — consultar ciclos | Lista, ação “Operar ciclo” e histórico. Teste de cadastro sem ciclo confirmou separação dos encerrados. | Lista, ação “Operar ciclo” e seção de histórico disponíveis. | Estrutura compartilhada. O ciclo completo de remessa e retorno não foi operado nos dois modos. |
| Dispositivos — conferir telemetria e comandos | Telemetria e comandos locais. O laboratório permite aplicar estímulos. Os testes cobriram comando sem retorno e reaplicação do lacre. | Recebeu bateria de 68%, posição fictícia `-21.12, -48.52` e conexão ao broker. O comando de autorização retornou “Executado pelo simulador”. | Ambos identificam a origem da execução. O MQTT espera a resposta do simulador e a Demonstração faz a operação no cenário local. |
| Relatórios — abrir indicadores | Relatórios com gráficos e opção “Exportar CSV simulado”. | “Relatórios indisponíveis no modo MQTT”. | Diferença funcional a levar para a revisão de paridade. |
| Estado vazio — filtrar e iniciar sem telemetria | Filtro sem correspondência mostra “Nenhum equipamento encontrado”. O cenário inicial contém dados fictícios. | Filtro sem correspondência mostra a mesma mensagem. Antes da primeira telemetria, a linha provisória “Protótipo ESP32” mostra “Sem leitura”, “Sem posição válida”, “Não informado” na atualização e **“NaN dias fora”**. | Corrigir a apresentação da duração desconhecida e identificar a linha como dispositivo aguardando o primeiro sinal. |
| Desconexão e última atualização — comparar o relógio e a informação exibida | O estímulo de perda MQTT mostra “Conexão perdida (LWT) · simulado”. O relógio do cenário avançou de 10:00:00 a 10:00:01, enquanto o último contato anterior permaneceu visível. | O CT99 mostrou aviso de desconexão e manteve a última leitura. Na reconexão, aceitou status retido sem avançar o relógio de atualização e manteve o aviso até receber um status novo. | Os relógios representam informações diferentes. A perda simulada da TAG e a perda do WebSocket do painel devem ficar identificadas separadamente. |

**Ajustes a discutir na revisão:** tratar “NaN dias fora” no estado inicial, revisar a referência ao ESP32 e à placa enquanto o simulador estiver selecionado e esclarecer a disponibilidade de relatórios por fonte.

**Verificações:** TypeScript e build Vite concluídos, 132 testes de domínio aprovados, 8 testes existentes de Demonstração aprovados e CT99 automatizado aprovado. O roteiro de paridade passou nos seis testes, dois por cenário. O runtime de teste foi Node 24.13.0, abaixo da versão declarada no projeto para a linha 24. O build emitiu avisos de tamanho de bundle e de imports estáticos e dinâmicos.

**Limites:** dados fictícios, desktop, broker local e reconexão do navegador reproduzida por teste automatizado. ESP32 físico, broker em nuvem, telas móveis e percurso completo de remessa e retorno ficaram fora do ensaio.
