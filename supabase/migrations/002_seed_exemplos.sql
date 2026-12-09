-- =====================================================================
-- CATEGORIAS E DEPOIMENTOS DE EXEMPLO (OPCIONAL) — execute depois de 001_schema.sql
-- Pode ser executado várias vezes: não duplica nada nem sobrescreve o que você editou.
-- Os produtos de exemplo ficam em 003_seed_produtos_demo.sql.
-- Os depoimentos abaixo são FICTÍCIOS e aparecem identificados como tal.
-- =====================================================================

insert into public.categories (name, slug, position) values
  ('Bolos artesanais',        'bolos',            1),
  ('Brownies',                'brownies',         2),
  ('Brigadeiros',             'brigadeiros',      3),
  ('Tortas',                  'tortas',           4),
  ('Cookies',                 'cookies',          5),
  ('Doces especiais',         'doces-especiais',  6),
  ('Combos e caixas presente','combos-presentes', 7)
on conflict (slug) do nothing;

-- Depoimentos fictícios: só entram se ainda não existir nenhum depoimento.
insert into public.testimonials (author, text, is_fictional)
select * from (values
  ('Cliente de exemplo 1', 'Depoimento fictício: o brownie derrete na boca e chegou lindo, embalado com todo cuidado.', true),
  ('Cliente de exemplo 2', 'Depoimento fictício: pedi o bolo para um aniversário e ele foi o centro da mesa.', true),
  ('Cliente de exemplo 3', 'Depoimento fictício: pedido simples de fazer e entrega no horário combinado.', true)
) as t(author, text, is_fictional)
where not exists (select 1 from public.testimonials);
