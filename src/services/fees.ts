/*
 * Fees & payments service. Financial amounts are integer paise.
 * Balance calculations are always done from authoritative server records.
 */

import { supabase } from '@/lib/supabase';
import type { FeeCategory, FeeStructure, Payment, Receipt } from '@/types';

export async function listFeeCategories(): Promise<{ data: FeeCategory[]; error: string | null }> {
  const { data, error } = await supabase.from('fee_categories').select('*').order('sort_order');
  return { data: (data ?? []) as FeeCategory[], error: error ? error.message : null };
}

export async function listFeeStructures(): Promise<{ data: FeeStructure[]; error: string | null }> {
  const { data, error } = await supabase
    .from('fee_structures')
    .select('*')
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as FeeStructure[], error: error ? error.message : null };
}

export async function createFeeStructure(input: {
  academic_year_id: string;
  course_id: string;
  semester?: string;
  student_category?: string;
  fee_category_id: string;
  amount_paise: number;
  due_date?: string;
  installments?: number;
  concession_paise?: number;
  scholarship_paise?: number;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('fee_structures').insert({
    academic_year_id: input.academic_year_id,
    course_id: input.course_id,
    semester: input.semester || null,
    student_category: input.student_category || null,
    fee_category_id: input.fee_category_id,
    amount_paise: input.amount_paise,
    due_date: input.due_date || null,
    installments: input.installments ?? 1,
    concession_paise: input.concession_paise ?? 0,
    scholarship_paise: input.scholarship_paise ?? 0,
  });
  return { error: error ? error.message : null };
}

export async function assignFeeToStudent(studentId: string, feeStructureId: string): Promise<{ error: string | null }> {
  // Read source structure to compute assigned amount
  const { data: structure, error: sErr } = await supabase
    .from('fee_structures')
    .select('amount_paise, concession_paise, scholarship_paise, due_date, installments')
    .eq('id', feeStructureId)
    .maybeSingle();
  if (sErr || !structure) return { error: sErr?.message ?? 'Fee structure not found' };

  const amount = structure.amount_paise;
  const { error } = await supabase.from('student_fee_assignments').insert({
    student_id: studentId,
    fee_structure_id: feeStructureId,
    amount_paise: amount,
    adjustment_paise: (structure.concession_paise ?? 0) + (structure.scholarship_paise ?? 0),
    due_date: structure.due_date,
    status: 'pending',
  });
  return { error: error ? error.message : null };
}

export async function recordOfflinePayment(input: {
  studentId: string;
  feeAssignmentId?: string | null;
  amountPaise: number;
  mode: 'cash' | 'bank_transfer' | 'upi' | 'card' | 'cheque' | 'online' | 'other';
  referenceNumber?: string;
  paidAt: string;
}): Promise<{ error: string | null; paymentId?: string }> {
  const { data, error } = await supabase.rpc('record_payment', {
    p_student_id: input.studentId,
    p_fee_assignment_id: input.feeAssignmentId ?? null,
    p_amount_paise: input.amountPaise,
    p_mode: input.mode,
    p_reference_number: input.referenceNumber ?? null,
    p_paid_at: input.paidAt,
  });
  if (error) return { error: error.message };
  const result = data as { payment_id?: string } | null;
  return { error: null, paymentId: result?.payment_id };
}

export async function verifyPayment(paymentId: string): Promise<{ error: string | null; receiptNumber?: string; receiptId?: string }> {
  const { data, error } = await supabase.rpc('verify_payment_and_issue_receipt', { p_payment_id: paymentId });
  if (error) return { error: error.message };
  const result = data as { receipt_number?: string; receipt_id?: string } | null;
  return { error: null, receiptNumber: result?.receipt_number, receiptId: result?.receipt_id };
}

export async function listPayments(params: {
  status?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: Payment[]; total: number; error: string | null }> {
  const { status, fromDate, toDate, page = 1, pageSize = 25 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabase.from('payments').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  if (fromDate) query = query.gte('created_at', fromDate);
  if (toDate) query = query.lte('created_at', toDate);
  query = query.order('created_at', { ascending: false }).range(from, to);
  const { data, count, error } = await query;
  return { data: (data ?? []) as Payment[], total: count ?? 0, error: error ? error.message : null };
}

export async function getStudentPayments(studentId: string): Promise<{ data: Payment[]; error: string | null }> {
  const { data, error } = await supabase
    .from('payments')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as Payment[], error: error ? error.message : null };
}

export async function getStudentReceipts(studentId: string): Promise<{ data: Receipt[]; error: string | null }> {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .eq('student_id', studentId)
    .order('issued_at', { ascending: false });
  return { data: (data ?? []) as Receipt[], error: error ? error.message : null };
}

export async function getReceiptById(id: string): Promise<{ data: Receipt | null; error: string | null }> {
  const { data, error } = await supabase.from('receipts').select('*').eq('id', id).maybeSingle();
  return { data: data as Receipt | null, error: error ? error.message : null };
}

export async function getCollectionsSummary(): Promise<{
  data: { todayPaise: number; totalPaise: number; pendingPaise: number; verifiedCount: number; failedCount: number };
  error: string | null;
}> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('payments')
    .select('amount_paise, status, created_at');
  if (error) {
    return { data: { todayPaise: 0, totalPaise: 0, pendingPaise: 0, verifiedCount: 0, failedCount: 0 }, error: error.message };
  }
  let todayPaise = 0;
  let totalPaise = 0;
  let pendingPaise = 0;
  let verifiedCount = 0;
  let failedCount = 0;
  for (const p of data ?? []) {
    if (p.status === 'verified') {
      totalPaise += p.amount_paise ?? 0;
      if (p.created_at?.startsWith(today)) todayPaise += p.amount_paise ?? 0;
      verifiedCount++;
    }
    if (p.status === 'pending') pendingPaise += p.amount_paise ?? 0;
    if (p.status === 'failed') failedCount++;
  }
  return { data: { todayPaise, totalPaise, pendingPaise, verifiedCount, failedCount }, error: null };
}

export async function cancelReceipt(receiptId: string, reason: string): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('cancel_receipt', { p_receipt_id: receiptId, p_reason: reason });
  return { error: error ? error.message : null };
}
