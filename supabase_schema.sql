-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Listings table
create table public.listings (
  id uuid not null default uuid_generate_v4() primary key,
  title text not null,
  price numeric,
  image text,
  description text,
  status text default 'active',
  created_at timestamp with time zone default now(),
  clicks integer default 0,
  on_sale boolean default false,
  previous_price numeric,
  discount_percent numeric
);

-- Profile table (Singleton)
create table public.profile (
  id uuid not null default uuid_generate_v4() primary key,
  store_name text,
  description text,
  contact text,
  phone text,
  address text,
  photo_url text,
  facebook_url text,
  instagram_url text,
  whatsapp_url text,
  catalog_message text,
  explore_title text
);

-- Conversations table
create table public.conversations (
  id uuid not null default uuid_generate_v4() primary key,
  listing_id uuid references public.listings(id),
  listing_title text,
  customer_name text,
  status text default 'open',
  last_message text,
  last_sender text,
  last_timestamp timestamp with time zone default now(),
  created_at timestamp with time zone default now()
);

-- Messages table
create table public.messages (
  id uuid not null default uuid_generate_v4() primary key,
  conversation_id uuid references public.conversations(id) on delete cascade,
  text text not null,
  sender text not null, -- 'client' or 'store'
  created_at timestamp with time zone default now()
);

-- Enable Row Level Security (RLS)
alter table public.listings enable row level security;
alter table public.profile enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- Policies (Adjust as needed for production)
-- For now, allowing public read for listings and profile
create policy "Public listings are viewable by everyone" on public.listings for select using (true);
create policy "Authenticated users can insert listings" on public.listings for insert with check (auth.role() = 'authenticated');
create policy "Authenticated users can update listings" on public.listings for update using (auth.role() = 'authenticated');
create policy "Authenticated users can delete listings" on public.listings for delete using (auth.role() = 'authenticated');

create policy "Public profile is viewable by everyone" on public.profile for select using (true);
create policy "Authenticated users can update profile" on public.profile for update using (auth.role() = 'authenticated');
create policy "Authenticated users can insert profile" on public.profile for insert with check (auth.role() = 'authenticated');

-- Conversations policies
-- Public (customers) can create conversations (maybe limit this?)
create policy "Public can create conversations" on public.conversations for insert with check (true);
create policy "Public can view own conversations" on public.conversations for select using (true); -- Ideally filter by session/cookie ID if possible, but for now open or strictly authenticated for admin
-- Admin can view all
create policy "Authenticated users can view all conversations" on public.conversations for select using (auth.role() = 'authenticated');
create policy "Authenticated users can update conversations" on public.conversations for update using (auth.role() = 'authenticated');

-- Messages policies
create policy "Public can insert messages" on public.messages for insert with check (true);
create policy "Public can view messages" on public.messages for select using (true);
