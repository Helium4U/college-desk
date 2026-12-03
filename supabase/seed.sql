-- ============================================================================
-- CollegeDesk — Development seed data
-- ============================================================================
-- WARNING: For local development only. Do not load into production.
-- No real personal data is included. Demo accounts use @example.edu addresses.
--
-- After running this seed, create the first administrator securely using the
-- "bootstrap admin" instructions in README.md (never via public registration).
-- ============================================================================

-- Institution
insert into public.institutions (name, address, phone, email, website, timezone, academic_year, receipt_prefix)
values (
  'Demo College of Engineering',
  '123 College Road, Example City, Example State — 000000',
  '+91 80000 00000',
  'office@example.edu',
  'https://example.edu',
  'Asia/Kolkata',
  '2026-27',
  'CD'
)
on conflict do nothing;

insert into public.institution_settings (key, value) values
  ('site_name', 'CollegeDesk'),
  ('institution_name', 'Demo College of Engineering'),
  ('support_email', 'office@example.edu'),
  ('timezone', 'Asia/Kolkata'),
  ('online_payments_enabled', 'false'),
  ('email_notifications_enabled', 'false')
on conflict (key) do nothing;

-- Academic years
insert into public.academic_years (name, start_date, end_date, is_current) values
  ('2025-26', '2025-06-01', '2026-05-31', false),
  ('2026-27', '2026-06-01', '2027-05-31', true)
on conflict (name) do nothing;

-- Departments
insert into public.departments (name, code) values
  ('Admissions Office', 'ADM'),
  ('Accounts Office', 'ACC'),
  ('Examination Cell', 'EXM'),
  ('Scholarship Cell', 'SCH'),
  ('Computer Science', 'CSE'),
  ('Electronics', 'ECE'),
  ('Mechanical', 'MECH'),
  ('Civil Engineering', 'CIVIL'),
  ('Hostel Office', 'HOST'),
  ('Transport Office', 'TRANS'),
  ('Library', 'LIB'),
  ('General Administration', 'ADMIN'),
  ('Student Records', 'REC'),
  ('IT Support', 'IT')
on conflict (code) do nothing;

-- Courses
insert into public.courses (name, code, department_id)
select 'B.E. Computer Science', 'BE-CSE', id from public.departments where code = 'CSE'
on conflict (code) do nothing;
insert into public.courses (name, code, department_id)
select 'B.E. Electronics', 'BE-ECE', id from public.departments where code = 'ECE'
on conflict (code) do nothing;
insert into public.courses (name, code, department_id)
select 'B.E. Mechanical', 'BE-MECH', id from public.departments where code = 'MECH'
on conflict (code) do nothing;
insert into public.courses (name, code, department_id)
select 'B.E. Civil', 'BE-CIVIL', id from public.departments where code = 'CIVIL'
on conflict (code) do nothing;

-- Admission categories
insert into public.admission_categories (name, description, sort_order) values
  ('Management Quota', 'Admissions under the management quota as per institution policy', 1),
  ('KCET', 'Karnataka Common Entrance Test', 2),
  ('COMEDK', 'Consortium of Medical, Engineering and Dental Colleges of Karnataka', 3),
  ('Other Entrance Examination', 'Other recognised entrance examinations', 4),
  ('Direct Admission', 'Direct admission where permitted', 5),
  ('Transfer Admission', 'Transfer from another institution', 6),
  ('General Admission Enquiry', 'General enquiry about admissions', 7)
on conflict (name) do nothing;

-- Fee categories
insert into public.fee_categories (name, description, sort_order) values
  ('Tuition Fee', 'Academic tuition fee', 1),
  ('Admission Fee', 'One-time admission fee', 2),
  ('Examination Fee', 'Examination and evaluation fee', 3),
  ('Laboratory Fee', 'Laboratory and practical fee', 4),
  ('Library Fee', 'Library and resource fee', 5),
  ('Hostel Fee', 'Hostel accommodation fee', 6),
  ('Transport Fee', 'College transport fee', 7),
  ('Registration Fee', 'Registration and enrolment fee', 8),
  ('Miscellaneous Fee', 'Other institution-defined fees', 9)
on conflict (name) do nothing;

-- Fee structures
insert into public.fee_structures (academic_year_id, course_id, semester, fee_category_id, amount_paise, due_date, installments)
select ay.id, c.id, 'Semester 1', fc.id, 4500000, '2026-08-31', 2
from public.academic_years ay, public.courses c, public.fee_categories fc
where ay.name = '2026-27' and c.code = 'BE-CSE' and fc.name = 'Tuition Fee'
on conflict do nothing;

