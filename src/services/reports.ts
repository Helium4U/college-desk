/*
 * Reports service — collections, appointments, service requests, etc.
 * All exports must be filtered server-side according to authorization (RLS).
 */

import { supabase } from '@/lib/supabase';

export interface CollectionRow {
  receipt_number: string;
  issued_at: string;
  amount_paise: number;
  student_id: string | null;
  mode: string;
  status: string;
  is_cancelled: boolean;
}

export async function getCollectionReport(params: {
  fromDate?: string;
  toDate?: string;
}): Promise<{ data: CollectionRow[]; error: string | null }> {
  let query = supabase
    .from('receipts')
    .select('receipt_number, issued_at, amount_paise, student_id, is_cancelled, payments(mode, status)')
    .order('issued_at', { ascending: false });
  if (params.fromDate) query = query.gte('issued_at', params.fromDate);
  if (params.toDate) query = query.lte('issued_at', params.toDate);
  const { data, error } = await query;
  if (error) return { data: [], error: error.message };
  const rows = (data ?? []).map((r) => {
    const payment = r.payments as unknown as { mode?: string; status?: string } | null;
    return {
      receipt_number: r.receipt_number,
      issued_at: r.issued_at,
      amount_paise: r.amount_paise,
      student_id: r.student_id,
      mode: payment?.mode ?? '-',
      status: payment?.status ?? '-',
      is_cancelled: r.is_cancelled,
    };
  });
  return { data: rows, error: null };
}

export async function getAppointmentReport(params: {
  fromDate?: string;
  toDate?: string;
}): Promise<{ data: { appointment_number: string; appointment_date: string; status: string; purpose: string | null }[]; error: string | null }> {
  let query = supabase
    .from('appointments')
    .select('appointment_number, appointment_date, status, purpose')
    .order('appointment_date', { ascending: false });
  if (params.fromDate) query = query.gte('appointment_date', params.fromDate);
  if (params.toDate) query = query.lte('appointment_date', params.toDate);
  const { data, error } = await query;
  return { data: (data ?? []) as { appointment_number: string; appointment_date: string; status: string; purpose: string | null }[], error: error ? error.message : null };
}

export async function getServiceRequestReport(): Promise<{
  data: { reference_number: string; subject: string; status: string; priority: string; created_at: string }[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('service_requests')
    .select('reference_number, subject, status, priority, created_at')
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as { reference_number: string; subject: string; status: string; priority: string; created_at: string }[], error: error ? error.message : null };
}

export async function getCertificateReport(): Promise<{
  data: { request_number: string; status: string; application_date: string; completion_date: string | null }[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('certificate_requests')
    .select('request_number, status, application_date, completion_date')
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as { request_number: string; status: string; application_date: string; completion_date: string | null }[], error: error ? error.message : null };
}

export async function getOutstandingDuesReport(): Promise<{
  data: { student_id: string; total_paise: number; paid_paise: number; adjustment_paise: number; status: string }[];
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('student_fee_assignments')
    .select('student_id, amount_paise, paid_paise, adjustment_paise, status')
    .in('status', ['pending', 'partial', 'overdue']);
  if (error) return { data: [], error: error.message };
  return {
    data: (data ?? []).map((r) => ({
      student_id: r.student_id,
      total_paise: r.amount_paise,
      paid_paise: r.paid_paise,
      adjustment_paise: r.adjustment_paise,
      status: r.status,
    })),
    error: null,
  };
}
