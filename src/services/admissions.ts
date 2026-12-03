/*
 * Admissions service — enquiries, applicants, categories, workflow.
 */

import { supabase } from '@/lib/supabase';
import type { AdmissionEnquiryInput } from '@/validation';
import type { Applicant, AdmissionCategory } from '@/types';

/**
 * Obtain a server-generated, collision-safe reference number.
 * The counter lives in PostgreSQL; the browser never invents references.
 */
async function nextReference(prefix: string): Promise<{ reference: string | null; error: string | null }> {
  const { data, error } = await supabase.rpc('next_reference', { prefix });
  if (error) return { reference: null, error: error.message };
  if (typeof data !== 'string' || !data) {
    return { reference: null, error: 'Could not generate a reference number' };
  }
  return { reference: data, error: null };
}

export async function submitAdmissionEnquiry(
  input: AdmissionEnquiryInput,
): Promise<{ error: string | null; reference?: string }> {
  const { reference, error: refError } = await nextReference('ENQ');
  if (refError || !reference) return { error: refError ?? 'Could not generate a reference number' };

  // Derive role/user if logged in
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id ?? null;

  const { error } = await supabase.from('applicants').insert({
    user_id: userId,
    reference_number: reference,
    full_name: input.full_name,
    mobile: input.mobile,
    email: input.email || null,
    parent_name: input.parent_name || null,
    parent_phone: input.parent_phone || null,
    course_id: input.course_id || null,
    admission_category: input.admission_category,
    entrance_exam: input.entrance_exam || null,
    entrance_rank: input.entrance_rank || null,
    previous_qualification: input.previous_qualification || null,
    passing_year: input.passing_year ?? null,
    enquiry_source: input.enquiry_source || null,
    preferred_appointment_date: input.preferred_appointment_date || null,
    description: input.description || null,
  });

  if (error) {
    return { error: error.message };
  }

  return { error: null, reference };
}

export async function listApplicants(params: {
  search?: string;
  status?: string;
  category?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}): Promise<{ data: Applicant[]; total: number; error: string | null }> {
  const { search, status, category, page = 1, pageSize = 20, sortBy = 'created_at', sortOrder = 'desc' } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('applicants')
    .select('*', { count: 'exact' });

  if (search) {
    query = query.or(`full_name.ilike.%${search}%,mobile.ilike.%${search}%,reference_number.ilike.%${search}%`);
  }
  if (status) query = query.eq('status', status);
  if (category) query = query.eq('admission_category', category);

  query = query.order(sortBy, { ascending: sortOrder === 'asc' }).range(from, to);

  const { data, count, error } = await query;
  return { data: (data ?? []) as Applicant[], total: count ?? 0, error: error ? error.message : null };
}

export async function getApplicant(id: string): Promise<{ data: Applicant | null; error: string | null }> {
  const { data, error } = await supabase.from('applicants').select('*').eq('id', id).maybeSingle();
  return { data: data as Applicant | null, error: error ? error.message : null };
}

export async function updateApplicantStatus(id: string, status: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('applicants').update({ status }).eq('id', id);
  return { error: error ? error.message : null };
}

export async function assignApplicant(id: string, staffId: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('applicants').update({ assigned_to: staffId }).eq('id', id);
  return { error: error ? error.message : null };
}

export async function listAdmissionCategories(): Promise<{ data: AdmissionCategory[]; error: string | null }> {
  const { data, error } = await supabase
    .from('admission_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return { data: (data ?? []) as AdmissionCategory[], error: error ? error.message : null };
}

export async function getAdmissionStats(): Promise<{
  data: { total: number; new: number; completed: number; byCategory: Record<string, number> };
  error: string | null;
}> {
  const { data, error } = await supabase.from('applicants').select('status, admission_category');
  if (error) return { data: { total: 0, new: 0, completed: 0, byCategory: {} }, error: error.message };

  const byCategory: Record<string, number> = {};
  let newCount = 0;
  let completed = 0;
  for (const row of data ?? []) {
    byCategory[row.admission_category ?? 'Unknown'] = (byCategory[row.admission_category ?? 'Unknown'] ?? 0) + 1;
    if (row.status === 'new') newCount++;
    if (row.status === 'completed' || row.status === 'closed') completed++;
  }
  return { data: { total: data?.length ?? 0, new: newCount, completed, byCategory }, error: null };
}
