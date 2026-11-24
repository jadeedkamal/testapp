-- CRM schema: companies, contacts, deals, activities
-- Single-tenant model: any signed-in (Google) user can read/write all records.

create extension if not exists "pgcrypto";

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  website text,
  industry text,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  title text,
  company_id uuid references companies(id) on delete set null,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists deals (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  value numeric(14, 2) not null default 0,
  stage text not null default 'new' check (stage in ('new', 'contacted', 'proposal', 'won', 'lost')),
  company_id uuid references companies(id) on delete set null,
  contact_id uuid references contacts(id) on delete set null,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists activities (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  contact_id uuid references contacts(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  deal_id uuid references deals(id) on delete cascade,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists contacts_company_id_idx on contacts(company_id);
create index if not exists deals_company_id_idx on deals(company_id);
create index if not exists deals_contact_id_idx on deals(contact_id);
create index if not exists activities_contact_id_idx on activities(contact_id);
create index if not exists activities_company_id_idx on activities(company_id);
create index if not exists activities_deal_id_idx on activities(deal_id);

-- updated_at trigger
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_companies_updated_at on companies;
create trigger set_companies_updated_at before update on companies
  for each row execute function set_updated_at();

drop trigger if exists set_contacts_updated_at on contacts;
create trigger set_contacts_updated_at before update on contacts
  for each row execute function set_updated_at();

drop trigger if exists set_deals_updated_at on deals;
create trigger set_deals_updated_at before update on deals
  for each row execute function set_updated_at();

-- Row Level Security: any authenticated user can read/write everything.
alter table companies enable row level security;
alter table contacts enable row level security;
alter table deals enable row level security;
alter table activities enable row level security;

create policy "Authenticated users can read companies" on companies
  for select to authenticated using (true);
create policy "Authenticated users can write companies" on companies
  for insert to authenticated with check (true);
create policy "Authenticated users can update companies" on companies
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete companies" on companies
  for delete to authenticated using (true);

create policy "Authenticated users can read contacts" on contacts
  for select to authenticated using (true);
create policy "Authenticated users can write contacts" on contacts
  for insert to authenticated with check (true);
create policy "Authenticated users can update contacts" on contacts
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete contacts" on contacts
  for delete to authenticated using (true);

create policy "Authenticated users can read deals" on deals
  for select to authenticated using (true);
create policy "Authenticated users can write deals" on deals
  for insert to authenticated with check (true);
create policy "Authenticated users can update deals" on deals
  for update to authenticated using (true) with check (true);
create policy "Authenticated users can delete deals" on deals
  for delete to authenticated using (true);

create policy "Authenticated users can read activities" on activities
  for select to authenticated using (true);
create policy "Authenticated users can write activities" on activities
  for insert to authenticated with check (true);
create policy "Authenticated users can delete activities" on activities
  for delete to authenticated using (true);
