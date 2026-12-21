create schema festa;
revoke all on schema festa from public, anon, authenticated;
create table festa.grupos(id uuid primary key, nomes jsonb not null, criado timestamptz default now());
create table festa.acesso(codigo uuid default gen_random_uuid());
insert into festa.acesso default values;
alter table festa.acesso enable row level security;
alter table festa.grupos enable row level security;

create function public.confirmar(grupo uuid, pessoas jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
begin
 if pessoas is null or jsonb_typeof(pessoas)<>'array' or jsonb_array_length(pessoas) not between 1 and 50
 or exists(select from jsonb_array_elements(pessoas) p where
 jsonb_typeof(p->'nome') is distinct from 'string' or
 length(trim(p->>'nome')) not between 1 and 100 or
 jsonb_typeof(p->'bebe') is distinct from 'boolean') then
 raise exception 'Dados inválidos';
 end if;
 insert into festa.grupos(id,nomes) values(grupo,
 (select jsonb_agg(jsonb_build_object('nome',trim(p->>'nome'),'bebe',p->'bebe')) from jsonb_array_elements(pessoas) p))
 on conflict(id) do update set nomes=excluded.nomes;
 return true;
end $$;
create function public.presencas(chave text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select from festa.acesso where codigo::text=chave) then
 raise insufficient_privilege;
 end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('pessoas',nomes,'data',criado) order by criado desc),'[]') from festa.grupos);
end $$;
revoke all on function public.confirmar(uuid,jsonb),public.presencas(text) from public,authenticated;
grant execute on function public.confirmar(uuid,jsonb),public.presencas(text) to anon;
