-- =====================================================================
-- PRODUTOS DEMONSTRATIVOS — execute depois de 001_schema.sql (e, de preferência, 002)
--
-- SEGURO PARA EXECUTAR VÁRIAS VEZES:
--   * cada produto tem um "slug" fixo; se ele já existe, NÃO é duplicado e
--     nome, descrição, preço e disponibilidade que você editou são preservados;
--   * a única coisa preenchida em produtos já existentes é a foto, e só quando ainda está vazia.
--
-- ATENÇÃO — PREÇOS DEMONSTRATIVOS: todos os valores abaixo são fictícios
-- (price_is_demo = true). Troque pelo preço real no painel /admin > Produtos e
-- desmarque "Preço demonstrativo".
--
-- FOTOS: usam fotografias reais do Unsplash (licença Unsplash, uso livre), com
-- parâmetros de largura/qualidade para carregar rápido. Para usar as suas fotos,
-- troque a imagem de cada produto pelo painel (upload).
-- Se você rodou a versão antiga do 002, os 4 exemplos antigos continuam lá; exclua-os pelo painel.
-- =====================================================================

-- Garante as categorias usadas abaixo (não altera as que já existem).
insert into public.categories (name, slug, position) values
  ('Fatias de bolo',          'fatias-de-bolo',    0),
  ('Bolos artesanais',        'bolos',            1),
  ('Brownies',                'brownies',         2),
  ('Brigadeiros',             'brigadeiros',      3),
  ('Tortas',                  'tortas',           4),
  ('Cookies',                 'cookies',          5),
  ('Doces especiais',         'doces-especiais',  6),
  ('Combos e caixas presente','combos-presentes', 7)
on conflict (slug) do nothing;

update public.categories set position = 0 where slug = 'fatias-de-bolo';

insert into public.products
  (slug, category_id, name, description, price, price_is_demo, is_featured, is_available, variations, image_url)
