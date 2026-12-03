# CollegeDesk

A complete college office management and student-services portal built with
**React + TypeScript + Vite**, backed by **Supabase** (PostgreSQL, Auth, Row Level
Security).

CollegeDesk replaces spreadsheets and paper registers for the day-to-day work of
a college office: admission enquiries, appointments, fee structures and
payments, receipts, certificates, service requests, and the dashboards and
reports used by staff and administrators.

> **No simulated money, receipts, or statistics.** Every figure in the app is
> read from the database. There is no “demo payment” button, no seeded fake
> revenue, and no client-side receipt numbering. A receipt can only exist after
> a payment has been verified by a database function. See
> [docs/security-checklist.md](docs/security-checklist.md).

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Database setup](#database-setup)
- [First administrator](#first-administrator)
- [Roles and permissions](#roles-and-permissions)
- [Money, receipts and reporting rules](#money-receipts-and-reporting-rules)
- [Testing](#testing)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Scope and limitations](#scope-and-limitations)
- [Troubleshooting](#troubleshooting)
- [Documentation](#documentation)

---

## Features

| Area | What is included |
| --- | --- |
| Public site | Home, About, Services, FAQ, Contact, Privacy, Terms |
| Admissions | Enquiry form, reference tracking, applicant queue with search/filters/status updates, categories, document requirements |
| Appointments | Booking with live slots, capacity checks, cancellation, staff queue, appointment types, holidays |
| Fees | Categories, structures per year/course/semester, concessions/scholarships, assignment and installments |
| Payments | Offline payment recording (cash/UPI/card/cheque/bank), verification, audited receipt issuance |
| Receipts | Sequential numbering, itemised print view, cancellation with reason, configuration |
| Certificates | Types with fees/processing time, student requests, staff processing queue |
| Service requests | Enquiries/complaints, priorities, assignment, comments (public + internal), tracking |
| Student portal | Dashboard, profile, fees, payments, receipts, appointments, certificates, requests, notifications |
| Staff portals | Admissions, accounts, office and department dashboards |
| Administration | Institution profile, staff & roles, courses, departments, academic years, fee setup, announcements, audit logs, retention, health |
| Reports | Collections, outstanding dues, appointments, service requests, certificates; CSV export; charts |
| Security | RLS on every table, role guards, privilege-escalation trigger, audit log, no service-role key in the client |

Detailed checklists:

- [docs/feature-checklist.md](docs/feature-checklist.md)
- [docs/security-checklist.md](docs/security-checklist.md)

## Tech stack

- **React 19** + **TypeScript** (strict) + **Vite**
- **Tailwind CSS 3.4** with shadcn-style UI primitives and **Lucide** icons
- **React Router 7** with lazy-loaded routes
- **TanStack Query 5** for server state
- **React Hook Form** + **Zod 4** for forms and validation
- **Recharts** for dashboards
- **Sonner** for toasts
- **Supabase**: PostgreSQL, Auth, Row Level Security, RPC functions
- **Vitest** + Testing Library (unit), **Playwright** (E2E)

## Quick start

### Prerequisites

- Node.js **22 LTS or newer** (developed on Node 24) and npm 10+
- A Supabase project (free tier is fine) — or the Supabase CLI for local development

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from
**Supabase → Project Settings → API**. Use the **anon public** key only.

Without these variables the app starts and shows a clear configuration screen
instead of a blank page.

### 3. Apply the database schema

See [Database setup](#database-setup). The short version:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

Then load the reference data with `psql` (or paste `supabase/seed.sql` into the
SQL Editor):

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

### 4. Start the app

```bash
npm run dev
```

Open <http://localhost:5173>.

### 5. Create your administrator

Public sign-up can only create students, parents and applicants. Follow
[First administrator](#first-administrator) to promote the first staff account.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Public anon key (safe for browsers; RLS protects data) |
| `VITE_ONLINE_PAYMENTS_ENABLED` | No | Shows online-payment UI; defaults to `false` |
| `VITE_EMAIL_ENABLED` | No | Indicates email delivery is configured; defaults to `false` |

Rules:

- `VITE_*` values are **inlined into the browser bundle** at build time. Never
  put a service-role key, database password or gateway secret there.
- `.env` is ignored by Git; only `.env.example` is committed.
- Changing a variable requires restarting the dev server or redeploying.

## Database setup

### Migrations

Apply in order — **including `00004` and `00005`**, which harden roles and
reference numbers:

| File | Contents |
| --- | --- |
| `supabase/migrations/00001_initial_schema.sql` | Tables, indexes, constraints, reference numbers |
| `supabase/migrations/00002_functions_triggers.sql` | `handle_new_user`, `current_role`, payment verification, receipt numbering, appointment booking, audit helpers |
| `supabase/migrations/00003_rls_policies.sql` | RLS enablement and every read/write policy |
| `supabase/migrations/00004_role_guard.sql` | Blocks self-promotion, administrator→super-admin escalation, and self role/status changes |
| `supabase/migrations/00005_reference_numbers.sql` | Server-side, unguessable ENQ/CERT/SR reference numbers |
| `supabase/migrations/00006_initial_state_guards.sql` | Prevents self-service inserts from choosing workflow status/assignment |
| `supabase/migrations/00007_active_status_guards.sql` | Deactivated accounts lose role/staff/student authorisation immediately |

Using the CLI (recommended):

```bash
npm install --global supabase
supabase login
supabase init                       # keeps the existing supabase/migrations folder
supabase link --project-ref <ref>
supabase db push
```

Using the Dashboard: open **SQL Editor** and run each file in the order above.

Verify RLS is on for all tables:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;
```

### Seed data

`supabase/seed.sql` loads **reference data only** — institution settings,
academic years, departments, courses, admission categories, fee categories,
certificate types, service categories, document requirements and demo
appointment slots. It contains **no user accounts and no fabricated financial
transactions**.

```bash
# Local stack: applies migrations + seed.sql
supabase db reset

# Linked remote project
psql "$DATABASE_URL" -f supabase/seed.sql
```

Before using it in a non-development environment, edit the institution name,
contact details and academic year at the top of the file.

### Why no demo users?

Auth users cannot be seeded safely with SQL alone, and shipping shared demo
passwords would be a security risk. Create real accounts through the app
(students) or the Supabase dashboard (staff), then assign roles as described
below.

## First administrator

1. **Supabase Dashboard → Authentication → Users → Add user**. Create the
   account with a strong password (or invite by email).
2. **SQL Editor**:

   ```sql
   update public.user_profiles
   set role = 'super_admin', status = 'active'
   where email = 'admin@your-college.edu';
   ```

3. Sign in at `/staff/login`.
4. Create additional staff auth accounts the same way, then set their role and
   status in **Admin → Staff & User Manager**.

The role guard trigger allows this because SQL-editor sessions have no JWT. From
the browser, only a `super_admin` can grant `super_admin`, and nobody can change
their own role or status.

## Roles and permissions

| Role | Typical access |
| --- | --- |
| `super_admin` | Everything, including granting `super_admin` |
| `administrator` | Institution settings, staff, courses, fees, reports, audit logs (cannot create/modify `super_admin`) |
| `accountant` | Fees, payments, receipts, financial reports; read-only students/audit |
| `admission_officer` | Applicants, admissions, appointments, admission reports |
| `department_staff` | Own department's service requests, certificates and students |
| `head_of_department` | Department staff plus department-level updates |
| `office_staff` | Office service requests, appointments, certificates, student lookup |
| `student` | Own profile, fees, payments, receipts, appointments, certificates, requests, notifications |
| `parent` | Read-only access to linked child's records |
| `applicant` | Own applicant/enquiry record and appointments |

The UI matrix lives in `src/permissions/matrix.ts`; enforcement lives in
`supabase/migrations/00003_rls_policies.sql` and the role guard in `00004`.
Navigation and route guards follow the same matrix, but **the database is the
authority**.

## Money, receipts and reporting rules

- All money is stored as **integer paise** (`amount_paise`). Conversion helpers
  live in `src/formatting/index.ts`; floating-point arithmetic is never used for
  balances.
- An offline payment is recorded by finance staff, then **verified** via
  `verify_payment_and_issue_receipt`, which issues the receipt and number in one
  transaction.
- Receipt numbers are generated by `generate_receipt_number` with a unique
  constraint; the client cannot supply or guess a number.
- Cancelling a receipt requires a reason and writes an audit entry; cancelled
  receipts remain visible and are excluded from collection totals.
- Reports query real rows. Empty ranges show empty states, never invented
  numbers.
- `process_gateway_payment` can only run as `service_role` (server-side). No
  gateway integration ships in this repository, so online payments stay off.

## Testing

### Unit tests (Vitest)

```bash
npm test              # single run
npm run test:watch    # watch mode
```

Coverage includes:

- money formatting and paise/rupee conversion
- amount-in-words for receipts
- date/time/text formatting
- Zod schemas (registration role restriction, consent, amounts, lengths)
- permission matrix invariants
- RFC 4180 CSV escaping

### End-to-end tests (Playwright)

```bash
npx playwright install chromium
npm run test:e2e
```

`playwright.config.ts` starts the Vite dev server automatically. Without
Supabase credentials the shell tests run and the data-backed tests are skipped
with an explicit reason. To test a deployed environment:

```bash
$env:E2E_BASE_URL = "https://your-app.example.com"
npm run test:e2e
```

### Static checks

```bash
npm run typecheck     # strict TypeScript build
npm run lint          # oxlint
npm run build         # typecheck + production bundle
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Force a full TypeScript build |
| `npm run lint` | Run oxlint |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:e2e` | Playwright end-to-end tests |
| `npm run test:e2e:ui` | Playwright interactive UI |

## Project structure

```
.
├─ src/
│  ├─ App.tsx                  # routes and lazy imports
│  ├─ main.tsx                 # config gate + React root
│  ├─ components/
│  │  ├─ layout/               # shells, sidebar, guards
│  │  └─ ui/                   # button, card, dialog, table primitives…
│  ├─ features/
│  │  ├─ public/               # marketing pages
│  │  ├─ auth/                 # login, register, reset, context
│  │  ├─ admissions/           # enquiry + applicant dashboard
│  │  ├─ appointments/         # booking + student appointments
│  │  ├─ students/             # student portal pages
│  │  ├─ fees/                 # accounts dashboard + fee setup
│  │  ├─ payments/             # payment recording
│  │  ├─ receipts/             # receipt view/print
│  │  ├─ certificates/         # certificate processing
│  │  ├─ service-requests/     # office queue + tracking
│  │  ├─ departments/          # department dashboard
│  │  ├─ reports/              # reports & CSV exports
│  │  ├─ administration/       # admin configuration pages
│  │  └─ notifications/
│  ├─ services/                # all Supabase queries/RPC calls
│  ├─ lib/supabase/            # client + configuration check
│  ├─ permissions/             # UI permission matrix
│  ├─ validation/              # Zod schemas
│  ├─ formatting/              # money/date/text helpers
│  ├─ utils/                   # CSV, misc
│  ├─ hooks/
│  ├─ types/
│  └─ router/
├─ supabase/
│  ├─ migrations/              # schema, functions, RLS, role guard
│  └─ seed.sql                 # reference data only
├─ tests/
│  ├─ unit/                    # Vitest
│  └─ e2e/                     # Playwright
├─ docs/                       # feature/security checklists, deployment
├─ vercel.json                 # SPA rewrite + build settings
├─ netlify.toml                # SPA rewrite + build settings
└─ public/_redirects           # Netlify SPA fallback
```

## Deployment

The app is a static SPA and can be hosted free on Vercel or Netlify, with
Supabase as the backend. Step-by-step instructions (including auth redirect
URLs, first-admin bootstrap, post-deploy RLS verification and free-tier limits)
are in **[docs/deployment.md](docs/deployment.md)**.

Minimum checklist:

1. Apply all seven migrations to the production Supabase project.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host.
3. Build command `npm run build`, output directory `dist`.
4. Add the deployed domain to Supabase Auth redirect URLs.
5. Create the first administrator via the dashboard.
6. Run the post-deploy verification list.

## Scope and limitations

Deliberately **not** implemented, and documented so nobody mistakes them for
working features:

- **Online payments** — the secure server RPC exists, but no gateway or webhook
  Edge Function is included. Offline payment recording is fully functional.
  Keep `VITE_ONLINE_PAYMENTS_ENABLED=false` unless you add one.
- **Email/SMS delivery** — in-app notifications are real; outbound email/SMS
  requires a provider. Auth emails need SMTP configured in Supabase.
- **Document uploads** — `uploaded_documents` and its RLS exist, but there is no
  Storage bucket or upload UI yet. See the deployment guide to add one.
- **Server-rendered PDFs** — receipts print through the browser print dialog.
- **Refund workflow** — the `refunds` table and receipt cancellation exist;
  refund approval is a manual finance process.
- **Academic modules** — attendance, timetable, examinations, results and ID
  cards are outside this portal's scope.
- **Multi-tenancy** — one institution per deployment.

## Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| “CollegeDesk is not configured” screen | `.env` missing or dev server not restarted after editing it |
| `permission denied for table …` | Migrations not applied, or RLS policy missing for that role. Re-run `00003`. |
| Sign-up succeeds but sign-in fails | Email confirmation is enabled in Supabase Auth; confirm the address or disable confirmation for testing |
| Password reset link goes to `localhost` | Add the deployed domain to Supabase Auth → URL Configuration |
| Admin menu missing after promotion | Sign out and back in; the profile role is cached in the auth context |
| `new row violates row-level security policy` when recording a payment | The account is not `accountant`/`administrator`/`super_admin`, or the payment/student IDs do not belong to the active branch |
| Chart/report is empty | The date range has no rows, or RLS filters them for your role — the UI does not invent data |
| 404 on refresh in production | SPA rewrite missing; keep `vercel.json`, `netlify.toml` or `public/_redirects` |
| Supabase project paused | Free projects pause after inactivity; restore it in the dashboard |

## Documentation

- [Feature checklist](docs/feature-checklist.md)
- [Security checklist](docs/security-checklist.md)
- [Deployment guide](docs/deployment.md)

## License

Proprietary — adapt for your institution. Add a license file before distributing
publicly.
#   c o l l e g e - d e s k  
 