-- Certificate types
insert into public.certificate_types (name, description, processing_days, fee_paise, requires_documents) values
  ('Bonafide Certificate', 'Certificate confirming bonafide student status', 3, 0, false),
  ('Study Certificate', 'Certificate confirming course and duration of study', 3, 0, false),
  ('Transfer Certificate', 'TC for transfer to another institution', 5, 0, true),
  ('Conduct Certificate', 'Certificate of good conduct', 3, 0, false),
  ('Fee Payment Statement', 'Statement of fees paid', 2, 0, false),
  ('Course Completion Certificate', 'Certificate of course completion', 5, 0, true),
  ('ID Card Replacement', 'Application for replacement ID card', 2, 10000, false),
  ('Transcript Application', 'Application for official transcript', 7, 0, true)
on conflict (name) do nothing;

-- Service categories
insert into public.service_categories (name, description, sort_order) values
  ('Admission', 'Admission related enquiries', 1),
  ('Accounts and Fees', 'Fee payment and account enquiries', 2),
  ('Examinations', 'Examination related requests', 3),
  ('Scholarships', 'Scholarship enquiries and applications', 4),
  ('Academic Department', 'Departmental academic requests', 5),
  ('Hostel', 'Hostel enquiries and applications', 6),
  ('Transport', 'Transport enquiries and routes', 7),
  ('Library', 'Library services', 8),
  ('Identity Card', 'ID card services', 9),
  ('Certificates', 'Certificate requests', 10),
  ('Student Records', 'Record corrections', 11),
  ('General Administration', 'General office requests', 12),
  ('Technical Support', 'Portal technical support', 13)
on conflict (name) do nothing;

-- Appointment types
insert into public.appointment_types (name, description, slot_duration_minutes, max_bookings_per_slot) values
  ('Admission Enquiry', 'Discuss admission options', 30, 1),
  ('Management Quota Counselling', 'Management quota counselling', 30, 1),
  ('Document Verification', 'Verify admission or certificate documents', 20, 1),
  ('Fee Enquiry', 'Discuss fee structure and payments', 20, 1),
  ('Certificate Collection', 'Collect approved certificates', 15, 1),
  ('Accounts Enquiry', 'General accounts enquiry', 20, 1),
  ('Scholarship Enquiry', 'Scholarship application help', 20, 1),
  ('Examination Enquiry', 'Examination-related enquiry', 20, 1),
  ('General Office Work', 'General office assistance', 20, 1)
on conflict do nothing;

-- Holidays (example)
insert into public.holidays (name, date) values
  ('Republic Day', '2026-01-26'),
  ('Independence Day', '2026-08-15'),
  ('Gandhi Jayanti', '2026-10-02')
on conflict do nothing;

-- Announcements (published)
insert into public.announcements (title, content, audience, published, published_at) values
  ('Admission Open 2026-27', 'Admissions are now open for the 2026-27 academic year. Book an appointment to discuss your options.', 'all', true, now()),
  ('Fee Payment Reminder', 'Students are reminded to pay semester fees before the due date.', 'students', true, now()),
  ('Certificate Collection Window', 'Approved certificates can be collected between Nov 1 and Nov 15.', 'students', true, now())
on conflict do nothing;

-- Document requirements (examples)
insert into public.document_requirements (service_type, service_subtype, document_name, is_required, accepted_types, max_size_mb) values
  ('certificate_request', 'Transfer Certificate', 'Transfer Certificate supporting document', true, 'pdf,jpg,jpeg,png', 5),
  ('admission_enquiry', null, 'Entrance exam scorecard', false, 'pdf,jpg,jpeg,png', 5)
on conflict do nothing;

-- ----------------------------------------------------------------------------
-- Demo appointment slots for the next 14 days (weekdays only)
-- ----------------------------------------------------------------------------
insert into public.appointment_slots (appointment_type_id, date, start_time, end_time, capacity)
select at.id, d::date, t.start_time, t.end_time, 2
from public.appointment_types at
cross join generate_series(current_date, current_date + interval '13 days', interval '1 day') d
cross join (values
  (time '09:00', time '09:30'),
  (time '10:00', time '10:30'),
  (time '11:00', time '11:30'),
  (time '14:00', time '14:30'),
  (time '15:00', time '15:30')
) as t(start_time, end_time)
where extract(dow from d) between 1 and 6
on conflict do nothing;

-- Note: sample students, applicants, appointments, payments and receipts are
-- intentionally NOT inserted here to avoid fabricating personal or financial
-- data. Use the staff/admin UI or the demo-data script below if you need them.
