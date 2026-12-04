-- Oficinas (fornecedores) compartilhadas entre os computadores (issue #223).
-- Protótipo: RLS aberta ao anon, dados fictícios. Para produção, trocar por login e regras por persona.
-- Depende de public.touch_updated_at(), criada em 20261203_carteira_cercas_avisos.sql.

create table public.oficinas (
  id text primary key,
  data jsonb not null,                              -- Supplier inteiro (nome, cidade, UF, contato, lat, lng)
  updated_at timestamptz not null default now()
);

create trigger oficinas_touch before update on public.oficinas for each row execute function public.touch_updated_at();

alter table public.oficinas enable row level security;

create policy "prototipo_oficinas_all" on public.oficinas for all to anon, authenticated using (true) with check (true);

alter publication supabase_realtime add table public.oficinas;
