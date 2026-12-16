-- Cercas reais das usinas, para recompor o banco se ele for apagado (card #269).
-- Rodar no SQL Editor do Supabase, depois das migrations. Pode rodar mais de uma vez: o que já existe
-- não é alterado, para não desfazer ajustes feitos no painel. Só localização pública; nenhum dado do parceiro.

-- Fonte: contorno da Usina Termoelétrica Porto das Águas no OpenStreetMap, no complexo da usina (consulta em 16/12/2026).
insert into public.cercas (id, name, kind, shape) values
  ('cerca-usina-chapadao-ceu', 'Usina CerradinhoBio e Neomille (Chapadão do Céu, GO)', 'usina',
   '{"type":"polygon","points":[{"lat":-18.47013,"lng":-52.610944},{"lat":-18.479192,"lng":-52.591778},{"lat":-18.471183,"lng":-52.587444},{"lat":-18.461368,"lng":-52.608215}]}'::jsonb)
on conflict (id) do nothing;

-- Fonte: ponto do Google Maps; raio estimado pela área de 115 ha noticiada, ajustar no painel (consulta em 16/12/2026).
insert into public.cercas (id, name, kind, shape) values
  ('cerca-usina-neomille-maracaju', 'Usina Neomille (Maracaju, MS)', 'usina',
   '{"type":"circle","center":{"lat":-21.773915,"lng":-54.964816},"radiusM":650}'::jsonb)
on conflict (id) do nothing;

-- Fonte: ponto em mapa público na rodovia MS-306, km 120; raio aproximado, ajustar no painel (consulta em 16/12/2026).
insert into public.cercas (id, name, kind, shape) values
  ('cerca-base-chapadao-do-sul', 'Terminal Cerradinho Logística (Chapadão do Sul, MS)', 'usina',
   '{"type":"circle","center":{"lat":-18.7545902,"lng":-52.7135908},"radiusM":500}'::jsonb)
on conflict (id) do nothing;
