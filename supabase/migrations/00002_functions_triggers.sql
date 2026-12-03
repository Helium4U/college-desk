-- ============================================================================
-- CollegeDesk — Functions, triggers & secure RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper: set updated_at automatically
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'user_profiles','students','applicants','appointments','student_fee_assignments',
    'payments','certificate_requests','service_requests','notification_preferences'
  ]
  loop
    execute format(
      'drop trigger if exists trg_%1$s_updated on public.%1$s; create trigger trg_%1$s_updated before update on public.%1$s for each row execute function public.set_updated_at();',
      t
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- Helper: current role / student id / department id
-- These are SECURITY DEFINER so RLS policies can read user_profiles safely.
-- ----------------------------------------------------------------------------
create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.user_profiles where id = auth.uid();
$$;

create or replace function public.current_status()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select status from public.user_profiles where id = auth.uid();
$$;

create or replace function public.current_student_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select student_id from public.user_profiles where id = auth.uid();
$$;

create or replace function public.current_department_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select department_id from public.staff_assignments where staff_id = auth.uid() order by is_primary desc limit 1;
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
     from public.user_profiles where id = auth.uid()),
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
    (select role in ('super_admin','administrator') from public.user_profiles where id = auth.uid()),
    false
  );
$$;

create or replace function public.has_role(roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role = any(roles) from public.user_profiles where id = auth.uid() and status = 'active'),
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- New user trigger: create profile from auth metadata, restricted roles only
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'student');
  -- Never allow public signup to create privileged roles.
  if requested_role not in ('student','parent','applicant') then
    safe_role := 'student';
  else
    safe_role := requested_role;
  end if;

  insert into public.user_profiles (id, email, full_name, phone, role, status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone',
    safe_role,
    'active'
  )
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id) values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- Audit helper: record an admin action
-- ----------------------------------------------------------------------------
create or replace function public.write_audit(
  p_action text,
  p_resource_type text default null,
  p_resource_id uuid default null,
  p_details jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs (user_id, action, resource_type, resource_id, details)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, p_details);
end;
$$;

