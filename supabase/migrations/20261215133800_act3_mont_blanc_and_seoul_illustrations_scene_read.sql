create policy "mont_blanc_act3_flight702_illustration_read" on storage.objects
for select to authenticated
using (
  bucket_id = 'novel-assets'
  and name = 'illustrations/act3/mont-blanc/v1/flight-702-mont-blanc-discontinuity-v1.png'
  and (select auth.uid()) is not null
  and public.ros_ko_can_read_scene('3e69a1e6-1134-4298-9b3f-841ed68d5183'::uuid)
);

create policy "seoul_act3_lotte_tower_illustration_read" on storage.objects
for select to authenticated
using (
  bucket_id = 'novel-assets'
  and name = 'illustrations/act3/seoul-tower/v1/lotte-world-tower-vertical-rotation-v1.png'
  and (select auth.uid()) is not null
  and public.ros_ko_can_read_scene('e357500c-f7e8-4b89-ab3a-b927e63feab1'::uuid)
);
