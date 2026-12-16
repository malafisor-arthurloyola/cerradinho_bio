# Banco compartilhado (Supabase)

Protótipo: **RLS aberta ao anon, dados fictícios**. Para produção, trocar por login e regras por persona.

Tabelas do dashboard (issue #223):

| Tabela | O que guarda |
|---|---|
| `ativos` | Cada ativo da carteira (`data` = ativo inteiro, `stage` para consulta) |
| `cercas` | Cercas virtuais (usina, oficina ou área autorizada); o vínculo com a oficina fica em `shape.supplierId` |
| `avisos` | Avisos por persona (PCM, Fiscal, Logística) |
| `oficinas` | Fornecedores (`data` = oficina inteira) |

As quatro têm Realtime ligado, então a mudança feita num computador aparece nos outros.

## Como reproduzir o banco

1. Crie um projeto no Supabase.
2. Rode, na ordem, `migrations/20261203_carteira_cercas_avisos.sql` e `migrations/20261203_oficinas_compartilhadas.sql` no SQL Editor.
3. Em `src/frontend/.env.local` (ignorado pelo Git), preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` com a URL e a chave **publishable**. Veja `.env.example`.

Nunca coloque a chave `service_role` no frontend nem no repositório. Sem as duas variáveis o dashboard segue só com o `localStorage`. No modo MQTT a carteira vem do broker e não usa as tabelas `ativos`, `avisos` e `oficinas` (as cercas continuam no banco).

## Recompor as cercas das usinas

Se o banco for apagado, rode as migrations (acima) e depois `seed/cercas_usinas.sql` no SQL Editor. Ele recria as cercas das usinas de Chapadão do Céu (GO) e de Maracaju (MS) e do terminal de logística de Chapadão do Sul (MS). Rodar de novo não altera o que já existe. Oficinas e cercas de teste não entram: são fictícias ou de ensaio.

## Onde ficam as cercas

As cercas virtuais ficam **na tabela `cercas` do Supabase**, e não na mensagem retida MQTT `guaratracking/config/cercas` que o card #223 previa no início. Motivo: o banco já compartilha os ativos e as oficinas entre as personas, tem Realtime e permite gravar só a cerca alterada (duas pessoas desenhando ao mesmo tempo não apagam a cerca uma da outra). O firmware não lê essas cercas: no `bancada` quem decide é o dashboard, que publica o comando `alarme`. O comando `cerca` na NVS só seria necessário para o modo economia (deep sleep).

## Modo híbrido (carteira no banco e dispositivo no broker)

O dashboard fica no modo carteira (cadastro, NF, liberação, tudo no Supabase) e, ao marcar **"Conectar dispositivo (MQTT)"** no painel "Teste de campo", conecta também ao broker do `.env.local` (`VITE_MQTT_URL`, `VITE_MQTT_USERNAME` e `VITE_MQTT_PASSWORD`, só no arquivo local). O dispositivo ligado ao ativo escolhido passa a aplicar nele a posição (a cerca muda a etapa), o lacre (violado ou íntegro, com histórico e aviso de alta prioridade) e a bateria, e o `alarme` sai em `guaratracking/<device_id>/cmd` do dispositivo acompanhado. O topo da tela mostra "Dispositivo: conectado, último sinal há X s".
