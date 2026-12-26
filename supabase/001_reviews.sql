begin;
create table public.aegis_reviews (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 tool smallint not null check (tool in (0,1,2,3,4,6)),
 needs_review boolean not null,
 created_at timestamptz not null default now()
);
create index aegis_owner_date on public.aegis_reviews(owner_id,created_at desc);
alter table public.aegis_reviews enable row level security;
revoke all on public.aegis_reviews from public, anon, authenticated;
grant select, delete on public.aegis_reviews to authenticated;
grant insert(tool,needs_review) on public.aegis_reviews to authenticated;
create policy read_own on public.aegis_reviews for select to authenticated using ((select auth.uid()) = owner_id);
create policy create_own on public.aegis_reviews for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy clear_own on public.aegis_reviews for delete to authenticated using ((select auth.uid()) = owner_id);
commit;
