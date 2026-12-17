create table public.twg_wedding_labor_settings (wedding_slug text primary key references public.twg_client_directory(slug), filming_minutes integer not null default 480 check(filming_minutes between 0 and 10080), updated_at timestamptz not null default now());
create table public.twg_wedding_expenses (id uuid primary key default gen_random_uuid(), wedding_slug text not null references public.twg_client_directory(slug), category text not null check(category in ('Second shooter','Travel','Parking / tolls','Music / licensing','Equipment rental','Other')), description text not null default '' check(length(description)<=240), amount_cents integer not null check(amount_cents between 1 and 100000000), expense_date date not null, created_at timestamptz not null default now());
create index on public.twg_wedding_expenses(wedding_slug);
alter table public.twg_wedding_labor_settings enable row level security;
alter table public.twg_wedding_expenses enable row level security;
revoke all on public.twg_wedding_labor_settings,public.twg_wedding_expenses from public,anon,authenticated;
grant select,insert,update on public.twg_wedding_labor_settings to service_role;
grant select,insert,update,delete on public.twg_wedding_expenses to service_role;