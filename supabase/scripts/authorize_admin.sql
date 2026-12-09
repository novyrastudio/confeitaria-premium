-- Execute depois de criar o usuário autorizado em Supabase > Authentication > Users.
-- Substitua o texto abaixo pelo e-mail do usuário criado. Este arquivo nunca pede senha.
do $$
declare
  admin_email text := lower(trim('EMAIL_DO_ADMIN_AQUI'));
begin
  if not exists (select 1 from auth.users where lower(email) = admin_email) then
    raise exception 'Usuário não encontrado em Authentication > Users para o e-mail informado.';
  end if;

  insert into public.admins (user_id)
  select id from auth.users where lower(email) = admin_email
  on conflict (user_id) do nothing;
end
$$;
