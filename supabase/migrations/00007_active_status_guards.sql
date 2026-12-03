-- ============================================================================
-- CollegeDesk — Enforce account status in authorisation helpers
-- ============================================================================
-- Supabase access tokens stay valid until they expire. Deactivating a profile
-- must therefore invalidate database authorisation immediately, not just hide
-- the UI. `has_role` already checked status = 'active'; these helpers did not.
--
-- After this migration, an inactive/deactivated account:
--   * has no current_role,
--   * is not treated as staff or admin,
--   * has no current student/department context.
-- The app can still read its own profile row (needed to detect deactivation).
-- ============================================================================

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.user_profiles
  where id = auth.uid() and status = 'active';
$$;

create or replace function public.current_student_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select student_id from public.user_profiles
  where id = auth.uid() and status = 'active';
$$;

create or replace function public.current_department_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select sa.department_id
  from public.staff_assignments sa
  join public.user_profiles up on up.id = sa.staff_id
  where sa.staff_id = auth.uid() and up.status = 'active'
  order by sa.is_primary desc
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('super_admin','administrator','accountant','admission_officer',
                     'department_staff','head_of_department','office_staff')
     from public.user_profiles
     where id = auth.uid() and status = 'active'),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('super_admin','administrator')
     from public.user_profiles
     where id = auth.uid() and status = 'active'),
    false
  );
$$;
