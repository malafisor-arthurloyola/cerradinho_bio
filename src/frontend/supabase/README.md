# Banco compartilhado (Supabase)

Protótipo com dados fictícios. O acesso exige login: as políticas RLS liberam as tabelas só para contas com papel (`pcm`, `fiscal` ou `logistica`). Não há regra diferente por papel no banco.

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
2. Rode, na ordem, `migrations/20261203_carteira_cercas_avisos.sql`, `migrations/20261203_oficinas_compartilhadas.sql` e `migrations/20261216_login_por_papel.sql` no SQL Editor.
3. Crie as contas (seção abaixo).
4. Em `src/frontend/.env.local` (ignorado pelo Git), preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` com a URL e a chave **publishable**. Veja `.env.example`.

Nunca coloque a chave `service_role` no frontend nem no repositório. Sem as duas variáveis o dashboard segue só com o `localStorage`. No modo MQTT a carteira vem do broker e não usa as tabelas `ativos`, `avisos` e `oficinas` (as cercas continuam no banco).

## Contas

Em **Authentication > Users > Add user > Create new user**, crie uma conta por pessoa (`geraldo@guaratracking.test`, `clarice@guaratracking.test` e `izidio@guaratracking.test`; no painel basta digitar o nome), com **Auto Confirm User** marcado. A senha é definida ali e não vai para o repositório. Depois, grave o papel de cada conta no SQL Editor, conferindo os e-mails:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('papel', p.papel)
from (values
  ('geraldo@guaratracking.test', 'pcm'),
  ('clarice@guaratracking.test', 'fiscal'),
  ('izidio@guaratracking.test', 'logistica')
) as p(email, papel)
where auth.users.email = p.email;
```

O papel fica em `app_metadata`, que o próprio usuário não altera. Quem já estava conectado precisa sair e entrar de novo para o papel valer. Também vale desligar **Allow new users to sign up** em Authentication > Sign In / Providers: uma conta criada por fora não tem papel e não lê nada, mas não há motivo para aceitar cadastros.

Ao aplicar a migration de login num banco já em uso, publique antes o painel com a tela de login: a versão antiga, sem login, para de ler e gravar.

## Recompor as cercas das usinas

Se o banco for apagado, rode as migrations (acima) e depois `seed/cercas_usinas.sql` no SQL Editor. Ele recria as cercas das usinas de Chapadão do Céu (GO) e de Maracaju (MS) e do terminal de logística de Chapadão do Sul (MS). Rodar de novo não altera o que já existe. Oficinas e cercas de teste não entram: são fictícias ou de ensaio.

## Onde ficam as cercas

As cercas virtuais ficam **na tabela `cercas` do Supabase**, e não na mensagem retida MQTT `guaratracking/config/cercas` que o card #223 previa no início. Motivo: o banco já compartilha os ativos e as oficinas entre as personas, tem Realtime e permite gravar só a cerca alterada (duas pessoas desenhando ao mesmo tempo não apagam a cerca uma da outra). O firmware não lê essas cercas: no `bancada` quem decide é o dashboard, que publica o comando `alarme`. O comando `cerca` na NVS só seria necessário para o modo economia (deep sleep).

## Modo híbrido (carteira no banco e dispositivo no broker)

O dashboard fica no modo carteira (cadastro, NF, liberação, tudo no Supabase) e, ao marcar **"Conectar dispositivo (MQTT)"** no painel "Teste de campo", conecta também ao broker do `.env.local` (`VITE_MQTT_URL`, `VITE_MQTT_USERNAME` e `VITE_MQTT_PASSWORD`, só no arquivo local). O dispositivo ligado ao ativo escolhido passa a aplicar nele a posição (a cerca muda a etapa), o lacre (violado ou íntegro, com histórico e aviso de alta prioridade) e a bateria, e o `alarme` sai em `guaratracking/<device_id>/cmd` do dispositivo acompanhado. O topo da tela mostra "Dispositivo: conectado, último sinal há X s".
