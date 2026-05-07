-- profiles: mirrors auth.users for display info
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  avatar_url text
);

-- auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- documents
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  title text not null default 'Untitled',
  content jsonb,
  owner_id uuid not null references auth.users(id) on delete cascade
);

-- document_shares
create table if not exists document_shares (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  permission text not null check (permission in ('read', 'edit')),
  unique(document_id, user_id)
);

-- RLS
alter table profiles enable row level security;
alter table documents enable row level security;
alter table document_shares enable row level security;

-- profiles: visible to all authenticated users (needed for share lookup)
create policy "profiles_select" on profiles for select to authenticated using (true);

-- documents: owner full access
create policy "docs_owner_all" on documents for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- documents: shared users can select
create policy "docs_shared_select" on documents for select to authenticated
  using (
    exists (
      select 1 from document_shares
      where document_id = documents.id and user_id = auth.uid()
    )
  );

-- documents: shared users with edit can update
create policy "docs_shared_update" on documents for update to authenticated
  using (
    exists (
      select 1 from document_shares
      where document_id = documents.id and user_id = auth.uid() and permission = 'edit'
    )
  );

-- document_shares: owner manages shares
create policy "shares_owner_all" on document_shares for all to authenticated
  using (
    exists (
      select 1 from documents
      where id = document_shares.document_id and owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from documents
      where id = document_shares.document_id and owner_id = auth.uid()
    )
  );

-- document_shares: shared user can see their own share
create policy "shares_self_select" on document_shares for select to authenticated
  using (user_id = auth.uid());

-- updated_at trigger
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists docs_updated_at on documents;
create trigger docs_updated_at
  before update on documents
  for each row execute procedure set_updated_at();
