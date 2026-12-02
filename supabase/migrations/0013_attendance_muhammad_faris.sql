insert into public.attendance_overrides (father_key, display_name, account_type, source)
values ('muhammad faris azhar', 'Muhammad Faris Azhar', 'ots', 'admin')
on conflict (father_key) do nothing;
