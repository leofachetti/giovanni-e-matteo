create table festa.sessoes(id uuid primary key, vence timestamptz not null default now()+interval '60 days');
create table festa.usos(id uuid primary key, vence timestamptz not null default now()+interval '6 minutes');
alter table festa.sessoes enable row level security;
alter table festa.usos enable row level security;
drop function public.presencas(text);
create function public.painel(acao text, sessao uuid, instante bigint, uso uuid, prova text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare segredo bytea; esperado bytea;
begin
 if acao is null or acao not in ('entrar','ler','sair') or sessao is null or uso is null or instante is null
 or abs(extract(epoch from now())-instante)>150 or prova is null or prova !~ '^[0-9a-f]{64}$' then return null; end if;
 select convert_to(codigo::text,'UTF8') into strict segredo from festa.acesso;
 if acao <> 'entrar' then
  if not exists(select from festa.sessoes where id=sessao and vence>now()) then return null; end if;
  segredo:=extensions.hmac(convert_to('gm:v1:session:'||sessao,'UTF8'),segredo,'sha256');
 end if;
 esperado:=extensions.hmac(convert_to('gm:v1:'||acao||':'||sessao||':'||instante||':'||uso,'UTF8'),segredo,'sha256');
 if sha256(esperado) is distinct from sha256(decode(prova,'hex')) then return null; end if;
 delete from festa.usos where vence<now();
 delete from festa.sessoes where vence<now();
 insert into festa.usos(id) values(uso) on conflict do nothing;
 if not found then return null; end if;
 if acao='entrar' then
  insert into festa.sessoes(id) values(sessao) on conflict do nothing;
  if not found then return null; end if;
 elsif acao='sair' then
  delete from festa.sessoes where id=sessao;
  return 'true'::jsonb;
 end if;
 return (select coalesce(jsonb_agg(jsonb_build_object('pessoas',nomes,'data',criado) order by criado desc),'[]') from festa.grupos);
end $$;
revoke all on function public.painel(text,uuid,bigint,uuid,text) from public,authenticated;
grant execute on function public.painel(text,uuid,bigint,uuid,text) to anon;