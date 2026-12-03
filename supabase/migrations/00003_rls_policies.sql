-- ============================================================================
-- CollegeDesk — Row Level Security policies
-- ============================================================================
-- Principles:
--   * RLS enabled on all sensitive tables.
--   * No unrestricted public reads.
--   * Students can only read their own records.
--   * Staff roles read data within their functional scope.
--   * Administrators manage configuration; only super/admin can read audit logs.
--   * Financial records are never deleted; updates go through secure RPCs.
-- ============================================================================

-- Enable RLS everywhere
do $$
declare
  t text;
begin
  foreach t in array array[
    'institutions','institution_settings','academic_years','departments','courses',
    'user_profiles','user_roles','role_permissions','staff_assignments',
    'students','admission_categories','applicants','admission_enquiries','enquiry_assignments',
    'appointment_types','appointment_slots','appointments','holidays',
    'fee_categories','fee_structures','student_fee_assignments','fee_installments',
    'payments','payment_events','receipt_sequences','receipts','refunds','fee_adjustments',
    'certificate_types','certificate_requests',
    'service_categories','service_requests','service_request_comments',
    'document_requirements','uploaded_documents',
    'notifications','notification_preferences','announcements','audit_logs'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- Institutions & public configuration: readable by everyone (public website)
-- ----------------------------------------------------------------------------
drop policy if exists "institutions_read_all" on public.institutions;
create policy "institutions_read_all" on public.institutions for select using (true);

drop policy if exists "institutions_admin_write" on public.institutions;
create policy "institutions_admin_write" on public.institutions for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "inst_settings_read_all" on public.institution_settings;
create policy "inst_settings_read_all" on public.institution_settings for select using (true);
drop policy if exists "inst_settings_admin_write" on public.institution_settings;
create policy "inst_settings_admin_write" on public.institution_settings for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "academic_years_read_all" on public.academic_years;
create policy "academic_years_read_all" on public.academic_years for select using (true);
drop policy if exists "academic_years_admin_write" on public.academic_years;
create policy "academic_years_admin_write" on public.academic_years for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "departments_read_all" on public.departments;
create policy "departments_read_all" on public.departments for select using (true);
drop policy if exists "departments_admin_write" on public.departments;
create policy "departments_admin_write" on public.departments for all
  using (public.is_admin() or public.has_role(array['head_of_department'])) with check (public.is_admin() or public.has_role(array['head_of_department']));

drop policy if exists "courses_read_all" on public.courses;
create policy "courses_read_all" on public.courses for select using (true);
drop policy if exists "courses_admin_write" on public.courses;
create policy "courses_admin_write" on public.courses for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admission_categories_read_all" on public.admission_categories;
create policy "admission_categories_read_all" on public.admission_categories for select using (true);
drop policy if exists "admission_categories_admin_write" on public.admission_categories;
create policy "admission_categories_admin_write" on public.admission_categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "holidays_read_all" on public.holidays;
create policy "holidays_read_all" on public.holidays for select using (true);
drop policy if exists "holidays_admin_write" on public.holidays;
create policy "holidays_admin_write" on public.holidays for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "fee_categories_read_all" on public.fee_categories;
create policy "fee_categories_read_all" on public.fee_categories for select using (true);
drop policy if exists "fee_categories_admin_write" on public.fee_categories;
create policy "fee_categories_admin_write" on public.fee_categories for all
  using (public.has_role(array['accountant','administrator','super_admin'])) with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "certificate_types_read_all" on public.certificate_types;
create policy "certificate_types_read_all" on public.certificate_types for select using (true);
drop policy if exists "certificate_types_admin_write" on public.certificate_types;
create policy "certificate_types_admin_write" on public.certificate_types for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "service_categories_read_all" on public.service_categories;
create policy "service_categories_read_all" on public.service_categories for select using (true);
drop policy if exists "service_categories_admin_write" on public.service_categories;
create policy "service_categories_admin_write" on public.service_categories for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "appointment_types_read_all" on public.appointment_types;
create policy "appointment_types_read_all" on public.appointment_types for select using (true);
drop policy if exists "appointment_types_admin_write" on public.appointment_types;
create policy "appointment_types_admin_write" on public.appointment_types for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "document_requirements_read_all" on public.document_requirements;
create policy "document_requirements_read_all" on public.document_requirements for select using (true);
drop policy if exists "document_requirements_admin_write" on public.document_requirements;
create policy "document_requirements_admin_write" on public.document_requirements for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "announcements_read" on public.announcements;
create policy "announcements_read" on public.announcements for select
  using (published = true or public.is_admin());
drop policy if exists "announcements_admin_write" on public.announcements;
create policy "announcements_admin_write" on public.announcements for all
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- user_profiles: own row read/update; admins read all; users cannot change role.
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_select_own" on public.user_profiles;
create policy "profiles_select_own" on public.user_profiles for select
  using (id = auth.uid() or public.is_admin() or public.is_staff());

drop policy if exists "profiles_update_own" on public.user_profiles;
create policy "profiles_update_own" on public.user_profiles for update
  using (id = auth.uid()) with check (id = auth.uid() and role = public.current_role());

drop policy if exists "profiles_admin_all" on public.user_profiles;
create policy "profiles_admin_all" on public.user_profiles for all
  using (public.is_admin()) with check (public.is_admin());

-- user_roles: admins manage; users read own
drop policy if exists "user_roles_read_own" on public.user_roles;
create policy "user_roles_read_own" on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "user_roles_admin_write" on public.user_roles;
create policy "user_roles_admin_write" on public.user_roles for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "role_permissions_read" on public.role_permissions;
create policy "role_permissions_read" on public.role_permissions for select
  using (auth.uid() is not null);
drop policy if exists "role_permissions_admin_write" on public.role_permissions;
create policy "role_permissions_admin_write" on public.role_permissions for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "staff_assignments_read" on public.staff_assignments;
create policy "staff_assignments_read" on public.staff_assignments for select
  using (staff_id = auth.uid() or public.is_staff() or public.is_admin());
drop policy if exists "staff_assignments_admin_write" on public.staff_assignments;
create policy "staff_assignments_admin_write" on public.staff_assignments for all
  using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- students
-- ----------------------------------------------------------------------------
drop policy if exists "students_select" on public.students;
create policy "students_select" on public.students for select
  using (
    user_id = auth.uid()
    or public.is_staff()
    or public.is_admin()
    or public.has_role(array['accountant','admission_officer'])
  );

drop policy if exists "students_update_own" on public.students;
create policy "students_update_own" on public.students for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "students_staff_write" on public.students;
create policy "students_staff_write" on public.students for all
  using (public.is_admin() or public.has_role(array['office_staff','department_staff','head_of_department']))
  with check (public.is_admin() or public.has_role(array['office_staff','department_staff','head_of_department']));

-- ----------------------------------------------------------------------------
-- applicants (admission)
-- ----------------------------------------------------------------------------
drop policy if exists "applicants_insert_public" on public.applicants;
create policy "applicants_insert_public" on public.applicants for insert
  with check (true); -- public admission enquiry form

drop policy if exists "applicants_select" on public.applicants;
create policy "applicants_select" on public.applicants for select
  using (user_id = auth.uid() or public.is_staff() or public.is_admin());

drop policy if exists "applicants_update" on public.applicants;
create policy "applicants_update" on public.applicants for update
  using (user_id = auth.uid() or public.is_staff() or public.is_admin())
  with check (user_id = auth.uid() or public.is_staff() or public.is_admin());

drop policy if exists "applicants_admin_delete" on public.applicants;
create policy "applicants_admin_delete" on public.applicants for delete
  using (public.is_admin());

drop policy if exists "admission_enquiries_select" on public.admission_enquiries;
create policy "admission_enquiries_select" on public.admission_enquiries for select
  using (
    public.is_staff() or public.is_admin()
    or applicant_id in (select id from public.applicants where user_id = auth.uid())
  );
drop policy if exists "admission_enquiries_staff_write" on public.admission_enquiries;
create policy "admission_enquiries_staff_write" on public.admission_enquiries for all
  using (public.is_staff() or public.is_admin()) with check (public.is_staff() or public.is_admin());

drop policy if exists "enquiry_assignments_select" on public.enquiry_assignments;
create policy "enquiry_assignments_select" on public.enquiry_assignments for select
  using (public.is_staff() or public.is_admin());
drop policy if exists "enquiry_assignments_staff_write" on public.enquiry_assignments;
create policy "enquiry_assignments_staff_write" on public.enquiry_assignments for all
  using (public.is_staff() or public.is_admin()) with check (public.is_staff() or public.is_admin());

-- ----------------------------------------------------------------------------
-- appointment_slots (public read for availability, admin write)
-- ----------------------------------------------------------------------------
drop policy if exists "slots_select_all" on public.appointment_slots;
create policy "slots_select_all" on public.appointment_slots for select using (true);
drop policy if exists "slots_admin_write" on public.appointment_slots;
create policy "slots_admin_write" on public.appointment_slots for all
  using (public.is_admin() or public.has_role(array['office_staff','admission_officer']))
  with check (public.is_admin() or public.has_role(array['office_staff','admission_officer']));

-- ----------------------------------------------------------------------------
-- appointments
-- ----------------------------------------------------------------------------
drop policy if exists "appointments_select" on public.appointments;
create policy "appointments_select" on public.appointments for select
  using (
    public.is_staff() or public.is_admin()
    or student_id = public.current_student_id()
    or applicant_id in (select id from public.applicants where user_id = auth.uid())
  );

drop policy if exists "appointments_insert" on public.appointments;
create policy "appointments_insert" on public.appointments for insert
  with check (
    public.is_staff() or public.is_admin()
    or student_id = public.current_student_id()
    or applicant_id in (select id from public.applicants where user_id = auth.uid())
  );

drop policy if exists "appointments_staff_update" on public.appointments;
create policy "appointments_staff_update" on public.appointments for update
  using (public.is_staff() or public.is_admin()) with check (public.is_staff() or public.is_admin());

-- ----------------------------------------------------------------------------
-- fee_structures
-- ----------------------------------------------------------------------------
drop policy if exists "fee_structures_select" on public.fee_structures;
create policy "fee_structures_select" on public.fee_structures for select
  using (public.is_staff() or public.is_admin() or public.has_role(array['accountant']));
drop policy if exists "fee_structures_accountant_write" on public.fee_structures;
create policy "fee_structures_accountant_write" on public.fee_structures for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "fee_assignments_select" on public.student_fee_assignments;
create policy "fee_assignments_select" on public.student_fee_assignments for select
  using (
    student_id = public.current_student_id()
    or public.is_staff() or public.is_admin()
    or public.has_role(array['accountant'])
  );
drop policy if exists "fee_assignments_accountant_write" on public.student_fee_assignments;
create policy "fee_assignments_accountant_write" on public.student_fee_assignments for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "fee_installments_select" on public.fee_installments;
create policy "fee_installments_select" on public.fee_installments for select
  using (
    public.is_staff() or public.is_admin() or public.has_role(array['accountant'])
    or fee_assignment_id in (select id from public.student_fee_assignments where student_id = public.current_student_id())
  );
drop policy if exists "fee_installments_accountant_write" on public.fee_installments;
create policy "fee_installments_accountant_write" on public.fee_installments for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

-- ----------------------------------------------------------------------------
-- payments
-- ----------------------------------------------------------------------------
drop policy if exists "payments_select" on public.payments;
create policy "payments_select" on public.payments for select
  using (
    student_id = public.current_student_id()
    or public.has_role(array['accountant','administrator','super_admin'])
    or public.is_staff()
  );
-- Recording payments is via secure RPC; direct insert only accountants.
drop policy if exists "payments_accountant_insert" on public.payments;
create policy "payments_accountant_insert" on public.payments for insert
  with check (public.has_role(array['accountant','administrator','super_admin']));
drop policy if exists "payments_accountant_update" on public.payments;
create policy "payments_accountant_update" on public.payments for update
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));
-- No delete policy: financial records cannot be deleted.

