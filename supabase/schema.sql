-- PawPal database schema (Supabase / PostgreSQL)
-- Tables follow the app's data model in src/model/entities/types.ts.

-- ========== TABLES ==========

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '',
  email       text not null default '',
  phone       text not null default '',
  city        text not null default '',
  preferences jsonb not null default '{"weightUnit":"kg","reminderLeadMinutes":30,"dailySummary":true,"showPhoneOnReports":true,"shareApproxLocation":true}'::jsonb,
  created_at  timestamptz not null default now()
);

create table if not exists public.pets (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 30),
  species           text not null check (species in ('dog','cat','rabbit','bird','hamster')),
  breed             text not null default '',
  sex               text not null check (sex in ('male','female')),
  birth_date        date not null,
  weight_kg         numeric(6,2) not null check (weight_kg > 0),
  colour            text not null default '',
  fur_hex           text not null default '#C9A27E',
  microchip         text,
  neutered          boolean not null default false,
  allergies         text[] not null default '{}',
  health_notes      text not null default '',
  care_instructions text not null default '',
  photo_url         text,
  created_at        timestamptz not null default now()
);

create table if not exists public.weight_entries (
  id     uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets (id) on delete cascade,
  date   date not null,
  kg     numeric(6,2) not null check (kg > 0)
);

create table if not exists public.vaccinations (
  id         uuid primary key default gen_random_uuid(),
  pet_id     uuid not null references public.pets (id) on delete cascade,
  name       text not null,
  date_given date not null,
  next_due   date,
  clinic     text not null default '',
  notes      text not null default '',
  check (next_due is null or next_due > date_given)
);

create table if not exists public.vet_visits (
  id         uuid primary key default gen_random_uuid(),
  pet_id     uuid not null references public.pets (id) on delete cascade,
  date_time  timestamptz not null,
  clinic     text not null,
  reason     text not null,
  notes      text not null default '',
  prescribed text,
  follow_up  date
);

create table if not exists public.medications (
  id           uuid primary key default gen_random_uuid(),
  pet_id       uuid not null references public.pets (id) on delete cascade,
  name         text not null,
  dosage       text not null,
  frequency    text not null check (frequency in ('once-daily','twice-daily','weekly','monthly')),
  start_date   date not null,
  end_date     date,
  next_dose    timestamptz,
  instructions text not null default ''
);

create table if not exists public.reminders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  pet_id       uuid not null references public.pets (id) on delete cascade,
  title        text not null,
  category     text not null check (category in ('feeding','medication','vaccination','vet','grooming','flea-tick','dental','exercise','general')),
  due          timestamptz not null,
  recurrence   text not null default 'none' check (recurrence in ('none','daily','weekly','monthly')),
  notes        text not null default '',
  completed    boolean not null default false,
  completed_at timestamptz
);

create table if not exists public.appointments (
  id          uuid primary key default gen_random_uuid(),
  pet_id      uuid not null references public.pets (id) on delete cascade,
  type        text not null check (type in ('check-up','vaccination','grooming','dental','follow-up','other')),
  date_time   timestamptz not null,
  clinic_name text not null,
  service_id  text,
  notes       text not null default '',
  status      text not null default 'scheduled' check (status in ('scheduled','completed','cancelled'))
);

create table if not exists public.lost_found_reports (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid not null references public.profiles (id) on delete cascade,
  type           text not null check (type in ('lost','found')),
  pet_name       text,
  species        text not null check (species in ('dog','cat','rabbit','bird','hamster')),
  breed          text,
  colour         text not null,
  fur_hex        text not null default '#C9A27E',
  last_seen_area text not null,
  lat            double precision,
  lng            double precision,
  seen_date      date not null,
  description    text not null check (char_length(description) between 10 and 300),
  contact_name   text not null,
  contact_phone  text not null,
  photo_url      text,
  reported_at    timestamptz not null default now(),
  resolved       boolean not null default false
);

create index if not exists pets_user_idx       on public.pets (user_id);
create index if not exists weights_pet_idx     on public.weight_entries (pet_id);
create index if not exists vacc_pet_idx        on public.vaccinations (pet_id);
create index if not exists visits_pet_idx      on public.vet_visits (pet_id);
create index if not exists meds_pet_idx        on public.medications (pet_id);
create index if not exists reminders_user_idx  on public.reminders (user_id, due);
create index if not exists appts_pet_idx       on public.appointments (pet_id);
create index if not exists reports_time_idx    on public.lost_found_reports (reported_at desc);

-- ========== NEW USER -> PROFILE ==========

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== ROW LEVEL SECURITY ==========

alter table public.profiles           enable row level security;
alter table public.pets               enable row level security;
alter table public.weight_entries     enable row level security;
alter table public.vaccinations       enable row level security;
alter table public.vet_visits         enable row level security;
alter table public.medications        enable row level security;
alter table public.reminders          enable row level security;
alter table public.appointments       enable row level security;
alter table public.lost_found_reports enable row level security;

-- true when the pet belongs to the signed-in user
create or replace function public.owns_pet(p_pet uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.pets where id = p_pet and user_id = auth.uid());
$$;

-- profiles: only your own row
create policy "profiles: read own"   on public.profiles for select to authenticated using (id = auth.uid());
create policy "profiles: update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- pets: only your own pets
create policy "pets: read own"   on public.pets for select to authenticated using (user_id = auth.uid());
create policy "pets: insert own" on public.pets for insert to authenticated with check (user_id = auth.uid());
create policy "pets: update own" on public.pets for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "pets: delete own" on public.pets for delete to authenticated using (user_id = auth.uid());

-- records that belong to a pet: only if you own the pet
create policy "weights: own pets" on public.weight_entries for all to authenticated using (public.owns_pet(pet_id)) with check (public.owns_pet(pet_id));
create policy "vaccinations: own pets" on public.vaccinations for all to authenticated using (public.owns_pet(pet_id)) with check (public.owns_pet(pet_id));
create policy "visits: own pets" on public.vet_visits for all to authenticated using (public.owns_pet(pet_id)) with check (public.owns_pet(pet_id));
create policy "medications: own pets" on public.medications for all to authenticated using (public.owns_pet(pet_id)) with check (public.owns_pet(pet_id));
create policy "appointments: own pets" on public.appointments for all to authenticated using (public.owns_pet(pet_id)) with check (public.owns_pet(pet_id));

-- reminders: your own, and only for your own pets
create policy "reminders: own" on public.reminders for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.owns_pet(pet_id));

-- lost & found: everyone signed in can read; only the author can change
create policy "reports: read all"     on public.lost_found_reports for select to authenticated using (true);
create policy "reports: insert own"   on public.lost_found_reports for insert to authenticated with check (author_id = auth.uid());
create policy "reports: update own"   on public.lost_found_reports for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
create policy "reports: delete own"   on public.lost_found_reports for delete to authenticated using (author_id = auth.uid());

-- ========== PHOTO STORAGE ==========

insert into storage.buckets (id, name, public)
values ('pet-photos', 'pet-photos', true), ('report-photos', 'report-photos', true)
on conflict (id) do nothing;

-- files go in a folder named with the user's id: <bucket>/<user-id>/<file>
create policy "photos: upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id in ('pet-photos','report-photos') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: update own folder" on storage.objects for update to authenticated
  using (bucket_id in ('pet-photos','report-photos') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos: delete own folder" on storage.objects for delete to authenticated
  using (bucket_id in ('pet-photos','report-photos') and (storage.foldername(name))[1] = auth.uid()::text);
