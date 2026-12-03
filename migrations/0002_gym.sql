-- IMPACT UNISEX GYM — public content, enquiries, and owner access.
-- Seed data is limited to verified business details and the approved homepage copy.
-- Programs and prices are drafts or absent until an owner publishes them.

create table if not exists admin_profiles (
  user_id text primary key,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create table if not exists site_settings (
  id integer primary key default 1 check (id = 1),
  gym_name text not null,
  tagline text not null,
  phone text not null,
  phone_display text not null,
  whatsapp text not null,
  email text not null default '',
  address_line text not null,
  locality text not null,
  city text not null,
  region text not null,
  postal_code text not null,
  country text not null,
  maps_url text not null,
  latitude double precision not null,
  longitude double precision not null,
  hours_weekday text not null,
  hours_sunday text not null,
  rating_label text not null,
  review_label text not null,
  hero_kicker text not null,
  hero_line1 text not null,
  hero_line2 text not null,
  hero_line3 text not null,
  hero_sub text not null,
  hero_image text not null,
  about_kicker text not null,
  about_title text not null,
  about_accent text not null,
  about_body text not null,
  about_image text not null,
  journey_kicker text not null,
  journey_title text not null,
  journey_accent text not null,
  journey_image text not null,
  seo_title text not null,
  seo_description text not null,
  updated_at timestamptz not null default now()
);

create table if not exists highlights (
  id text primary key,
  placement text not null check (placement in ('hero', 'why')),
  icon text not null,
  title text not null,
  subtitle text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists page_blocks (
  id text primary key,
  page_slug text not null,
  title text not null,
  body text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists programs (
  id text primary key,
  slug text not null unique,
  name text not null,
  summary text not null default '',
  description text not null default '',
  audience text not null default '',
  benefits text not null default '',
  duration text not null default '',
  price text not null default '',
  image text not null default '',
  published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists membership_plans (
  id text primary key,
  name text not null,
  duration_label text not null default '',
  price text not null default '',
  discount text not null default '',
  description text not null default '',
  benefits text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists gallery_images (
  id text primary key,
  src text not null,
  alt text not null,
  category text not null default 'Interior',
  sort_order integer not null default 0,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists testimonials (
  id text primary key,
  name text not null,
  quote text not null,
  rating integer,
  approved boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists social_links (
  id text primary key,
  platform text not null,
  url text not null,
  sort_order integer not null default 0,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists enquiries (
  id text primary key,
  code text not null unique,
  category text not null check (category in ('membership', 'contact')),
  name text not null,
  phone text not null,
  email text not null default '',
  subject text not null default '',
  plan_interest text not null default '',
  fitness_goal text not null default '',
  contact_method text not null default 'phone',
  message text not null default '',
  status text not null default 'NEW' check (status in ('NEW', 'CONTACTED', 'FOLLOW_UP', 'CONVERTED', 'CLOSED')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists enquiries_created_idx on enquiries (created_at desc);
create index if not exists enquiries_status_idx on enquiries (status);
create index if not exists enquiries_category_idx on enquiries (category);
create index if not exists programs_published_idx on programs (published, sort_order);
create index if not exists gallery_sort_idx on gallery_images (sort_order);

insert into site_settings (
  id, gym_name, tagline, phone, phone_display, whatsapp, email,
  address_line, locality, city, region, postal_code, country,
  maps_url, latitude, longitude,
  hours_weekday, hours_sunday, rating_label, review_label,
  hero_kicker, hero_line1, hero_line2, hero_line3, hero_sub, hero_image,
  about_kicker, about_title, about_accent, about_body, about_image,
  journey_kicker, journey_title, journey_accent, journey_image,
  seo_title, seo_description
) values (
  1,
  'IMPACT UNISEX GYM',
  'Your Fitness. Our Priority. A Healthier, Stronger You.',
  '+917620615251',
  '+91 76206 15251',
  '917620615251',
  '',
  'Rukmini Complex, Nawargaon Road',
  'Sindewahi, Chandrapur',
  'Sindewahi',
  'Maharashtra',
  '441222',
  'India',
  'https://maps.app.goo.gl/odpE69EoGypKoSUc6',
  20.2923275,
  79.6516546,
  'Mon – Sat: 5:00 AM – 9:00 PM',
  'Sunday: Not verified',
  '5.0/5 Rating',
  '(6 Reviews)',
  'IMPACT UNISEX GYM',
  'BUILD STRENGTH.',
  'BUILD CONFIDENCE.',
  'MAKE AN IMPACT.',
  'Your Fitness. Our Priority. A Healthier, Stronger You.',
  '/images/athletes.jpg',
  'ABOUT US',
  'IMPACT UNISEX',
  'GYM',
  'A premium fitness destination in Sindewahi, dedicated to helping you achieve your fitness goals. Whether you are a beginner or a fitness enthusiast, our gym is designed to support your journey towards a healthier, stronger and more confident you.',
  '/images/interior.jpg',
  'YOUR FITNESS JOURNEY',
  'STARTS',
  'HERE.',
  '/images/barbell.jpg',
  'IMPACT UNISEX GYM | Gym in Sindewahi, Chandrapur',
  'IMPACT UNISEX GYM is a unisex fitness gym at Rukmini Complex, Nawargaon Road, Sindewahi, Chandrapur. Open Monday to Saturday, 5:00 AM to 9:00 PM. Call +91 76206 15251.'
) on conflict (id) do nothing;

insert into highlights (id, placement, icon, title, subtitle, sort_order, published) values
  ('h-fitness', 'hero', 'dumbbell', 'Fitness', 'for Everyone', 1, true),
  ('h-safe', 'hero', 'shield', 'Safe & Supportive', 'Environment', 2, true),
  ('h-strong', 'hero', 'star', 'Stronger Body', 'Happier You', 3, true),
  ('w-modern', 'why', 'dumbbell', 'Modern', 'Fitness Environment', 1, true),
  ('w-strength', 'why', 'heart', 'Strength &', 'Conditioning', 2, true),
  ('w-support', 'why', 'users', 'Supportive', 'Workout Experience', 3, true),
  ('w-unisex', 'why', 'venus', 'Fitness for', 'Men & Women', 4, true)
on conflict (id) do nothing;

insert into page_blocks (id, page_slug, title, body, sort_order, published) values
  (
    'about-place',
    'about',
    'In Sindewahi',
    'IMPACT UNISEX GYM is at Rukmini Complex, Nawargaon Road, Sindewahi, Chandrapur, Maharashtra 441222. The floor is for men and women.',
    1,
    true
  ),
  (
    'about-hours',
    'about',
    'When we are open',
    'Listed hours are Monday to Saturday, 5:00 AM to 9:00 PM. Sunday hours are not verified — call or message before you visit on a Sunday.',
    2,
    true
  ),
  (
    'about-focus',
    'about',
    'How training is presented',
    'The public site only states what has been confirmed. Program names, prices and membership benefits stay off the site until the owner publishes them from the dashboard.',
    3,
    true
  )
on conflict (id) do nothing;

-- Proposed categories only. Unpublished until the owner confirms they are offered.
insert into programs (id, slug, name, summary, description, audience, benefits, duration, price, image, published, sort_order) values
  ('prog-strength', 'strength-training', 'Strength Training', 'Proposed category. Not published.', 'Draft only. Publish after you confirm this is offered at the gym.', '', '', '', '', '/images/barbell.jpg', false, 1),
  ('prog-weight', 'weight-loss', 'Weight Loss', 'Proposed category. Not published.', 'Draft only. Publish after you confirm this is offered at the gym.', '', '', '', '', '/images/training-woman.jpg', false, 2),
  ('prog-muscle', 'muscle-building', 'Muscle Building', 'Proposed category. Not published.', 'Draft only. Publish after you confirm this is offered at the gym.', '', '', '', '', '/images/training-man.jpg', false, 3),
  ('prog-general', 'general-fitness', 'General Fitness', 'Proposed category. Not published.', 'Draft only. Publish after you confirm this is offered at the gym.', '', '', '', '', '/images/floor.jpg', false, 4),
  ('prog-pt', 'personal-training', 'Personal Training', 'Proposed category. Not published.', 'Draft only. Do not publish trainer claims, qualifications or prices until they are confirmed.', '', '', '', '', '/images/equipment.jpg', false, 5)
on conflict (id) do nothing;

insert into gallery_images (id, src, alt, category, sort_order, published) values
  ('gal-interior', '/images/interior.jpg', 'Dumbbell racks on a training floor', 'Interior', 1, true),
  ('gal-floor', '/images/floor.jpg', 'Open strength-training floor', 'Interior', 2, true),
  ('gal-equipment', '/images/equipment.jpg', 'Rows of dumbbells', 'Equipment', 3, true),
  ('gal-barbell', '/images/barbell.jpg', 'Barbell loaded for strength work', 'Equipment', 4, true),
  ('gal-man', '/images/training-man.jpg', 'Athlete training with free weights', 'Training', 5, true),
  ('gal-woman', '/images/training-woman.jpg', 'Athlete in a strength session', 'Training', 6, true),
  ('gal-plates', '/images/plates.jpg', 'Weight plates on a bar', 'Equipment', 7, true)
on conflict (id) do nothing;
