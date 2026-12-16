-- =============================================================================
-- HAVENTRA Migration 0003: Supabase Storage Buckets & Object Policies
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'vendor-media',
    'vendor-media',
    true,
    10485760, -- 10 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'vendor-reels',
    'vendor-reels',
    true,
    52428800, -- 50 MB
    array['video/mp4', 'video/quicktime', 'video/webm', 'image/jpeg', 'image/webp']
  ),
  (
    'vendor-documents',
    'vendor-documents',
    false,
    10485760, -- 10 MB
    array['application/pdf', 'image/jpeg', 'image/png']
  )
on conflict (id) do nothing;

-- Public read access for approved vendor media & reels
create policy "storage_public_read_media_and_reels"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('vendor-media', 'vendor-reels'));

-- Vendor owners can upload/update/delete inside their own user folder: <auth.uid()>/<filename>
create policy "storage_vendor_manage_own_uploads"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('vendor-media', 'vendor-reels', 'vendor-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_vendor_update_own_uploads"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('vendor-media', 'vendor-reels', 'vendor-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_vendor_delete_own_uploads"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('vendor-media', 'vendor-reels', 'vendor-documents')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Private verification documents readable only by the vendor owner or approvers
create policy "storage_vendor_documents_read_owner_or_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vendor-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_staff_permission('can_approve_vendors')
    )
  );
