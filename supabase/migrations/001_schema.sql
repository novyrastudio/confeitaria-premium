-- =====================================================================
-- CONFEITARIA PREMIUM — Schema completo (Supabase / PostgreSQL)
-- Execute no Supabase: SQL Editor > New query > cole tudo > Run
--
-- ESTE ARQUIVO PODE SER EXECUTADO VÁRIAS VEZES (idempotente): ele cria o que falta,
-- atualiza o schema antigo (colunas novas), recria as políticas RLS e reaplica os GRANTs.
-- Se o site mostrar erro ao carregar dados, rode-o de novo.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- ADMINISTRADORES
-- Crie o usuário autorizado pelo painel Supabase Auth e conceda acesso
-- manualmente em public.admins. O site não oferece cadastro público.
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Não promova contas novas automaticamente: com cadastro aberto, um visitante
-- poderia tomar posse do painel antes do administrador autorizado.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

alter table public.admins enable row level security;
drop policy if exists "admin le o proprio registro" on public.admins;
create policy "admin le o proprio registro" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- CONFIGURAÇÕES DA CONFEITARIA (linha única, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Minha Confeitaria',
  tagline text not null default 'Confeitaria artesanal',
  logo_url text,
  whatsapp text not null default '',
  instagram text not null default '',
  address text not null default '',
  hours text not null default 'Segunda a sábado, das 9h às 18h',
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  min_order numeric(10,2) not null default 0 check (min_order >= 0),
  payment_methods text[] not null default array['Pix','Dinheiro','Cartão na entrega'],
  attendance_message text not null default 'Atendemos pelo WhatsApp. Responderemos assim que possível.',
  order_info text not null default 'Encomendas de bolos, tortas e kits especiais com pelo menos 3 dias de antecedência.',
  hero_image_url text,
  about_image_url text,
  about_title text not null default 'Feito à mão. Com tempo, cuidado e afeto.',
  about_text text not null default 'Por trás de cada receita existe uma história, um cuidado especial e a vontade de proporcionar momentos deliciosos. Aqui, cada detalhe importa: da escolha dos ingredientes à finalização de cada doce.',
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- CATEGORIAS
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  image_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- PRODUTOS
-- variations: [{"name":"Grande","price_delta":15}, ...]
-- ---------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text,
  price_is_demo boolean not null default false,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  variations jsonb not null default '[]'::jsonb check (jsonb_typeof(variations) = 'array'),
  created_at timestamptz not null default now()
);
create index if not exists products_category_idx on public.products(category_id);

-- Bancos criados pela versão anterior não têm estas colunas.
alter table public.products add column if not exists slug text;
alter table public.products add column if not exists price_is_demo boolean not null default false;

-- Gera "slug" a partir do nome (sem depender da extensão unaccent).
create or replace function public.slugify_text(t text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(
    translate(lower(coalesce(t, '')), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'),
    '[^a-z0-9]+', '-', 'g'));
$$;

-- Preenche o slug dos produtos que já existiam (nomes repetidos ganham sufixo).
with base as (
  select id, public.slugify_text(name) as b,
         row_number() over (partition by public.slugify_text(name) order by created_at, id) as rn
  from public.products
  where slug is null or slug = ''
)
update public.products p
set slug = case
  when base.rn = 1 and not exists (select 1 from public.products o where o.slug = base.b and o.id <> p.id)
    then base.b
  else base.b || '-' || substr(replace(p.id::text, '-', ''), 1, 6)
end
from base
where p.id = base.id;

create unique index if not exists products_slug_key on public.products(slug);

-- Produtos criados pelo painel recebem o slug automaticamente.
create or replace function public.products_set_slug()
returns trigger
language plpgsql
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := public.slugify_text(new.name);
    if new.slug = '' or exists (select 1 from public.products o where o.slug = new.slug and o.id <> new.id) then
      new.slug := coalesce(nullif(new.slug, ''), 'produto') || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_set_slug on public.products;
create trigger products_set_slug
  before insert on public.products
  for each row execute function public.products_set_slug();

-- ---------------------------------------------------------------------
-- DEPOIMENTOS
-- ---------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  text text not null,
  is_fictional boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- PEDIDOS
-- Clientes NÃO acessam estas tabelas diretamente. Só a função create_order
-- (abaixo) insere pedidos; só administradores leem e atualizam.
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity (start with 1001),
  customer_name text not null,
  customer_phone text not null,
  fulfillment text not null check (fulfillment in ('retirada','entrega')),
  address text,
  payment_method text not null,
  notes text,
  subtotal numeric(10,2) not null,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  status text not null default 'aguardando'
    check (status in ('aguardando','confirmado','preparacao','pronto_retirada','saiu_entrega','concluido','cancelado')),
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  name text not null,
  variation text,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  note text
);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- ---------------------------------------------------------------------
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.settings     enable row level security;
alter table public.categories   enable row level security;
alter table public.products     enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders       enable row level security;
alter table public.order_items  enable row level security;

-- Leitura pública (site)
drop policy if exists "settings: leitura publica" on public.settings;
create policy "settings: leitura publica"   on public.settings   for select using (true);
drop policy if exists "categories: leitura publica" on public.categories;
create policy "categories: leitura publica" on public.categories for select using (true);
drop policy if exists "products: leitura publica" on public.products;
create policy "products: leitura publica"   on public.products   for select using (true);
drop policy if exists "testimonials: leitura publica (ativos)" on public.testimonials;
create policy "testimonials: leitura publica (ativos)" on public.testimonials
  for select using (is_active);

