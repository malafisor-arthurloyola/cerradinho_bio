# Revisão orientada à rubrica — versão 2

## Mudança criativa

A versão anterior usava nove quadros editoriais. A V2 transforma o evento de violação em condutor contínuo por dezesseis capítulos e mantém uma trilha arquitetural persistente. Evidências reais substituem representações genéricas do protótipo, MQTT, LCD e dashboard.

## P0/P1 tratados no projeto

- Removidos os quadros vazios entre capítulos.
- Ampliadas pinagem, meios físicos/sem fio, frequências, intervalos e limites.
- Separadas as telas reais do LCD; removida a combinação inexistente de lacre e MQTT em uma única tela.
- Corrigido RF008 para conectividade e RF010 para fila/reenvio.
- Corrigida a evidência para CT70–CT78 e CT83.
- Explicitados QoS 0, retenção, LWT, ausência de ACK de aplicação, descarte e resumo quando a fila enche.
- Substituído o dashboard ilustrativo por captura real, rotulada como MSW/dados simulados.
- Transformada a enumeração de RF/RNF em relação causal requisito → mecanismo → limite.

## Verificações executadas

- `hyperframes check --json`: execução, leiaute, contraste, craft e áudio sem erros ou alertas.
- Cento e sete quadros de revisão cobriram batidas, formato móvel e os 15 cortes; não há corte de conteúdo, colisão ou flash vazio.
- Todas as 16 faixas foram sintetizadas localmente com Kokoro a 1,25×, sem custo.
- O MP4 final foi integralmente decodificado e reinspecionado: H.264 em 1920 × 1080 a 30 fps, AAC estéreo a 48 kHz e duração de 263,33 s.
- O áudio foi medido, não ouvido pelo agente: volume médio de -23,9 dB, pico de -1,0 dB e somente duas pausas superiores a 0,8 s, ambas entre capítulos.
- Permanecem 17 alertas de manutenibilidade do lint: uma linha do tempo densa e 16 cenas aninhadas. Eles não afetam renderização, leiaute ou legibilidade, mas a separação futura em subcomposições facilitaria manutenção.
- A avaliação auditiva humana de dicção, pronúncia e equilíbrio subjetivo continua obrigatória antes da entrega; o agente não ouve o áudio.

## Ponto mais sensível

A cena RNF concentra cinco relações e exige inspeção em 360 px. Se a folha móvel não sustentar a leitura, o capítulo deve ser dividido sem reduzir conteúdo.
