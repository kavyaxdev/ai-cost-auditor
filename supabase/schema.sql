-- Supabase table schema for storing user submissions
-- Run this in Supabase SQL editor or via psql

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  created_at timestamptz default now()
);

create table if not exists reports (
  id uuid primary key,
  email text,
  payload jsonb not null,
  created_at timestamptz default now()
);

-- Leads table used to store notify-signup and audit capture leads
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company text,
  role text,
  team_size int,
  potential_monthly_savings numeric,
  payload jsonb,
  ip text,
  created_at timestamptz default now()
);

-- Referral codes for viral loop
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  report_id uuid references reports(id) on delete cascade,
  created_at timestamptz default now()
);