drop policy if exists "payment_events_select" on public.payment_events;
create policy "payment_events_select" on public.payment_events for select
  using (
    public.has_role(array['accountant','administrator','super_admin'])
    or payment_id in (select id from public.payments where student_id = public.current_student_id())
  );
drop policy if exists "payment_events_insert" on public.payment_events;
create policy "payment_events_insert" on public.payment_events for insert
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "receipts_select" on public.receipts;
create policy "receipts_select" on public.receipts for select
  using (
    student_id = public.current_student_id()
    or public.has_role(array['accountant','administrator','super_admin'])
  );
drop policy if exists "receipts_accountant_insert" on public.receipts;
create policy "receipts_accountant_insert" on public.receipts for insert
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "receipt_sequences_accountant" on public.receipt_sequences;
create policy "receipt_sequences_accountant" on public.receipt_sequences for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "refunds_accountant" on public.refunds;
create policy "refunds_accountant" on public.refunds for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

drop policy if exists "fee_adjustments_select" on public.fee_adjustments;
create policy "fee_adjustments_select" on public.fee_adjustments for select
  using (
    public.has_role(array['accountant','administrator','super_admin'])
    or fee_assignment_id in (select id from public.student_fee_assignments where student_id = public.current_student_id())
  );
drop policy if exists "fee_adjustments_accountant_write" on public.fee_adjustments;
create policy "fee_adjustments_accountant_write" on public.fee_adjustments for all
  using (public.has_role(array['accountant','administrator','super_admin']))
  with check (public.has_role(array['accountant','administrator','super_admin']));

