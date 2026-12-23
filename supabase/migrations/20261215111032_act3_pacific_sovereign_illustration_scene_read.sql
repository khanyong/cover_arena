create policy "pacific_act3_uplift_illustration_read" on storage.objects
for select to authenticated
using (
  bucket_id = 'novel-assets'
  and name = 'illustrations/act3/challenger-deep/v1/pacific-sovereign-upward-ocean-v1.png'
  and (select auth.uid()) is not null
  and public.ros_ko_can_read_scene('eaba4572-c924-4fd7-8a79-e2aeb35c7fdc'::uuid)
);
