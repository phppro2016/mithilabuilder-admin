insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do nothing;

create policy "Public Avatar Uploads"
on storage.objects for insert
to public
with check (bucket_id = 'avatars');

create policy "Public Avatar Reads"
on storage.objects for select
to public
using (bucket_id = 'avatars');

create policy "Public Avatar Deletes"
on storage.objects for delete
to public
using (bucket_id = 'avatars');
