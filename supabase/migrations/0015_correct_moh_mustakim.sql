begin;

-- Nama ayah yang benar memakai K: Moh Mustakim.
-- Kedua anak (Muhammad Abdullah Mustakim + Khadijah Qurrota A'yun)
-- disatukan pada satu ayah Moh Mustakim di direktori santri.
update public.student_directory
   set father_name = 'Moh Mustakim'
 where lower(father_name) = 'moh mustaqim';

-- Bersihkan penanda salah eja; pakai kunci nama ayah yang benar.
delete from public.attendance_overrides
 where father_key = 'moh mustaqim';

insert into public.attendance_overrides (father_key, display_name, account_type, source)
values ('moh mustakim', 'Moh Mustakim', 'ots', 'admin')
on conflict (father_key) do update
   set display_name = excluded.display_name,
       account_type = excluded.account_type,
       source = excluded.source,
       updated_at = now();

commit;
