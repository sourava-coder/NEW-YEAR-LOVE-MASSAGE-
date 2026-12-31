-- =============================================================================
-- THE GOLDEN JOURNEY — Supabase Schema & Security Policies
-- Run this SQL in your Supabase Dashboard -> SQL Editor.
-- =============================================================================

create extension if not exists pgcrypto;

create table if not exists public.love_replies (
  id uuid primary key default gen_random_uuid(),
  -- Cryptographically unpredictable, URL-safe response token (144+ bits entropy)
  response_id text not null unique check (response_id ~ '^[A-Za-z0-9_-]{20,64}$'),
  sender_name text not null default 'Priti' check (char_length(trim(sender_name)) between 1 and 60),
  recipient_name text not null default 'Sourav' check (char_length(trim(recipient_name)) between 1 and 60),
  message text not null check (char_length(trim(message)) between 1 and 2000),
  client_ip_hash text,
  created_at timestamptz not null default now()
);

-- Index for fast lookup by unpredictable share token
create unique index if not exists love_replies_response_id_idx
  on public.love_replies (response_id);

-- Index for lightweight rate-limit checks by hashed IP
create index if not exists love_replies_ip_created_idx
  on public.love_replies (client_ip_hash, created_at desc);

-- =============================================================================
-- STRICT ROW LEVEL SECURITY (RLS)
-- All reads and writes happen strictly through our server-side Vercel API
-- using SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS safely on the server).
-- Direct browser/anon access to the table is completely blocked!
-- =============================================================================

alter table public.love_replies enable row level security;

-- Remove any accidental permissive policies
drop policy if exists "deny_all_anon_select" on public.love_replies;
drop policy if exists "deny_all_anon_insert" on public.love_replies;
drop policy if exists "deny_all_anon_update" on public.love_replies;
drop policy if exists "deny_all_anon_delete" on public.love_replies;

-- Explicitly revoke direct privileges from public/anon/authenticated roles
revoke all on table public.love_replies from anon, authenticated;

-- No SELECT/INSERT/UPDATE/DELETE policies are granted to anon or authenticated.
-- Therefore, even with a public anon key, nobody can list or read saved messages.
-- Only the server-side API route (/api/messages & /api/messages/[responseId])
-- with the secret SUPABASE_SERVICE_ROLE_KEY can insert a validated reply or
-- fetch a single reply by its exact unpredictable response_id.

comment on table public.love_replies is
  'Private replies written by Priti in Stage 08 and revealed to Sourav in Stage 09 (/reply/:responseId).';
