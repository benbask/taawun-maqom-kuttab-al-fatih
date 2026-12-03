insert into public.attendance_overrides (father_key, display_name, account_type, source)
values ('moh mustaqim', 'Moh Mustaqim', 'ots', 'admin')
on conflict (father_key) do nothing;
