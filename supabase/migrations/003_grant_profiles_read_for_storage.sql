-- Supabase Storage may read the authenticated user's profile while creating an object.
-- Some projects do not define public.profiles, so only grant access when it exists.
do $$
begin
  if to_regclass('public.profiles') is not null then
    execute 'grant select on table public.profiles to authenticated';
  end if;
end
$$;