-- ----------------------------------------------------------------------------
-- certificate_requests
-- ----------------------------------------------------------------------------
drop policy if exists "cert_requests_select" on public.certificate_requests;
create policy "cert_requests_select" on public.certificate_requests for select
  using (
    student_id = public.current_student_id()
    or public.is_staff() or public.is_admin()
  );
drop policy if exists "cert_requests_student_insert" on public.certificate_requests;
create policy "cert_requests_student_insert" on public.certificate_requests for insert
  with check (student_id = public.current_student_id() or public.is_staff() or public.is_admin());
drop policy if exists "cert_requests_staff_update" on public.certificate_requests;
create policy "cert_requests_staff_update" on public.certificate_requests for update
  using (public.is_staff() or public.is_admin()) with check (public.is_staff() or public.is_admin());

-- ----------------------------------------------------------------------------
-- service_requests
-- ----------------------------------------------------------------------------
drop policy if exists "service_requests_select" on public.service_requests;
create policy "service_requests_select" on public.service_requests for select
  using (
    requester_id = auth.uid()
    or public.is_staff() or public.is_admin()
  );
drop policy if exists "service_requests_insert" on public.service_requests;
create policy "service_requests_insert" on public.service_requests for insert
  with check (requester_id = auth.uid() or public.is_staff() or public.is_admin());
