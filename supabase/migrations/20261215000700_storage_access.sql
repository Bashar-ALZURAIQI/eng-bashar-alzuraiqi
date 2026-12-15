-- Anonymous access stays locked. Public object delivery uses the bucket flag.
alter policy portfolio_locked on storage.objects to anon;

-- Even if new permissive policies are added, never allow other signed-in users.
create policy portfolio_boundary on storage.objects as restrictive for all to authenticated
using (
  bucket_id not in ('portfolio-images','portfolio-downloads','portfolio-private')
  or (select public.owner_session()) = 'owner'
)
with check (
  bucket_id not in ('portfolio-images','portfolio-downloads','portfolio-private')
  or ((select public.owner_session()) = 'owner'
    and name ~ '^([a-z0-9_-]+/)+[a-z0-9_-]+[.][a-z0-9]+$'
    and case bucket_id
      when 'portfolio-images' then name ~ '[.](jpeg|jpg|png|webp|avif)$'
      when 'portfolio-downloads' then name ~ '[.]pdf$'
      when 'portfolio-private' then name ~ '[.](pdf|jpeg|jpg|png)$'
      else false end)
);

create policy owner_files on storage.objects for all to authenticated
using (bucket_id in ('portfolio-images','portfolio-downloads','portfolio-private')
  and (select public.owner_session()) = 'owner')
with check (bucket_id in ('portfolio-images','portfolio-downloads','portfolio-private')
  and (select public.owner_session()) = 'owner');
