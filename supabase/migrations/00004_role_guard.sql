-- ============================================================================
-- CollegeDesk — Role & status escalation guard
-- ============================================================================
-- RLS lets administrators manage profiles, but a compromised administrator
-- session must not be able to silently grant `super_admin` or demote/disable a
-- super administrator. This trigger adds a defence-in-depth check.
--
-- Service-role / SQL-editor sessions have no JWT (`auth.uid()` is null) and are
-- allowed through so the documented first-admin bootstrap keeps working.
-- ============================================================================

create or replace function public.guard_profile_role_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_role text;
begin
  -- Trusted server-side sessions (SQL editor, service role, migrations).
  if auth.uid() is null then
    return new;
  end if;

  -- Users may update their own contact details, but never their own role or
  -- status. This prevents accidental lock-out and self-promotion.
  if new.id = auth.uid()
     and (new.role is distinct from old.role or new.status is distinct from old.status) then
    raise exception 'You cannot change your own role or account status';
  end if;

  if new.role is distinct from old.role or new.status is distinct from old.status then
    actor_role := public.current_role();

    if actor_role not in ('super_admin', 'administrator') then
      raise exception 'Only administrators may change a role or account status';
    end if;

    if actor_role = 'administrator'
       and (old.role = 'super_admin' or new.role = 'super_admin') then
      raise exception 'Only a super administrator may grant or modify the super_admin role';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_role_changes on public.user_profiles;
create trigger guard_profile_role_changes
  before update of role, status on public.user_profiles
  for each row execute function public.guard_profile_role_changes();