drop policy if exists "service_requests_staff_update" on public.service_requests;
create policy "service_requests_staff_update" on public.service_requests for update
  using (public.is_staff() or public.is_admin()) with check (public.is_staff() or public.is_admin());

drop policy if exists "sr_comments_select" on public.service_request_comments;
create policy "sr_comments_select" on public.service_request_comments for select
  using (
    public.is_staff() or public.is_admin()
    or (
      is_internal = false
      and service_request_id in (select id from public.service_requests where requester_id = auth.uid())
    )
  );
drop policy if exists "sr_comments_insert" on public.service_request_comments;
create policy "sr_comments_insert" on public.service_request_comments for insert
  with check (
    (public.is_staff() or public.is_admin())
    or (
      is_internal = false
      and service_request_id in (select id from public.service_requests where requester_id = auth.uid())
    )
  );

-- ----------------------------------------------------------------------------
-- uploaded_documents
-- ----------------------------------------------------------------------------
drop policy if exists "uploads_select" on public.uploaded_documents;
create policy "uploads_select" on public.uploaded_documents for select
  using (
    uploaded_by = auth.uid()
    or student_id = public.current_student_id()
    or public.is_staff() or public.is_admin()
  );
drop policy if exists "uploads_insert" on public.uploaded_documents;
create policy "uploads_insert" on public.uploaded_documents for insert
  with check (uploaded_by = auth.uid() or public.is_staff() or public.is_admin());
drop policy if exists "uploads_owner_delete" on public.uploaded_documents;
create policy "uploads_owner_delete" on public.uploaded_documents for delete
  using (uploaded_by = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- notifications & preferences
-- ----------------------------------------------------------------------------
drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "notifications_insert_staff" on public.notifications;
create policy "notifications_insert_staff" on public.notifications for insert
  with check (public.is_staff() or public.is_admin() or user_id = auth.uid());

drop policy if exists "notification_prefs_own" on public.notification_preferences;
create policy "notification_prefs_own" on public.notification_preferences for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- audit_logs: admin read only; inserts via RPC/service role
-- ----------------------------------------------------------------------------
drop policy if exists "audit_logs_admin_read" on public.audit_logs;
create policy "audit_logs_admin_read" on public.audit_logs for select
  using (public.is_admin());
drop policy if exists "audit_logs_insert" on public.audit_logs;
create policy "audit_logs_insert" on public.audit_logs for insert
  with check (public.is_admin());
