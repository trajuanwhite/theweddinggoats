create table public.twg_financial_plan (
 tax_year integer primary key check(tax_year between 2000 and 2100),
 owner_pct integer not null default 40 check(owner_pct between 0 and 100),
 tax_pct integer not null default 35 check(tax_pct between 0 and 100),
 reinvest_pct integer not null default 10 check(reinvest_pct between 0 and 100),
 emergency_pct integer not null default 10 check(emergency_pct between 0 and 100),
 retained_pct integer not null default 5 check(retained_pct between 0 and 100),
 obligations_cents bigint not null default 0 check(obligations_cents between 0 and 100000000000),
 check(owner_pct+tax_pct+reinvest_pct+emergency_pct+retained_pct=100)
);
create table public.twg_financial_entries (
 id uuid primary key default gen_random_uuid(),
 entry_date date not null,
 tax_year integer not null check(tax_year between 2000 and 2100),
 kind text not null check(kind in ('revenue','overhead','owner','tax_reserve','reinvest','emergency','retained','tax_payment')),
 amount_cents bigint not null check(amount_cents between 1 and 100000000000),
 wedding_slug text references public.twg_client_directory(slug),
 note text not null default '' check(length(note)<=240),
 quarter integer check(quarter between 1 and 4),
 from_reserve boolean not null default false,
 check((kind='tax_payment' and quarter is not null) or (kind<>'tax_payment' and quarter is null and not from_reserve)),
 created_at timestamptz not null default now()
);
create index on public.twg_financial_entries(tax_year,entry_date);
create table public.twg_financial_confirmations (
 entry_id uuid primary key references public.twg_financial_entries(id) on delete cascade,
 mime_type text not null check(mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
 file_name text not null check(length(file_name) between 1 and 180),
 content_base64 text not null check(length(content_base64) between 4 and 2796204)
);
alter table public.twg_financial_plan enable row level security;
alter table public.twg_financial_entries enable row level security;
alter table public.twg_financial_confirmations enable row level security;
revoke all on public.twg_financial_plan,public.twg_financial_entries,public.twg_financial_confirmations from public,anon,authenticated;
grant select,insert,update on public.twg_financial_plan to service_role;
grant select,insert,delete on public.twg_financial_entries to service_role;
grant select,insert,update,delete on public.twg_financial_confirmations to service_role;