-- O UUID privado da confirmação é o mesmo usado na edição.
create or replace function public.remover_presenca(grupo uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if grupo is null then raise exception 'Grupo inválido'; end if;
 delete from festa.grupos where id=grupo;
 -- Permite repetir após perda da resposta sem revelar se o grupo existia.
 return true;
end $$;
revoke all on function public.remover_presenca(uuid) from public, authenticated;
grant execute on function public.remover_presenca(uuid) to anon;