-- Escrita e leitura total: somente administradores
drop policy if exists "settings: admin" on public.settings;
create policy "settings: admin"     on public.settings     for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "categories: admin" on public.categories;
create policy "categories: admin"   on public.categories   for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "products: admin" on public.products;
create policy "products: admin"     on public.products     for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "testimonials: admin" on public.testimonials;
create policy "testimonials: admin" on public.testimonials for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "orders: admin" on public.orders;
create policy "orders: admin"       on public.orders       for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "order_items: admin" on public.order_items;
create policy "order_items: admin"  on public.order_items  for all to authenticated using (public.is_admin()) with check (public.is_admin());


-- ---------------------------------------------------------------------
-- PERMISSÕES (GRANT) — o RLS só filtra linhas; antes disso a função precisa
-- ter permissão na tabela. Projetos Supabase novos NÃO expõem mais tabelas
-- do schema public automaticamente, então liberamos explicitamente o mínimo:
--   anon (visitante): só LER catálogo, ajustes e depoimentos ativos (RLS filtra).
--   authenticated: leitura/escrita, mas as políticas acima exigem is_admin().
--   orders/order_items: NENHUM acesso para anon; pedidos só via create_order().
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.settings, public.categories, public.products, public.testimonials
  to anon, authenticated;

grant update on public.settings to authenticated;
grant insert, update, delete on public.categories, public.products, public.testimonials
  to authenticated;

grant select, insert, update, delete on public.orders, public.order_items to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------
-- CRIAR PEDIDO (chamada pública, segura)
-- Os preços e o total são recalculados AQUI a partir do banco;
-- o valor enviado pelo navegador nunca é confiado.
-- ---------------------------------------------------------------------
create or replace function public.create_order(
  p_name text,
  p_phone text,
  p_fulfillment text,
  p_address text,
  p_payment text,
  p_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.settings;
  prod public.products;
  it jsonb;
  v_qty int;
  v_var text;
  v_delta numeric;
  v_unit numeric;
  v_sub numeric := 0;
  v_fee numeric := 0;
  v_total numeric;
  v_items jsonb := '[]'::jsonb;
  v_id uuid;
  v_num bigint;
begin
  if length(trim(coalesce(p_name, ''))) < 2 or length(p_name) > 120 then
    raise exception 'Nome inválido';
  end if;
  if length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) not between 10 and 15 then
    raise exception 'WhatsApp inválido';
  end if;
  if p_fulfillment not in ('retirada', 'entrega') then
    raise exception 'Tipo de recebimento inválido';
  end if;
  if p_fulfillment = 'entrega' and length(trim(coalesce(p_address, ''))) < 8 then
    raise exception 'Informe o endereço de entrega';
  end if;
  if length(trim(coalesce(p_payment, ''))) < 2 or length(p_payment) > 60 then
    raise exception 'Forma de pagamento inválida';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'Carrinho inválido';
  end if;

  select * into s from public.settings where id = 1;

  for it in select * from jsonb_array_elements(p_items) loop
    v_qty := coalesce((it->>'quantity')::int, 0);
    if v_qty < 1 or v_qty > 99 then
      raise exception 'Quantidade inválida';
    end if;

    select * into prod from public.products
      where id = (it->>'product_id')::uuid and is_available;
    if not found then
      raise exception 'Um dos produtos não está mais disponível';
    end if;

    v_var := nullif(trim(coalesce(it->>'variation', '')), '');
    v_delta := 0;
    if v_var is not null then
      select coalesce((e->>'price_delta')::numeric, 0) into v_delta
        from jsonb_array_elements(prod.variations) e
        where e->>'name' = v_var
        limit 1;
      if not found then
        raise exception 'Variação inválida';
      end if;
    end if;

    v_unit := prod.price + v_delta;
    v_sub := v_sub + v_unit * v_qty;
    v_items := v_items || jsonb_build_object(
      'product_id', prod.id,
      'name', prod.name,
      'variation', v_var,
      'quantity', v_qty,
      'unit_price', v_unit,
      'note', nullif(left(trim(coalesce(it->>'note', '')), 300), '')
    );
  end loop;

  if v_sub < s.min_order then
    raise exception 'O pedido mínimo é de R$ %', to_char(s.min_order, 'FM999990D00');
  end if;

  if p_fulfillment = 'entrega' then
    v_fee := s.delivery_fee;
  end if;
  v_total := v_sub + v_fee;

  insert into public.orders (customer_name, customer_phone, fulfillment, address,
                             payment_method, notes, subtotal, delivery_fee, total)
  values (trim(p_name), trim(p_phone), p_fulfillment,
          case when p_fulfillment = 'entrega' then left(trim(p_address), 300) else null end,
          trim(p_payment), nullif(left(trim(coalesce(p_notes, '')), 500), ''),
          v_sub, v_fee, v_total)
  returning id, order_number into v_id, v_num;

  insert into public.order_items (order_id, product_id, name, variation, unit_price, quantity, note)
  select v_id, (e->>'product_id')::uuid, e->>'name', e->>'variation',
         (e->>'unit_price')::numeric, (e->>'quantity')::int, e->>'note'
  from jsonb_array_elements(v_items) e;

  return jsonb_build_object(
    'id', v_id,
    'order_number', v_num,
    'subtotal', v_sub,
    'delivery_fee', v_fee,
    'total', v_total,
    'items', v_items
  );
end;
$$;

revoke all on function public.create_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.create_order(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------
-- STORAGE (fotos) — bucket público para leitura, escrita só do admin
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "media: leitura publica" on storage.objects;
create policy "media: leitura publica" on storage.objects
  for select using (bucket_id = 'media');
drop policy if exists "media: admin envia" on storage.objects;
create policy "media: admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin altera" on storage.objects;
create policy "media: admin altera" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin remove" on storage.objects;
create policy "media: admin remove" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
