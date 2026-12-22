create or replace function public.confirmar(grupo uuid, pessoas jsonb) returns boolean
language plpgsql security definer set search_path='' as $$
declare
 p jsonb;
 registros jsonb := '[]';
 idade int;
 nome text;
begin
 if pessoas is null or jsonb_typeof(pessoas)<>'array' or jsonb_array_length(pessoas) not between 1 and 50 then
  raise exception 'Grupo inválido';
 end if;
 for p in select value from jsonb_array_elements(pessoas) loop
  nome:=trim(p->>'nome');
  if jsonb_typeof(p->'nome') is distinct from 'string' or length(nome) not between 1 and 100 or nome !~ '[^[:space:]]' then
   raise exception 'Nome inválido';
  end if;
  if p->>'tipo'='crianca' then
   if jsonb_typeof(p->'idade') is distinct from 'number' or (p->>'idade') !~ '^([0-9]|1[0-7])$' then
    raise exception 'Idade inválida';
   end if;
   idade:=(p->>'idade')::int;
   registros:=registros||jsonb_build_object('nome',nome,'tipo','crianca','idade',idade,'bebe',idade<4);
  elsif p->>'tipo'='adulto' then
   registros:=registros||jsonb_build_object('nome',nome,'tipo','adulto','bebe',false);
  elsif not (p ? 'tipo') and jsonb_typeof(p->'bebe')='boolean' then
   -- Formulário antigo aberto antes da publicação
   registros:=registros||jsonb_build_object('nome',nome,'bebe',p->'bebe');
  else
   raise exception 'Tipo inválido';
  end if;
 end loop;
 insert into festa.grupos(id,nomes) values(grupo,registros)
 on conflict(id) do update set nomes=excluded.nomes;
 return true;
end $$;