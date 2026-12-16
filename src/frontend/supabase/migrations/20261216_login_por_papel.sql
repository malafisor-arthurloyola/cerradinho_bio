-- Fecha o banco compartilhado: só contas com papel (app_metadata.papel) leem e gravam (issue #273).
-- Antes de aplicar num banco em uso: publicar o painel com login e criar as contas (supabase/README.md).

begin;

drop policy "prototipo_ativos_all" on public.ativos;
drop policy "prototipo_cercas_all" on public.cercas;
drop policy "prototipo_avisos_all" on public.avisos;
drop policy "prototipo_oficinas_all" on public.oficinas;

create policy "equipe_ativos_all" on public.ativos for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'))
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'));
create policy "equipe_cercas_all" on public.cercas for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'))
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'));
create policy "equipe_avisos_all" on public.avisos for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'))
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'));
create policy "equipe_oficinas_all" on public.oficinas for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'))
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' in ('pcm', 'fiscal', 'logistica'));

-- Projetos novos do Supabase podem não liberar tabelas novas para a API; o acesso às linhas continua limitado pelas políticas.
grant select, insert, update, delete on public.ativos, public.cercas, public.avisos, public.oficinas to authenticated, service_role;

commit;
