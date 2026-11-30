-- Existing installations need SQL table privileges in addition to the RLS policies.
grant usage on schema public to anon, authenticated;
grant select on public.collections, public.items to anon;
grant select, insert, update, delete on public.collections, public.items to authenticated;
