create extension if not exists "pgcrypto";

create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  course_id uuid references courses(id),
  password_hash text,
  avatar_url text,
  must_change_password boolean default true,
  active boolean default true,
  created_at timestamptz default now()
);

alter table students add column if not exists avatar_url text;

create table if not exists app_config (
  key text primary key,
  value text
);

insert into app_config (key, value) values ('teacher_passcode','cambia-esta-clave-profesor')
on conflict (key) do nothing;

create table if not exists contents (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references courses(id),
  title text,
  body text,
  released boolean default false,
  created_at timestamptz default now()
);

create table if not exists attachments (
  id uuid primary key default gen_random_uuid(),
  content_id uuid references contents(id) on delete cascade,
  name text,
  url text,
  created_at timestamptz default now()
);

create table if not exists articles (
  id uuid primary key default gen_random_uuid(),
  title text,
  body text,
  released boolean default false,
  created_at timestamptz default now()
);

create table if not exists points_ledger (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  delta int not null,
  reason text,
  created_at timestamptz default now()
);

create table if not exists rewards (
  id uuid primary key default gen_random_uuid(),
  name text,
  type text check (type in ('skin','benefit')),
  cost int default 0,
  image_url text,
  active boolean default true,
  created_at timestamptz default now()
);

alter table rewards add column if not exists image_url text;

create table if not exists redemptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  reward_id uuid references rewards(id),
  status text default 'pendiente' check (status in ('pendiente','aprobado','rechazado')),
  created_at timestamptz default now()
);

create table if not exists tests (
  id uuid primary key default gen_random_uuid(),
  title text,
  type text default 'normal' check (type in ('normal','olimpiada')),
  course_id uuid references courses(id),
  published boolean default false,
  authorized boolean default false,
  max_winners int default 5,
  created_at timestamptz default now()
);

create table if not exists test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references tests(id) on delete cascade,
  prompt text,
  type text check (type in ('test','libre')),
  options jsonb default '[]',
  correct int,
  correct_text text,
  points numeric default 1,
  created_at timestamptz default now()
);

alter table test_questions add column if not exists correct_text text;

create table if not exists test_attempts (
  id uuid primary key default gen_random_uuid(),
  test_id uuid references tests(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  answers jsonb,
  score numeric default 0,
  submitted_at timestamptz default now()
);

create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  title text,
  course_id uuid references courses(id),
  access_code text not null,
  created_at timestamptz default now()
);

create table if not exists exam_questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete cascade,
  prompt text,
  type text check (type in ('test','libre')),
  options jsonb default '[]',
  correct int,
  correct_text text,
  points numeric default 1,
  created_at timestamptz default now()
);

alter table exam_questions add column if not exists correct_text text;

create table if not exists exam_sessions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  authorized boolean default false,
  connected_at timestamptz default now()
);

create table if not exists exam_responses (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references exams(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  answers jsonb,
  auto_score numeric default 0,
  final_score numeric,
  provisional boolean default true,
  submitted_at timestamptz default now()
);

create table if not exists grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  criterion text,
  score numeric,
  weight numeric default 1,
  created_at timestamptz default now()
);

create table if not exists discipline (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  type text check (type in ('falta','expulsion')),
  deduction numeric check (deduction between 0.1 and 0.3),
  reason text,
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  text text,
  created_at timestamptz default now()
);

create table if not exists recovery_requests (
  id uuid primary key default gen_random_uuid(),
  student_code text,
  authorized boolean default false,
  used boolean default false,
  created_at timestamptz default now()
);

alter table courses enable row level security;
alter table students enable row level security;
alter table app_config enable row level security;
alter table contents enable row level security;
alter table attachments enable row level security;
alter table articles enable row level security;
alter table points_ledger enable row level security;
alter table rewards enable row level security;
alter table redemptions enable row level security;
alter table tests enable row level security;
alter table test_questions enable row level security;
alter table test_attempts enable row level security;
alter table exams enable row level security;
alter table exam_questions enable row level security;
alter table exam_sessions enable row level security;
alter table exam_responses enable row level security;
alter table grades enable row level security;
alter table discipline enable row level security;
alter table notifications enable row level security;
alter table recovery_requests enable row level security;

create policy "anon all" on courses for all using (true) with check (true);
create policy "anon all" on students for all using (true) with check (true);
create policy "anon all" on app_config for all using (true) with check (true);
create policy "anon all" on contents for all using (true) with check (true);
create policy "anon all" on attachments for all using (true) with check (true);
create policy "anon all" on articles for all using (true) with check (true);
create policy "anon all" on points_ledger for all using (true) with check (true);
create policy "anon all" on rewards for all using (true) with check (true);
create policy "anon all" on redemptions for all using (true) with check (true);
create policy "anon all" on tests for all using (true) with check (true);
create policy "anon all" on test_questions for all using (true) with check (true);
create policy "anon all" on test_attempts for all using (true) with check (true);
create policy "anon all" on exams for all using (true) with check (true);
create policy "anon all" on exam_questions for all using (true) with check (true);
create policy "anon all" on exam_sessions for all using (true) with check (true);
create policy "anon all" on exam_responses for all using (true) with check (true);
create policy "anon all" on grades for all using (true) with check (true);
create policy "anon all" on discipline for all using (true) with check (true);
create policy "anon all" on notifications for all using (true) with check (true);
create policy "anon all" on recovery_requests for all using (true) with check (true);

-- Políticas de Storage para que se puedan subir y ver fotos
create policy "Permitir subidas anon"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'archivos');

create policy "Permitir lectura anon"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'archivos');
