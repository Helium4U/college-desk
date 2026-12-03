-- ============================================================================
-- CollegeDesk — Initial-state guards for self-service inserts
-- ============================================================================
-- Students/applicants may create their own records, but they must not be able
-- to choose workflow state (status, assignment, completion date, internal
-- notes) at insert time. Without these checks a crafted request could create an
-- already-"completed" certificate, an assigned service request, or a closed
-- admission enquiry.
-- ============================================================================

-- Public admission enquiries: always start as a new, unassigned enquiry.
drop policy if exists "applicants_insert_public" on public.applicants;
create policy "applicants_insert_public" on public.applicants for insert
  with check (
    public.is_staff() or public.is_admin()
    or (
      status = 'new'
      and assigned_to is null
      and (user_id is null or user_id = auth.uid())
    )
  );

-- Service requests: owners may only open a fresh, unassigned request.
drop policy if exists "service_requests_insert" on public.service_requests;
create policy "service_requests_insert" on public.service_requests for insert
  with check (
    public.is_staff() or public.is_admin()
    or (
      requester_id = auth.uid()
      and status = 'submitted'
      and assigned_staff_id is null
      and assigned_department_id is null
      and resolution_notes is null
    )
  );

-- Certificate requests: owners may only submit a fresh request.
drop policy if exists "cert_requests_student_insert" on public.certificate_requests;
create policy "cert_requests_student_insert" on public.certificate_requests for insert
  with check (
    public.is_staff() or public.is_admin()
    or (
      student_id = public.current_student_id()
      and status = 'submitted'
      and assigned_staff_id is null
      and processing_department_id is null
      and completion_date is null
      and internal_notes is null
    )
  );
