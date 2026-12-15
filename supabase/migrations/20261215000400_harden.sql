-- Hosted projects with auto-RLS have this event trigger. Local stacks may not.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

create policy deny_client_documents on portfolio_private.documents
  as restrictive for all to anon, authenticated using (false) with check (false);
