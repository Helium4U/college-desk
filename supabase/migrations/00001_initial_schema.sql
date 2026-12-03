-- ============================================================================
-- CollegeDesk — Initial Schema
-- ============================================================================
-- All tables use UUID primary keys, created_at/updated_at timestamps, and
-- explicit foreign keys. Financial amounts are stored as integer minor units
-- (paise). Public reference numbers are unique. Soft deletion is used for
-- business records; financial history is append-only.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Institutions & configuration
-- ----------------------------------------------------------------------------
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  phone text,
  email text,
  website text,
  logo_url text,
  timezone text not null default 'Asia/Kolkata',
  academic_year text,
  receipt_prefix text not null default 'CD',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.institution_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text,
  updated_at timestamptz not null default now()
);

create table if not exists public.academic_years (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  head_id uuid,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique,
  department_id uuid references public.departments(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Users, roles & permissions
-- ----------------------------------------------------------------------------
-- user_profiles is linked 1:1 to auth.users. Role is derived from this table
-- (server-side), never trusted from the client.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'student'
    check (role in ('super_admin','administrator','accountant','admission_officer',
                    'department_staff','head_of_department','office_staff',
                    'student','parent','applicant')),
  status text not null default 'active'
    check (status in ('active','inactive','invited','deactivated')),
  student_id uuid,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_profiles_role on public.user_profiles(role);
create index if not exists idx_user_profiles_student on public.user_profiles(student_id);

-- Multi-role support. A user may hold more than one role if authorised.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  role text not null,
  granted_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Role permission overrides (configurable). Defaults live in the app matrix.
create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role text not null,
  resource text not null,
  can_create boolean not null default false,
  can_read boolean not null default false,
  can_update boolean not null default false,
  can_delete boolean not null default false,
  unique (role, resource)
);

create table if not exists public.staff_assignments (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references public.user_profiles(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (staff_id, department_id)
);

-- ----------------------------------------------------------------------------
-- 3. Students & applicants
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user_profiles(id) on delete set null unique,
  student_id text not null unique,
  full_name text not null,
  email text,
  phone text,
  course_id uuid references public.courses(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  academic_year_id uuid references public.academic_years(id) on delete set null,
  admission_category text,
  admission_number text,
  date_of_birth date,
  gender text,
  address text,
  parent_name text,
  parent_phone text,
  photo_url text,
  status text not null default 'active'
    check (status in ('active','inactive','graduated','withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_user on public.students(user_id);
create index if not exists idx_students_course on public.students(course_id);
create index if not exists idx_students_department on public.students(department_id);

create table if not exists public.admission_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.applicants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user_profiles(id) on delete set null,
  reference_number text not null unique,
  full_name text not null,
  mobile text not null,
  email text,
  parent_name text,
  parent_phone text,
  course_id uuid references public.courses(id) on delete set null,
  admission_category text,
  entrance_exam text,
  entrance_rank text,
  previous_qualification text,
  passing_year int,
  enquiry_source text,
  preferred_appointment_date date,
  description text,
  status text not null default 'new'
    check (status in ('new','contacted','appointment_scheduled','visited',
                      'documents_pending','under_review','follow_up_required',
                      'completed','closed')),
  assigned_to uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applicants_status on public.applicants(status);
create index if not exists idx_applicants_category on public.applicants(admission_category);
create index if not exists idx_applicants_assigned on public.applicants(assigned_to);
create index if not exists idx_applicants_mobile on public.applicants(mobile);

create table if not exists public.admission_enquiries (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicants(id) on delete cascade,
  category text not null,
  subject text,
  message text,
  notes text,
  follow_up_date date,
  created_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiry_assignments (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.applicants(id) on delete cascade,
  staff_id uuid not null references public.user_profiles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unique (applicant_id, staff_id)
);

-- ----------------------------------------------------------------------------
-- 4. Appointments
-- ----------------------------------------------------------------------------
create table if not exists public.appointment_types (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  department_id uuid references public.departments(id) on delete set null,
  slot_duration_minutes int not null default 30,
  max_bookings_per_slot int not null default 1,
  is_active boolean not null default true,
  color text,
  created_at timestamptz not null default now()
);

create table if not exists public.appointment_slots (
  id uuid primary key default gen_random_uuid(),
  appointment_type_id uuid references public.appointment_types(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  capacity int not null default 1,
  booked_count int not null default 0,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  unique (appointment_type_id, date, start_time)
);

create index if not exists idx_slots_date on public.appointment_slots(date);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  appointment_number text not null unique,
  applicant_id uuid references public.applicants(id) on delete set null,
  student_id uuid references public.students(id) on delete set null,
  appointment_type_id uuid references public.appointment_types(id) on delete set null,
  appointment_slot_id uuid references public.appointment_slots(id) on delete set null,
  department_id uuid references public.departments(id) on delete set null,
  purpose text,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending'
    check (status in ('pending','confirmed','cancelled','completed','no_show')),
  assigned_staff_id uuid references public.user_profiles(id) on delete set null,
  remarks text,
  check_in_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_appointments_date on public.appointments(appointment_date);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_appointments_student on public.appointments(student_id);
create index if not exists idx_appointments_applicant on public.appointments(applicant_id);
create index if not exists idx_appointments_staff on public.appointments(assigned_staff_id);

create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date not null,
  is_recurring boolean not null default false,
  created_at timestamptz not null default now(),
  unique (date, name)
);

-- ----------------------------------------------------------------------------
-- 5. Fees, payments & receipts
-- ----------------------------------------------------------------------------
create table if not exists public.fee_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  academic_year_id uuid not null references public.academic_years(id) on delete restrict,
  course_id uuid not null references public.courses(id) on delete restrict,
  semester text,
  student_category text,
  fee_category_id uuid not null references public.fee_categories(id) on delete restrict,
  amount_paise bigint not null check (amount_paise >= 0),
  due_date date,
  installments int not null default 1 check (installments >= 1 and installments <= 24),
  concession_paise bigint not null default 0 check (concession_paise >= 0),
  scholarship_paise bigint not null default 0 check (scholarship_paise >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (academic_year_id, course_id, semester, student_category, fee_category_id)
);

create table if not exists public.student_fee_assignments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  fee_structure_id uuid not null references public.fee_structures(id) on delete restrict,
  amount_paise bigint not null check (amount_paise >= 0),
  paid_paise bigint not null default 0 check (paid_paise >= 0),
  adjustment_paise bigint not null default 0 check (adjustment_paise >= 0),
  due_date date,
  status text not null default 'pending'
    check (status in ('pending','partial','paid','overdue','waived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, fee_structure_id)
);

create index if not exists idx_fee_assignments_student on public.student_fee_assignments(student_id);
create index if not exists idx_fee_assignments_status on public.student_fee_assignments(status);

create table if not exists public.fee_installments (
  id uuid primary key default gen_random_uuid(),
  fee_assignment_id uuid not null references public.student_fee_assignments(id) on delete cascade,
  installment_no int not null,
  amount_paise bigint not null check (amount_paise >= 0),
  due_date date,
  paid_paise bigint not null default 0 check (paid_paise >= 0),
  status text not null default 'pending'
    check (status in ('pending','partial','paid','overdue')),
  created_at timestamptz not null default now(),
  unique (fee_assignment_id, installment_no)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  transaction_id text not null unique,
  student_id uuid references public.students(id) on delete set null,
  applicant_id uuid references public.applicants(id) on delete set null,
  fee_assignment_id uuid references public.student_fee_assignments(id) on delete set null,
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null default 'INR',
  mode text not null check (mode in ('cash','bank_transfer','upi','card','cheque','online','other')),
  reference_number text,
  gateway_payment_id text,
  status text not null default 'pending'
    check (status in ('pending','verified','failed','refunded','reversed')),
  verified_by uuid references public.user_profiles(id) on delete set null,
  verified_at timestamptz,
  receipt_id uuid,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payments_student on public.payments(student_id);
create index if not exists idx_payments_status on public.payments(status);
create index if not exists idx_payments_gateway on public.payments(gateway_payment_id);

-- Append-only payment event log for auditable financial history.
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete cascade,
  event_type text not null check (event_type in ('created','verified','failed','refunded','reversed')),
  event_data jsonb,
  created_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.receipt_sequences (
  id uuid primary key default gen_random_uuid(),
  academic_year text not null,
  prefix text not null,
  last_number bigint not null default 0,
  updated_at timestamptz not null default now(),
  unique (academic_year, prefix)
);

create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique,
  payment_id uuid not null unique references public.payments(id) on delete restrict,
  student_id uuid references public.students(id) on delete set null,
  applicant_id uuid references public.applicants(id) on delete set null,
  amount_paise bigint not null check (amount_paise > 0),
  issued_at timestamptz not null default now(),
  issued_by uuid references public.user_profiles(id) on delete set null,
  is_cancelled boolean not null default false,
  cancelled_at timestamptz,
  cancelled_by uuid references public.user_profiles(id) on delete set null,
  reversal_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  amount_paise bigint not null check (amount_paise > 0),
  reason text,
  status text not null default 'pending' check (status in ('pending','approved','processed','rejected')),
  approved_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.fee_adjustments (
  id uuid primary key default gen_random_uuid(),
  fee_assignment_id uuid not null references public.student_fee_assignments(id) on delete cascade,
  amount_paise bigint not null,
  kind text not null check (kind in ('concession','scholarship','waiver','correction')),
  reason text,
  approved_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. Certificates
-- ----------------------------------------------------------------------------
create table if not exists public.certificate_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  department_id uuid references public.departments(id) on delete set null,
  processing_days int not null default 3,
  fee_paise bigint not null default 0,
  is_active boolean not null default true,
  requires_documents boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.certificate_requests (
  id uuid primary key default gen_random_uuid(),
  request_number text not null unique,
  student_id uuid not null references public.students(id) on delete cascade,
  certificate_type_id uuid not null references public.certificate_types(id) on delete restrict,
  purpose text,
  required_by_date date,
  application_date date not null default current_date,
  delivery_preference text not null default 'collection' check (delivery_preference in ('collection','delivery')),
  processing_department_id uuid references public.departments(id) on delete set null,
  assigned_staff_id uuid references public.user_profiles(id) on delete set null,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','additional_info_required','approved',
                      'processing','ready_for_collection','completed','rejected','cancelled')),
  internal_notes text,
  student_visible_remarks text,
  completion_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cert_requests_student on public.certificate_requests(student_id);
create index if not exists idx_cert_requests_status on public.certificate_requests(status);

-- ----------------------------------------------------------------------------
-- 7. Service requests (enquiries / complaints / general services)
-- ----------------------------------------------------------------------------
create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  department_id uuid references public.departments(id) on delete set null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  reference_number text not null unique,
  requester_id uuid references public.user_profiles(id) on delete set null,
  requester_type text not null default 'student'
    check (requester_type in ('student','applicant','parent','staff')),
  service_category_id uuid not null references public.service_categories(id) on delete restrict,
  subject text not null,
  description text,
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  assigned_department_id uuid references public.departments(id) on delete set null,
  assigned_staff_id uuid references public.user_profiles(id) on delete set null,
  status text not null default 'submitted'
    check (status in ('submitted','assigned','under_review','waiting_for_student',
                      'in_progress','resolved','closed','reopened')),
  target_response_date date,
  resolution_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_service_requests_status on public.service_requests(status);
create index if not exists idx_service_requests_requester on public.service_requests(requester_id);
create index if not exists idx_service_requests_department on public.service_requests(assigned_department_id);
create index if not exists idx_service_requests_staff on public.service_requests(assigned_staff_id);

create table if not exists public.service_request_comments (
  id uuid primary key default gen_random_uuid(),
  service_request_id uuid not null references public.service_requests(id) on delete cascade,
  author_id uuid references public.user_profiles(id) on delete set null,
  author_type text not null default 'staff' check (author_type in ('staff','student','applicant','parent')),
  comment text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_sr_comments_request on public.service_request_comments(service_request_id);

-- ----------------------------------------------------------------------------
-- 8. Documents & uploads
-- ----------------------------------------------------------------------------
create table if not exists public.document_requirements (
  id uuid primary key default gen_random_uuid(),
  service_type text not null,
  service_subtype text,
  document_name text not null,
  is_required boolean not null default true,
  accepted_types text default 'pdf,jpg,jpeg,png',
  max_size_mb int not null default 5,
  created_at timestamptz not null default now()
);

create table if not exists public.uploaded_documents (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('admission_enquiry','certificate_request','service_request','student_profile','payment')),
  entity_id uuid not null,
  student_id uuid references public.students(id) on delete set null,
  file_name text not null,
  file_path text not null,
  file_size bigint not null,
  mime_type text not null,
  uploaded_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_uploads_entity on public.uploaded_documents(entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- 9. Notifications & announcements
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text,
  data jsonb,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.user_profiles(id) on delete cascade unique,
  email_enabled boolean not null default true,
  sms_enabled boolean not null default false,
  whatsapp_enabled boolean not null default false,
  in_app_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  audience text not null default 'all' check (audience in ('all','students','staff','applicants')),
  published boolean not null default false,
  published_at timestamptz,
  expires_at timestamptz,
  created_by uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_announcements_published on public.announcements(published, published_at);

-- ----------------------------------------------------------------------------
-- 10. Audit logs
-- ----------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.user_profiles(id) on delete set null,
  action text not null,
  resource_type text,
  resource_id uuid,
  details jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_user on public.audit_logs(user_id);
create index if not exists idx_audit_resource on public.audit_logs(resource_type, resource_id);
create index if not exists idx_audit_created on public.audit_logs(created_at);
