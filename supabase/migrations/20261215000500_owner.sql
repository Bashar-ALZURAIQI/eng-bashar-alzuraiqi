-- Bind the verified UUID separately. Never infer ownership from signup order.
create table portfolio_private.site_owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete restrict
);
alter table portfolio_private.site_owner enable row level security;
revoke all on portfolio_private.site_owner from public, anon, authenticated;
create policy no_client_access on portfolio_private.site_owner as restrictive
  for all to anon, authenticated using (false) with check (false);

-- A revoked session must lose access even before its JWT expires.
create function portfolio_private.owner_session() returns text
language sql stable security definer set search_path = ''
as $$
  select case
    when a.authentication_method = 'recovery' then 'recovery'
    when s.aal = 'aal2' and auth.jwt()->>'aal' = 'aal2' and exists (
      select 1 from auth.mfa_factors f
      where f.id = s.factor_id and f.user_id = u.id and f.status = 'verified'
        and f.factor_type = 'totp'
    ) then 'owner'
    else 'password'
  end
  from portfolio_private.site_owner o
  join auth.users u on u.id = o.user_id
  join auth.sessions s on s.user_id = u.id
  join auth.mfa_amr_claims a on a.session_id = s.id
  where u.id = auth.uid() and u.email_confirmed_at is not null
    and u.deleted_at is null and not u.is_anonymous
    and (u.banned_until is null or u.banned_until <= now())
    and s.id = (auth.jwt()->>'session_id')::uuid
    and (s.not_after is null or s.not_after > now())
    and a.authentication_method in ('password', 'recovery')
  order by a.authentication_method = 'recovery' desc limit 1
$$;
revoke all on function portfolio_private.owner_session() from public, anon, authenticated;
grant execute on function portfolio_private.owner_session() to authenticated;

-- Parsed at creation so the invoker needs no USAGE on the private schema.
create function public.owner_session() returns text
language sql stable security invoker set search_path = ''
return portfolio_private.owner_session();
revoke all on function public.owner_session() from public, anon, authenticated;
grant execute on function public.owner_session() to authenticated;
