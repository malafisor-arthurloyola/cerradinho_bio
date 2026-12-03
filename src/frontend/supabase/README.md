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
