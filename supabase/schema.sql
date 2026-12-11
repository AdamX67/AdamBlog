-- Run this SQL in your Supabase SQL Editor to create the live bug_reports table.

create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  app_target text not null check (app_target in ('Personal Site', 'Castale', 'Snakebyte')),
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 5 and 1000),
  severity text not null default 'Medium' check (severity in ('Low', 'Medium', 'High')),
  status text not null default 'Open' check (status in ('Open', 'Resolved')),
  reporter_name text not null default 'Anonymous' check (char_length(reporter_name) <= 60),
  page_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists bug_reports_created_at_idx
  on public.bug_reports (created_at desc);

alter table public.bug_reports enable row level security;

-- Allow reading, submitting, and toggling status of bug reports.
-- Tighten the update policy to authenticated admins before deploying broadly.
create policy "Allow public read bug_reports"
  on public.bug_reports for select
  using (true);

create policy "Allow public insert bug_reports"
  on public.bug_reports for insert
  with check (true);

create policy "Allow public update bug_reports status"
  on public.bug_reports for update
  using (true)
  with check (true);

-- Enable Realtime broadcasts for live updates
alter publication supabase_realtime add table public.bug_reports;
