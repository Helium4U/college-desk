# Feature Checklist — CollegeDesk

Every item below is implemented against Supabase tables/RPCs. Items marked
`[ ]` are intentionally out of scope for this release and are listed under
“Not implemented” with the reason.

Legend: `[x]` shipped · `[ ]` not shipped.

---

## Public site

- [x] Landing page with institution summary and office hours.
- [x] About, Services, FAQ, Contact, Privacy, Terms pages.
- [x] Admission enquiry form (course, category, entrance exam, qualification,
      consent) with server-side reference generation.
- [x] Enquiry tracking by reference number.
- [x] Appointment booking with live slot availability and server-side
      double-booking prevention.
- [x] Service-request tracking by reference number.
- [x] Responsive layout, mobile navigation, dark-mode-aware styling,
      accessible labels and focus states.

## Authentication

- [x] Student/parent/applicant registration (public).
- [x] Separate student and staff sign-in pages.
- [x] Password reset request and password update.
- [x] Session persistence, refresh, and sign-out.
- [x] Role-aware redirects after sign-in.
- [x] Guest-only guards on auth pages; auth guards on portal pages.
- [x] Unauthorized and session-expired pages.
- [x] Configuration screen when Supabase env vars are missing.
- [ ] Self-service staff invitation emails (admins create/promote accounts).

## Student / parent portal

- [x] Dashboard with real counts: outstanding fees, upcoming appointments,
      open requests, available certificates/notifications.
- [x] Profile view/update (contact details, address, guardian details).
- [x] Fee summary: total assigned, paid, outstanding, installment schedule.
- [x] Payment history (read-only; no simulated “pay now”).
- [x] Receipt list with itemised view and print-friendly receipt
      (`receipt-view.tsx` → browser print).
- [x] Appointments list and cancellation.
- [x] Certificate request submission and status tracking.
- [x] Service request submission (enquiry/complaint) and comment thread.
- [x] Notifications list, unread count, mark read / mark all read.
- [x] Notification preferences (email/SMS flags stored; delivery depends on
      provider configuration).
- [x] Parent read-only access to linked child's records.

## Admissions

- [x] Admission dashboard with enquiry throughput and status counts.
- [x] Applicant/enquiry list with search, status/category filters and pagination.
- [x] Inline status transitions with audit entries.
- [x] Admission categories management (admin).
- [x] Document requirements configuration (admin).
- [x] Enquiry conversion/status flow updates the applicant record.
- [ ] Staff assignment UI (service function exists; assignment is done via SQL).

## Appointments

- [x] Appointment types, durations, and active flags.
- [x] Slot generation by office/department and day, excluding holidays.
- [x] Capacity-aware booking (`book_appointment` RPC checks remaining seats).
- [x] Staff view of today's appointments and status updates
      (confirm, complete, cancel, no-show).
- [x] Cancellation with reason, audited.
- [x] Appointment settings and holiday calendar (admin).

## Fees, payments, receipts

- [x] Fee categories and fee structures per academic year/course/semester.
- [x] Concessions and scholarships in the fee structure.
- [x] Assign fee structures to students; installment generation.
- [x] Record offline payments (cash, UPI, card, cheque, bank transfer) with
      reference numbers.
- [x] Verify payment and issue receipt atomically via RPC.
- [x] Sequential, per-year receipt numbering with unique constraint.
- [x] Receipt cancellation with required reason and audit trail.
- [x] Receipt configuration (prefix, institution details) in admin.
- [x] Collections summary and outstanding-dues report.
- [x] Receipt print view (browser print → PDF).
- [ ] Online payment gateway checkout (server RPC exists; no provider wired).

## Certificates and service requests

- [x] Certificate types with fee and processing days.
- [x] Student certificate requests with purpose, required-by date and delivery
      preference.
- [x] Staff queue with status transitions and audit entries.
- [x] Service categories and priority handling.
- [x] Service request creation, assignment, status changes, staff replies and
      internal notes.
- [x] Public tracking by reference without exposing personal data.

## Staff and administration

- [x] Role-specific dashboards: admissions, accounts, office, department.
- [x] Staff directory with role and status management (admin only).
- [x] Role permission matrix reflected in navigation and route guards.
- [x] Institution profile and academic-year management.
- [x] Courses, departments, staff assignments.
- [x] Announcements and in-app notifications.
- [x] Audit log viewer with pagination.
- [x] Data-retention settings.
- [x] System-health page (row counts/connectivity, no fabricated metrics).

## Reports and exports

- [x] Collections report by date range/mode with CSV export.
- [x] Outstanding dues report with CSV export.
- [x] Appointment report by status/date.
- [x] Service request report by status/category/priority.
- [x] Certificate report by status/type.
- [x] Recharts visualisations driven by query results.
- [x] CSV escaping per RFC 4180.

## Quality and operations

- [x] Strict TypeScript build (`tsc -b`).
- [x] Unit tests for formatting, money conversion, validation, permissions, CSV.
- [x] Playwright smoke tests for public pages.
- [x] SQL migrations and idempotent seed data.
- [x] `.env.example` with placeholders only.
- [x] README, security checklist, deployment guide.
- [ ] Component/integration tests against a local Supabase instance.
- [ ] CI workflow (lint + typecheck + unit tests + build).

## Not implemented (deliberate scope)

- Live payment-gateway integration and webhook Edge Function.
- Outbound SMS/WhatsApp and email delivery workers.
- Storage-bucket UI for uploading admission documents.
- Server-rendered PDF (receipts use the browser print dialog).
- Refund approval workflow UI (schema and cancellation RPC exist).
- Biometric/ID-card integration, timetable, attendance, examinations and results.
- Multi-tenant (multiple institutions per deployment) support.
