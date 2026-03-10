-- ============================================
-- MemoSnap — AI Flashcards
-- Supabase schema
-- Run this in: Supabase Dashboard > SQL Editor
-- ============================================

-- 1. Decks
create table public.decks (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz default now()
);

-- 2. Cards
create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  deck_id     uuid references public.decks(id) on delete cascade not null,
  front       text not null,
  back        text not null,
  known       boolean default false,
  created_at  timestamptz default now()
);

-- 3. Row Level Security (open policies for MVP — no auth required)
alter table public.decks enable row level security;
alter table public.cards enable row level security;

create policy "allow_all_decks" on public.decks
  for all using (true) with check (true);

create policy "allow_all_cards" on public.cards
  for all using (true) with check (true);

-- 4. Indexes for performance
create index on public.cards (deck_id);
create index on public.cards (created_at);
