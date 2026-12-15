-- Public delivery bypasses SELECT policies. Never put restricted media here.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
('portfolio-images','portfolio-images',true,5242880,array['image/jpeg','image/png','image/webp','image/avif']),
('portfolio-downloads','portfolio-downloads',true,10485760,array['application/pdf']),
('portfolio-private','portfolio-private',false,10485760,array['application/pdf','image/jpeg','image/png']);

-- No client listing or mutations, even if another permissive policy is added.
create policy portfolio_locked on storage.objects as restrictive for all to anon, authenticated
using (bucket_id not in ('portfolio-images','portfolio-downloads','portfolio-private'))
with check (bucket_id not in ('portfolio-images','portfolio-downloads','portfolio-private'));
