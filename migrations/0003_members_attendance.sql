create table if not exists gym_members (
  id text primary key,
  user_id text not null unique references "user" ("id"),
  name text not null,
  phone text not null default '',
  active boolean not null default true,
  joined_on date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gym_attendance (
  id text primary key,
  member_id text not null references gym_members (id),
  attendance_date date not null check (extract(dow from attendance_date) <> 0),
  created_at timestamptz not null default now(),
  unique (member_id, attendance_date)
);

create index if not exists gym_members_active_idx on gym_members (active, name);
create index if not exists gym_attendance_member_date_idx on gym_attendance (member_id, attendance_date desc);