select v.slug, c.id, v.name, v.description, v.price, true, v.is_featured, true, v.variations, v.image_url
from (values
  ('bolo-de-ninho-com-morango', 'bolos', 'Bolo de Ninho com Morango', 'Massa fofinha, creme leve de leite Ninho e morangos frescos por cima. Feito sob encomenda.', 89.90, true, '[{"name":"Pequeno (serve 8)","price_delta":0},{"name":"Grande (serve 16)","price_delta":55}]'::jsonb, 'https://images.unsplash.com/photo-1641848421644-a1603f016f51?auto=format&fit=crop&w=1000&q=75'),
  ('bolo-naked-de-chocolate', 'bolos', 'Bolo Naked de Chocolate', 'Camadas de massa de chocolate úmida com recheio cremoso, sem cobertura lateral para mostrar cada camada.', 119.00, false, '[{"name":"Pequeno (serve 10)","price_delta":0},{"name":"Grande (serve 20)","price_delta":70}]'::jsonb, 'https://images.unsplash.com/photo-1592962826124-56f6e78c6f18?auto=format&fit=crop&w=1000&q=75'),
  ('brownie-de-chocolate', 'brownies', 'Brownie de Chocolate', 'Brownie artesanal com chocolate intenso, casquinha fina e interior macio.', 12.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1461009312844-e80697a81cc7?auto=format&fit=crop&w=1000&q=75'),
  ('brigadeiros-gourmet-caixa-6', 'brigadeiros', 'Brigadeiros Gourmet (caixa com 6)', 'Brigadeiros enrolados à mão com chocolate de verdade e finalização delicada.', 28.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1511938842055-c59f750525b4?auto=format&fit=crop&w=1000&q=75'),
  ('cheesecake-de-mirtilo', 'tortas', 'Cheesecake de Mirtilo', 'Base amanteigada crocante, creme suave de queijo e calda de mirtilo.', 98.00, false, '[{"name":"Média (serve 8)","price_delta":0},{"name":"Grande (serve 14)","price_delta":45}]'::jsonb, 'https://images.unsplash.com/photo-1695088957322-e253097aa640?auto=format&fit=crop&w=1000&q=75'),
  ('fatia-de-cheesecake-de-mirtilo', 'tortas', 'Fatia de Cheesecake de Mirtilo', 'Uma fatia individual para a pausa do café, com calda de mirtilo.', 18.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1702925614886-50ad13c88d3f?auto=format&fit=crop&w=1000&q=75'),
  ('cookie-gotas-de-chocolate', 'cookies', 'Cookie de Gotas de Chocolate', 'Cookie artesanal com borda dourada, centro macio e muitas gotas de chocolate.', 9.50, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1639678114429-a915fdb55000?auto=format&fit=crop&w=1000&q=75'),
  ('bombons-de-chocolate-fino', 'doces-especiais', 'Bombons de Chocolate Fino (caixa com 8)', 'Seleção de bombons artesanais de chocolate, ótima para presentear.', 42.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1549007860-1927001d0502?auto=format&fit=crop&w=1000&q=75'),
  ('rolinho-de-canela-glaceado', 'doces-especiais', 'Rolinho de Canela Glaceado', 'Massa macia enrolada com canela e finalizada com cobertura cremosa.', 11.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1694632288834-17d86b340745?auto=format&fit=crop&w=1000&q=75'),
  ('caixa-de-macarons', 'combos-presentes', 'Caixa de Macarons (6 unidades)', 'Macarons de sabores variados em caixa branca, prontos para presentear.', 54.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1491821893533-80f535044695?auto=format&fit=crop&w=1000&q=75'),
  ('caixa-presente-de-macarons', 'combos-presentes', 'Caixa Presente de Macarons', 'Caixa de macarons para datas especiais. Consulte sabores e personalização.', 78.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1700159308847-9de1fa608dc7?auto=format&fit=crop&w=1000&q=75')
) as v(slug, cat, name, description, price, is_featured, variations, image_url)
join public.categories c on c.slug = v.cat
on conflict (slug) do update
  set image_url = coalesce(public.products.image_url, excluded.image_url);

-- Fatias individuais: fotos de fatias reais e diferentes dos bolos inteiros.
insert into public.products
  (slug, category_id, name, description, price, price_is_demo, is_featured, is_available, variations, image_url)
select v.slug, c.id, v.name, v.description, v.price, true, false, true, '[]'::jsonb, v.image_url
from (values
  ('fatia-chocolate-belga', 'Fatia de Chocolate Belga', 'Fatia alta de bolo de chocolate úmido, recheada em camadas e finalizada com ganache brilhante.', 19.00, 'https://images.unsplash.com/photo-1496775107177-d18889b446f7?auto=format&fit=crop&w=900&q=78'),
  ('fatia-red-velvet', 'Fatia Red Velvet', 'Massa vermelha aveludada, camadas de cream cheese e migalhas delicadas por cima.', 21.00, 'https://images.pexels.com/photos/30877397/pexels-photo-30877397.jpeg?auto=compress&cs=tinysrgb&w=900'),
  ('fatia-ninho-morango', 'Fatia de Ninho com Morango', 'Massa branca macia, creme de leite em pó e morangos entre as camadas.', 20.00, 'https://images.unsplash.com/photo-1794631195206-b35d0cc7a75d?auto=format&fit=crop&w=900&q=78'),
  ('fatia-cenoura-chocolate', 'Fatia de Cenoura com Chocolate', 'Bolo de cenoura fofinho com cobertura generosa de chocolate sobre cada fatia.', 16.00, 'https://images.pexels.com/photos/9501447/pexels-photo-9501447.jpeg?auto=compress&cs=tinysrgb&w=900'),
  ('fatia-limao-siciliano', 'Fatia de Bolo de Limão', 'Bolo cítrico e macio com cobertura delicada e raspas frescas de limão.', 17.00, 'https://images.unsplash.com/photo-1767032778094-1edb984e5b23?auto=format&fit=crop&w=900&q=78'),
  ('fatia-cheesecake-basco', 'Fatia de Cheesecake Basco', 'Centro cremoso com topo caramelizado, preparado para servir em uma fatia generosa.', 22.00, 'https://images.unsplash.com/photo-1767335911122-e996a8c3f06c?auto=format&fit=crop&w=900&q=78')
) as v(slug, name, description, price, image_url)
join public.categories c on c.slug = 'fatias-de-bolo'
on conflict (slug) do update
  set image_url = coalesce(public.products.image_url, excluded.image_url);

-- Cardápio solicitado na etapa visual. Slugs próprios mantêm a carga repetível;
-- as imagens só completam produtos já existentes sem substituir fotos editadas.
insert into public.products
  (slug, category_id, name, description, price, price_is_demo, is_featured, is_available, variations, image_url)
select v.slug, c.id, v.name, v.description, v.price, true, v.is_featured, true, v.variations, v.image_url
from (values
  ('bolo-chocolate-belga', 'bolos', 'Bolo de Chocolate Belga', 'Camadas de massa úmida de cacau com ganache feita de chocolate belga.', 148.00, true, '[{"name":"Pequeno (serve 8)","price_delta":0},{"name":"Grande (serve 16)","price_delta":72}]'::jsonb, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=78'),
  ('bolo-red-velvet', 'bolos', 'Bolo Red Velvet', 'Massa aveludada com toque delicado de cacau e creme suave.', 156.00, false, '[{"name":"Pequeno (serve 8)","price_delta":0},{"name":"Grande (serve 16)","price_delta":74}]'::jsonb, 'https://images.unsplash.com/photo-1586788680434-30d324b2d46f?auto=format&fit=crop&w=900&q=78'),
  ('bolo-ninho-morango', 'bolos', 'Bolo de Ninho com Morango', 'Creme leve de leite em pó, morangos frescos e massa fofinha.', 142.00, false, '[{"name":"Pequeno (serve 8)","price_delta":0},{"name":"Grande (serve 16)","price_delta":68}]'::jsonb, 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=78'),
  ('torta-de-limao', 'tortas', 'Torta de Limão', 'Creme cítrico aveludado sobre base amanteigada e merengue tostado.', 98.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=900&q=78'),
  ('brownie-com-ganache', 'brownies', 'Brownie com Ganache', 'Chocolate intenso, casquinha delicada e centro macio.', 16.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=78'),
  ('brigadeiro-gourmet-unitario', 'brigadeiros', 'Brigadeiro Gourmet', 'Chocolate nobre enrolado à mão e finalizado com granulado belga.', 8.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1787788629765-da4014fdbedd?auto=format&fit=crop&w=900&q=78'),
  ('cookie-de-chocolate', 'cookies', 'Cookie de Chocolate', 'Borda dourada, interior macio e generosas gotas de chocolate.', 12.00, false, '[]'::jsonb, 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=78'),
  ('cheesecake-frutas-vermelhas', 'tortas', 'Cheesecake de Frutas Vermelhas', 'Creme delicado de queijo com calda artesanal de frutas vermelhas.', 112.00, false, '[{"name":"Média (serve 8)","price_delta":0},{"name":"Grande (serve 14)","price_delta":48}]'::jsonb, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=78')
) as v(slug, cat, name, description, price, is_featured, variations, image_url)
join public.categories c on c.slug = v.cat
on conflict (slug) do update
  set image_url = coalesce(public.products.image_url, excluded.image_url);