-- ----------------------------------------------------------------------------
-- Receipt number generator (safe under concurrency via row lock)
-- ----------------------------------------------------------------------------
create or replace function public.generate_receipt_number(p_academic_year text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prefix text;
  v_next bigint;
begin
  select receipt_prefix into v_prefix from public.institutions limit 1;
  v_prefix := coalesce(v_prefix, 'CD');

  insert into public.receipt_sequences (academic_year, prefix, last_number)
  values (p_academic_year, v_prefix, 0)
  on conflict (academic_year, prefix) do nothing;

  update public.receipt_sequences
     set last_number = last_number + 1, updated_at = now()
   where academic_year = p_academic_year and prefix = v_prefix
   returning last_number into v_next;

  return v_prefix || '/' || p_academic_year || '/' || lpad(v_next::text, 6, '0');
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: verify an offline payment and issue a receipt atomically.
-- Only accountants/admins may call. Idempotent on payment id.
-- The client can never mark a payment verified directly.
-- ----------------------------------------------------------------------------
create or replace function public.verify_payment_and_issue_receipt(p_payment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment record;
  v_assignment record;
  v_receipt_id uuid;
  v_receipt_number text;
  v_year text;
  v_remaining bigint;
begin
  if not public.has_role(array['accountant','administrator','super_admin']) then
    raise exception 'Not authorised to verify payments';
  end if;

  select * into v_payment from public.payments where id = p_payment_id for update;
  if not found then
    raise exception 'Payment not found';
  end if;

  -- Idempotency: already verified -> return existing receipt
  if v_payment.status = 'verified' and v_payment.receipt_id is not null then
    return jsonb_build_object('status','already_verified','receipt_id',v_payment.receipt_id);
  end if;

  if v_payment.status not in ('pending','failed') then
    raise exception 'Payment cannot be verified in status %', v_payment.status;
  end if;

  -- Update assignment paid amount if linked
  if v_payment.fee_assignment_id is not null then
    select * into v_assignment from public.student_fee_assignments
      where id = v_payment.fee_assignment_id for update;
    if found then
      v_remaining := greatest(v_assignment.amount_paise + v_assignment.adjustment_paise - v_assignment.paid_paise, 0);
      update public.student_fee_assignments
         set paid_paise = paid_paise + least(v_payment.amount_paise, v_remaining),
             status = case
               when paid_paise + least(v_payment.amount_paise, v_remaining) >= amount_paise + adjustment_paise then 'paid'
               when paid_paise + least(v_payment.amount_paise, v_remaining) > 0 then 'partial'
               else status
             end,
             updated_at = now()
       where id = v_assignment.id;
    end if;
  end if;

  -- Generate receipt number
  select coalesce(academic_year, to_char(now(),'YYYY-YY')) into v_year from public.institutions limit 1;
  v_receipt_number := public.generate_receipt_number(v_year);

  insert into public.receipts (receipt_number, payment_id, student_id, applicant_id, amount_paise, issued_by)
  values (v_receipt_number, v_payment.id, v_payment.student_id, v_payment.applicant_id, v_payment.amount_paise, auth.uid())
  returning id into v_receipt_id;

  update public.payments
     set status = 'verified', verified_by = auth.uid(), verified_at = now(),
         receipt_id = v_receipt_id, updated_at = now()
   where id = v_payment.id;

  insert into public.payment_events (payment_id, event_type, event_data, created_by)
  values (v_payment.id, 'verified', jsonb_build_object('receipt_id', v_receipt_id, 'receipt_number', v_receipt_number), auth.uid());

  perform public.write_audit('payment.verified','payment', v_payment.id,
    jsonb_build_object('receipt_number', v_receipt_number));

  -- Notify the student
  if v_payment.student_id is not null then
    insert into public.notifications (user_id, type, title, message, data)
    select s.user_id, 'payment_verified', 'Payment verified',
           'Your payment has been verified. Receipt: ' || v_receipt_number,
           jsonb_build_object('receipt_id', v_receipt_id, 'payment_id', v_payment.id)
    from public.students s where s.id = v_payment.student_id and s.user_id is not null;
  end if;

  return jsonb_build_object('status','verified','receipt_id',v_receipt_id,'receipt_number',v_receipt_number);
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: book an appointment slot atomically (prevents overbooking).
-- ----------------------------------------------------------------------------
create or replace function public.book_appointment(
  p_slot_id uuid,
  p_appointment_type_id uuid,
  p_applicant_id uuid default null,
  p_student_id uuid default null,
  p_department_id uuid default null,
  p_purpose text default null,
  p_remarks text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot record;
  v_number text;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  -- Owners may book for themselves; staff may book on behalf of anyone.
  if not (
    public.is_staff()
    or (p_student_id is not null and p_student_id = public.current_student_id())
    or (p_applicant_id is not null and p_applicant_id in
        (select id from public.applicants where user_id = auth.uid()))
  ) then
    raise exception 'Not authorised to book for this person';
  end if;

  select * into v_slot from public.appointment_slots where id = p_slot_id for update;
  if not found then
    raise exception 'Slot not found';
  end if;
  if not v_slot.is_available then
    raise exception 'Slot is not available';
  end if;
  if v_slot.booked_count >= v_slot.capacity then
    raise exception 'Slot is full';
  end if;

  update public.appointment_slots
     set booked_count = booked_count + 1,
         is_available = (booked_count + 1) < capacity
   where id = p_slot_id;

  v_number := 'APT-' || to_char(now(),'YYYYMMDD') || '-' || lpad((floor(random()*100000))::text, 5, '0');

  insert into public.appointments (
    appointment_number, applicant_id, student_id, appointment_type_id,
    appointment_slot_id, department_id, purpose, appointment_date, start_time,
    end_time, status, remarks
  ) values (
    v_number, p_applicant_id, p_student_id, p_appointment_type_id,
    p_slot_id, p_department_id, p_purpose, v_slot.date, v_slot.start_time,
    v_slot.end_time, 'pending', p_remarks
  ) returning id into v_id;

  perform public.write_audit('appointment.booked','appointment', v_id,
    jsonb_build_object('slot_id', p_slot_id, 'date', v_slot.date));

  return jsonb_build_object('status','booked','appointment_id',v_id,'appointment_number',v_number);
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: cancel an appointment (frees the slot)
-- ----------------------------------------------------------------------------
create or replace function public.cancel_appointment(p_appointment_id uuid, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_appt record;
begin
  select * into v_appt from public.appointments where id = p_appointment_id for update;
  if not found then raise exception 'Appointment not found'; end if;

  -- Owner or staff only
  if not (
    public.is_staff()
    or v_appt.student_id = public.current_student_id()
    or v_appt.applicant_id in (select id from public.applicants where user_id = auth.uid())
  ) then
    raise exception 'Not authorised';
  end if;

  if v_appt.status in ('completed','cancelled') then
    return jsonb_build_object('status','noop');
  end if;

  update public.appointments set status='cancelled', remarks = coalesce(p_reason, remarks), updated_at=now()
   where id = p_appointment_id;

  if v_appt.appointment_slot_id is not null then
    update public.appointment_slots
       set booked_count = greatest(booked_count - 1, 0), is_available = true
     where id = v_appt.appointment_slot_id;
  end if;

  perform public.write_audit('appointment.cancelled','appointment', p_appointment_id, jsonb_build_object('reason', p_reason));
  return jsonb_build_object('status','cancelled');
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: record an offline payment (accountant/admin only)
-- ----------------------------------------------------------------------------
create or replace function public.record_payment(
  p_student_id uuid,
  p_fee_assignment_id uuid,
  p_amount_paise bigint,
  p_mode text,
  p_reference_number text default null,
  p_paid_at timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_txn text;
begin
  if not public.has_role(array['accountant','administrator','super_admin']) then
    raise exception 'Not authorised to record payments';
  end if;
  if p_amount_paise is null or p_amount_paise <= 0 then
    raise exception 'Amount must be positive';
  end if;
  if p_mode not in ('cash','bank_transfer','upi','card','cheque','online','other') then
    raise exception 'Invalid payment mode';
  end if;

  v_txn := 'TXN-' || to_char(now(),'YYYYMMDDHH24MISS') || '-' || lpad((floor(random()*100000))::text,5,'0');

  insert into public.payments (transaction_id, student_id, fee_assignment_id, amount_paise, mode, reference_number, status, paid_at)
  values (v_txn, p_student_id, p_fee_assignment_id, p_amount_paise, p_mode, p_reference_number, 'pending', p_paid_at)
  returning id into v_id;

  insert into public.payment_events (payment_id, event_type, event_data, created_by)
  values (v_id, 'created', jsonb_build_object('amount_paise', p_amount_paise, 'mode', p_mode), auth.uid());

  perform public.write_audit('payment.recorded','payment', v_id, jsonb_build_object('amount_paise', p_amount_paise));

  return jsonb_build_object('payment_id', v_id, 'transaction_id', v_txn, 'status','pending');
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: cancel a receipt (authorised, audited, no deletion)
-- ----------------------------------------------------------------------------
create or replace function public.cancel_receipt(p_receipt_id uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_receipt record;
begin
  if not public.has_role(array['accountant','administrator','super_admin']) then
    raise exception 'Not authorised';
  end if;
  select * into v_receipt from public.receipts where id = p_receipt_id for update;
  if not found then raise exception 'Receipt not found'; end if;
  if v_receipt.is_cancelled then return jsonb_build_object('status','already_cancelled'); end if;

  update public.receipts set is_cancelled = true, cancelled_at = now(), cancelled_by = auth.uid(), reversal_reason = p_reason
   where id = p_receipt_id;

  update public.payments set status = 'reversed', updated_at = now() where id = v_receipt.payment_id;
  insert into public.payment_events (payment_id, event_type, event_data, created_by)
  values (v_receipt.payment_id, 'reversed', jsonb_build_object('reason', p_reason), auth.uid());

  perform public.write_audit('receipt.cancelled','receipt', p_receipt_id, jsonb_build_object('reason', p_reason));
  return jsonb_build_object('status','cancelled');
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: process an online gateway webhook (server-side only).
-- This intentionally requires a verified signature secret; see README.
-- The app never trusts a client "success" message.
-- ----------------------------------------------------------------------------
create or replace function public.process_gateway_payment(
  p_gateway_payment_id text,
  p_payment_id uuid,
  p_amount_paise bigint
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment record;
begin
  -- Only the server (service_role) may call this. The frontend must never be
  -- able to mark a payment successful on its own.
  if auth.role() is distinct from 'service_role' then
    raise exception 'This function may only be called by the server';
  end if;

  -- In production this should be called by an Edge Function that has already
  -- verified the gateway signature with a server-side secret. This function
  -- additionally verifies the amount matches the stored payment.
  select * into v_payment from public.payments where id = p_payment_id for update;
  if not found then raise exception 'Payment not found'; end if;
  if v_payment.amount_paise <> p_amount_paise then
    raise exception 'Amount mismatch';
  end if;

  update public.payments
     set gateway_payment_id = p_gateway_payment_id, status='verified', verified_at = now(), updated_at = now()
   where id = p_payment_id;

  insert into public.payment_events (payment_id, event_type, event_data)
  values (p_payment_id, 'verified', jsonb_build_object('gateway_payment_id', p_gateway_payment_id, 'source','gateway'));

  return jsonb_build_object('status','verified');
end;
$$;

-- ----------------------------------------------------------------------------
-- Secure RPC: generate the next reference number for certificates/requests
-- ----------------------------------------------------------------------------
create or replace function public.next_reference(prefix text)
returns text
language plpgsql
security definer
as $$
begin
  return prefix || '-' || to_char(now(),'YYYYMMDD') || '-' || lpad((floor(random()*1000000))::text, 6, '0');
end;
$$;
