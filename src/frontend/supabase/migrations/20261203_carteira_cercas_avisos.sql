-- Carteira, cercas virtuais e avisos compartilhados entre as personas (issue #223).
-- Protótipo: RLS aberta ao anon, dados fictícios. Para produção, trocar por login e regras por persona.

create table public.ativos (
  id text primary key,
  stage text not null,
  data jsonb not null,                              -- PortfolioAsset inteiro
  fence_state jsonb not null default '{}'::jsonb,   -- reservado; o estado das cercas hoje viaja em data.fenceState
  updated_at timestamptz not null default now()
);

create table public.cercas (
  id text primary key,
  name text not null,
  kind text not null check (kind in ('usina', 'oficina', 'autorizada')),
  shape jsonb not null,                             -- polígono ou círculo; o vínculo com a oficina viaja em shape.supplierId
  updated_at timestamptz not null default now()
);

create table public.avisos (
  id text primary key,
  to_persona text not null check (to_persona in ('pcm', 'fiscal', 'logistica')),
  asset_id text,
  text text not null,
  read boolean not null default false,
  at timestamptz not null default now()
);

create index avisos_to_persona_idx on public.avisos (to_persona, read);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end
$$;

create trigger ativos_touch before update on public.ativos for each row execute function public.touch_updated_at();
create trigger cercas_touch before update on public.cercas for each row execute function public.touch_updated_at();

alter table public.ativos enable row level security;
alter table public.cercas enable row level security;
alter table public.avisos enable row level security;

create policy "prototipo_ativos_all" on public.ativos for all to anon, authenticated using (true) with check (true);
create policy "prototipo_cercas_all" on public.cercas for all to anon, authenticated using (true) with check (true);
create policy "prototipo_avisos_all" on public.avisos for all to anon, authenticated using (true) with check (true);

alter publication supabase_realtime add table public.ativos, public.cercas, public.avisos;
