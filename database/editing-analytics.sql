create table public.twg_editing_devices (
 id uuid primary key default gen_random_uuid(), token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'), label text not null check (length(label) between 1 and 100), created_at timestamptz not null default now(), revoked_at timestamptz
);
create table public.twg_editing_totals (
 device_id uuid not null references public.twg_editing_devices(id), project_id text not null check(length(project_id) between 1 and 200), wedding_slug text not null references public.twg_client_directory(slug), active_seconds bigint not null check(active_seconds between 0 and 315360000), open_seconds bigint not null check(open_seconds between 0 and 315360000), render_seconds bigint not null check(render_seconds between 0 and 315360000), updated_at timestamptz not null default now(), primary key(device_id,project_id)
);
alter table public.twg_editing_devices enable row level security;
alter table public.twg_editing_totals enable row level security;
revoke all on public.twg_editing_devices,public.twg_editing_totals from public,anon,authenticated;
grant select,insert,update on public.twg_editing_devices,public.twg_editing_totals to service_role;