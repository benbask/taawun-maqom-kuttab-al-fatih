-- Penanda kehadiran admin yang berlaku meskipun ayah belum punya akun WA.
create table if not exists public.attendance_overrides (
  id uuid primary key default gen_random_uuid(),
  father_key text not null unique,
  display_name text,
  account_type text, -- 'ots', 'alumni_join', 'outsider', 'alumni', atau null
  source text not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.attendance_overrides enable row level security;

create index if not exists attendance_overrides_father_idx
  on public.attendance_overrides (father_key);

insert into public.attendance_overrides (father_key, display_name, account_type, source)
values
  ('adi pangestu', 'Adi Pangestu', 'ots', 'admin'),
  ('bima firmandana', 'Bima Firmandana', 'ots', 'admin'),
  ('muhammad hatta', 'Muhammad Hatta', 'ots', 'admin'),
  ('nur ilmi', 'Nur Ilmi', 'ots', 'admin'),
  ('walius sholihin', 'Walius Sholihin', 'ots', 'admin'),
  ('zaidar mawan', 'Zaidar Mawan', 'ots', 'admin'),
  ('arep gunawan', 'Arep Gunawan', 'ots', 'admin')
on conflict (father_key) do nothing;
