create table public.twg_expense_receipts (
 expense_id uuid primary key references public.twg_wedding_expenses(id) on delete cascade,
 mime_type text not null check(mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
 file_name text not null check(length(file_name) between 1 and 180),
 content_base64 text not null check(length(content_base64) between 4 and 2796204),
 uploaded_at timestamptz not null default now()
);
alter table public.twg_expense_receipts enable row level security;
revoke all on public.twg_expense_receipts from public,anon,authenticated;
grant select,insert,update,delete on public.twg_expense_receipts to service_role;