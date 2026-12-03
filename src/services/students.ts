/*
 * Students service — profile, dashboard data, fee ledger.
 */

import { supabase } from '@/lib/supabase';
import type { Student } from '@/types';

export async function getStudentByUserId(userId: string): Promise<{ data: Student | null; error: string | null }> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return { data: data as Student | null, error: error ? error.message : null };
}

export async function getStudentById(id: string): Promise<{ data: Student | null; error: string | null }> {
  const { data, error } = await supabase.from('students').select('*').eq('id', id).maybeSingle();
  return { data: data as Student | null, error: error ? error.message : null };
}

export async function listStudents(params: {
  search?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: Student[]; total: number; error: string | null }> {
  const { search, status, page = 1, pageSize = 20 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabase.from('students').select('*', { count: 'exact' });
  if (search) {
    query = query.or(`full_name.ilike.%${search}%,student_id.ilike.%${search}%,email.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  query = query.order('created_at', { ascending: false }).range(from, to);
  const { data, count, error } = await query;
  return { data: (data ?? []) as Student[], total: count ?? 0, error: error ? error.message : null };
}

export async function updateStudentProfile(
  id: string,
  updates: Partial<Pick<Student, 'phone' | 'address' | 'parent_name' | 'parent_phone' | 'email'>>,
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('students').update(updates).eq('id', id);
  return { error: error ? error.message : null };
}

export async function getStudentFeeSummary(studentId: string): Promise<{
  data: {
    totalPaise: number;
    paidPaise: number;
    adjustmentPaise: number;
    outstandingPaise: number;
    assignments: {
      id: string;
      amount_paise: number;
      paid_paise: number;
      adjustment_paise: number;
      due_date: string | null;
      status: string;
      fee_category: string;
    }[];
  };
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('student_fee_assignments')
    .select('id, amount_paise, paid_paise, adjustment_paise, due_date, status, fee_structures(fee_categories(name))')
    .eq('student_id', studentId);

  if (error) {
    return {
      data: { totalPaise: 0, paidPaise: 0, adjustmentPaise: 0, outstandingPaise: 0, assignments: [] },
      error: error.message,
    };
  }

  let totalPaise = 0;
  let paidPaise = 0;
  let adjustmentPaise = 0;
  const assignments = (data ?? []).map((row) => {
    const feeStructure = row.fee_structures as unknown as { fee_categories?: { name?: string } } | null;
    totalPaise += row.amount_paise ?? 0;
    paidPaise += row.paid_paise ?? 0;
    adjustmentPaise += row.adjustment_paise ?? 0;
    return {
      id: row.id,
      amount_paise: row.amount_paise ?? 0,
      paid_paise: row.paid_paise ?? 0,
      adjustment_paise: row.adjustment_paise ?? 0,
      due_date: row.due_date,
      status: row.status,
      fee_category: feeStructure?.fee_categories?.name ?? 'Fee',
    };
  });

  const outstandingPaise = Math.max(totalPaise + adjustmentPaise - paidPaise, 0);

  return {
    data: { totalPaise, paidPaise, adjustmentPaise, outstandingPaise, assignments },
    error: null,
  };
}
