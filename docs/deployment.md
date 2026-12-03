# Deployment Guide — CollegeDesk

CollegeDesk is a static React SPA backed entirely by Supabase. There is no
custom application server to operate: the browser talks to the Supabase REST
API with the public anon key, and PostgreSQL Row Level Security decides what
every request is allowed to read or write.

```
Browser (Vercel / Netlify)
   │  HTTPS + anon key (public)
   ▼
Supabase API  ──  PostgreSQL + RLS
   │
   ├── Auth (email + password)
   └── Storage (optional, not configured by default)
```

Because authorisation lives in the database, a deployment is only safe when the
migrations in `supabase/migrations/` have been applied to the target project.

---

## 1. Create the Supabase project

1. Create a project at <https://supabase.com/dashboard>.
2. Choose the region closest to your users (for India, `ap-south-1` / Mumbai).
3. Save the database password in your password manager.
4. From **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`

> Never copy the `service_role` key into the frontend or into a Vercel/Netlify
> environment variable. It is only for trusted server-side jobs (Edge Functions,
> scripts) and bypasses RLS.

## 2. Apply the database schema

### Option A — Supabase CLI (recommended)

```bash
npm install --global supabase
supabase login
supabase init                 # creates supabase/config.toml (keeps migrations)
supabase link --project-ref <your-project-ref>
supabase db push              # applies 00001, 00002, 00003 in order
```

Then load the reference seed data. With a local Supabase stack, `db reset`
applies migrations and `seed.sql` automatically:

```bash
supabase start
supabase db reset
```

For a linked remote project, load it with `psql` (connection string from
**Project Settings → Database**) or paste the file into the SQL Editor:

```bash
psql "$DATABASE_URL" -f supabase/seed.sql
```

### Option B — SQL Editor

Open **Dashboard → SQL Editor** and run the files in this exact order:

1. `supabase/migrations/00001_initial_schema.sql`
2. `supabase/migrations/00002_functions_triggers.sql`
3. `supabase/migrations/00003_rls_policies.sql`
4. `supabase/migrations/00004_role_guard.sql`
5. `supabase/migrations/00005_reference_numbers.sql`
6. `supabase/migrations/00006_initial_state_guards.sql`
7. `supabase/migrations/00007_active_status_guards.sql`
8. `supabase/seed.sql` (optional outside development)

Do not skip `00003` — without it, RLS is not configured and the app will return
permission errors (or, worse, expose rows).

Afterwards, verify that RLS is enabled:

```sql
select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
order by tablename;
```

Every application table must show `rowsecurity = true`.

## 3. Configure Supabase Auth

Dashboard → **Authentication**:

1. **Providers → Email**: enabled.
2. **Allow new users to sign up**: enabled only while admissions are open.
   Public sign-up can only create `student`, `parent` or `applicant` profiles;
   the database trigger downgrades any other requested role to `student`.
3. **URL Configuration**:
   - Site URL: `https://your-app.example.com`
   - Redirect URLs: `https://your-app.example.com/**`
   - Local development: add `http://localhost:5173/**`
4. **SMTP**: configure a provider if you want confirmation and reset emails
   delivered reliably. Supabase's default sender is rate-limited and unsuitable
   for production.
5. Optionally enable email confirmation. If enabled, users cannot sign in until
   they confirm their address.

## 4. Create the first administrator

Public registration can never create an administrator. Bootstrap the first one
manually and securely:

1. Dashboard → **Authentication → Users → Add user**.
   Create the account with a strong password (or invite the person by email).
2. Dashboard → **SQL Editor** → run:

   ```sql
   update public.user_profiles
   set role = 'super_admin', status = 'active'
   where email = 'admin@your-college.edu';
   ```

3. Sign in at `/staff/login`. The administrator can then promote other staff
   from **Admin → Staff & User Manager** (create the auth user first, then set
   the role and status).

Only `super_admin` and `administrator` can manage roles. `current_role()` reads
`user_profiles.role`, so the SQL editor (service role) is the correct place for
the initial promotion.

## 5. Deploy the frontend

Both Vercel and Netlify work on their free tiers. The repository already
contains `vercel.json`, `netlify.toml` and `public/_redirects`, so client-side
routes such as `/student/fees` resolve to `index.html` instead of a 404.

### Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. **Add New → Project → Import** the repository.
3. Framework preset: **Vite**.
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. **Environment Variables** (Production and Preview):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ONLINE_PAYMENTS_ENABLED=false` (unless a gateway is wired)
   - `VITE_EMAIL_ENABLED=false` (unless email delivery is configured)
5. Deploy, then add the generated domain to Supabase Auth redirect URLs.
6. Add your custom domain under **Settings → Domains** and update Auth URLs.

### Netlify

1. **Add new site → Import an existing project**.
2. Build command `npm run build`, publish directory `dist`.
3. **Site configuration → Environment variables**: add the same four variables.
4. Deploy, then update Supabase Auth redirect URLs with the Netlify domain.
5. Add a custom domain under **Domain management** (HTTPS is automatic).

### Environment variables are build-time

Vite inlines `VITE_*` values at build time. Changing a variable requires a new
deployment; it cannot be changed at runtime. Never place secrets in these
variables — they are visible in the shipped JavaScript.

## 6. Optional: enable document storage

The schema includes `uploaded_documents`, but no bucket is created by default
and the UI does not upload files yet. If you enable uploads:

1. Storage → **New bucket** → name `documents`, **private**.
2. Add policies that let students read/write only their own folder and staff
   read all. Example (adapt to your path convention):

   ```sql
   -- Path convention: <user_id>/<file>
   create policy "documents_owner_read" on storage.objects for select
     using (bucket_id = 'documents' and owner = auth.uid());

   create policy "documents_owner_insert" on storage.objects for insert
     with check (bucket_id = 'documents' and owner = auth.uid());

   create policy "documents_staff_read" on storage.objects for select
     using (bucket_id = 'documents' and public.is_staff());
   ```

3. Keep the bucket private; serve downloads through signed URLs.

## 7. Optional: payment gateway

Online payments are disabled by default. To enable them:

1. Create a Supabase Edge Function (e.g. `payment-webhook`) that:
   - verifies the gateway signature with a server-side secret,
   - calls `process_gateway_payment(...)` as `service_role`,
   - never trusts amounts or statuses supplied by the browser.
2. Store the gateway secret with `supabase secrets set GATEWAY_SECRET=...`.
3. Set `VITE_ONLINE_PAYMENTS_ENABLED=true` only for the checkout UI.
4. Reconcile gateway settlements with the `payments` table daily.

The `process_gateway_payment` RPC raises an exception unless it is called with
the `service_role`, so a compromised frontend still cannot mark a payment paid.

## 8. Post-deploy verification

Run these checks against the deployed URL:

- [ ] `/` loads over HTTPS and shows the public site.
- [ ] `/admission` submits an enquiry and returns a reference number.
- [ ] `/track` finds the new reference.
- [ ] `/student/register` creates a student account; the profile has role `student`.
- [ ] A student can read their own fees but receives an empty/denied result for
      another student's data (verify with two accounts).
- [ ] `/staff/login` with the bootstrap admin opens the administrator dashboard.
- [ ] Admin can promote a staff user; that user sees the correct navigation.
- [ ] A teacher/office account cannot open `/admin/*` (redirected to
      `/unauthorized`).
- [ ] Recording an offline payment issues a receipt; the receipt number is
      sequential and the total appears in reports.
- [ ] Cancelling a receipt requires a reason and appears in the audit log.
- [ ] CSV exports open correctly in Excel (commas/quotes escaped).
- [ ] Browser refresh on `/student/fees` returns the app, not a 404.
- [ ] `view-source` / bundle search contains no `service_role` key.

### Negative RLS test

Use the REST API with a real student access token and try to read the `payments`
table without a filter. RLS should return only that student's rows (never the
full table):

```bash
curl "https://<project>.supabase.co/rest/v1/payments?select=*" \
  -H "apikey: <anon-key>" \
  -H "Authorization: Bearer <student-access-token>"
```

Repeat with an anonymous key only: the result must be an empty array or a
permission error, never another user's data.

## 9. Operations

- **Backups**: free-tier projects do not include point-in-time recovery.
  Schedule `pg_dump` (or upgrade) and store encrypted copies off-site. Test a
  restore into a staging project before relying on it.
- **Inactive projects**: Supabase pauses free projects after about a week
  without activity; the app will show errors until the project is resumed.
- **Migrations**: add a new numbered file under `supabase/migrations/`, test on
  staging, then `supabase db push`. Never edit an applied migration.
- **Monitoring**: enable Auth rate-limit notices, watch API 5xx rates and
  database disk usage. Review `/admin/audit-logs` periodically.
- **Dependencies**: run `npm audit` and update patch versions monthly.
- **Staging**: use a second Supabase project and a Vercel/Netlify preview
  deployment with its own environment variables.

## 10. Free-tier expectations

Suitable for a small college office, not for high-volume public traffic:

| Service | Free-tier constraint |
| --- | --- |
| Supabase | ~500 MB database, 1 GB storage, project pauses after inactivity |
| Vercel | Personal hobby plan, 100 GB bandwidth/month |
| Netlify | 100 GB bandwidth/month, 300 build minutes/month |

Check current limits before launch; they change over time.
