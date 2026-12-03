alter table admin_profiles
  drop constraint if exists admin_profiles_role_check;

update admin_profiles
set role = 'owner';

alter table admin_profiles
  alter column role set default 'owner';

alter table admin_profiles
  add constraint admin_profiles_role_check check (role = 'owner');

create table if not exists gym_admin_authority (
  id smallint primary key check (id = 1),
  super_admin_user_id text not null references "user" ("id") on delete restrict,
  updated_at timestamptz not null default now()
);

insert into gym_admin_authority (id, super_admin_user_id)
select 1, user_id
from admin_profiles
order by created_at, user_id
limit 1
on conflict (id) do nothing;
