/*
 * Certificate requests service.
 */

import { supabase } from '@/lib/supabase';
import type { CertificateType, CertificateRequest } from '@/types';
import type { CertificateRequestInput } from '@/validation';

/** Server-generated reference (see migration 00005). */
async function nextReference(prefix: string): Promise<{ reference: string | null; error: string | null }> {
  const { data, error } = await supabase.rpc('next_reference', { prefix });
  if (error) return { reference: null, error: error.message };
  if (typeof data !== 'string' || !data) {
    return { reference: null, error: 'Could not generate a request number' };
  }
  return { reference: data, error: null };
}

export async function listCertificateTypes(): Promise<{ data: CertificateType[]; error: string | null }> {
  const { data, error } = await supabase
    .from('certificate_types')
    .select('*')
    .eq('is_active', true)
    .order('name');
  return { data: (data ?? []) as CertificateType[], error: error ? error.message : null };
}

export async function submitCertificateRequest(
  studentId: string,
  input: CertificateRequestInput,
): Promise<{ error: string | null; requestNumber?: string }> {
  const { reference: requestNumber, error: refError } = await nextReference('CERT');
  if (refError || !requestNumber) return { error: refError ?? 'Could not generate a request number' };
  const { error } = await supabase.from('certificate_requests').insert({
    request_number: requestNumber,
    student_id: studentId,
    certificate_type_id: input.certificate_type_id,
    purpose: input.purpose || null,
    required_by_date: input.required_by_date || null,
    delivery_preference: input.delivery_preference,
    status: 'submitted',
  });
  if (error) return { error: error.message };
  return { error: null, requestNumber };
}

export async function getStudentCertificateRequests(studentId: string): Promise<{ data: CertificateRequest[]; error: string | null }> {
  const { data, error } = await supabase
    .from('certificate_requests')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as CertificateRequest[], error: error ? error.message : null };
}

export async function listCertificateRequests(params: {
  status?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: CertificateRequest[]; total: number; error: string | null }> {
  const { status, page = 1, pageSize = 20 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabase.from('certificate_requests').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  query = query.order('created_at', { ascending: false }).range(from, to);
  const { data, count, error } = await query;
  return { data: (data ?? []) as CertificateRequest[], total: count ?? 0, error: error ? error.message : null };
}

export async function updateCertificateStatus(
  id: string,
  status: string,
  visibleRemarks?: string,
): Promise<{ error: string | null }> {
  const updates: Record<string, unknown> = { status };
  if (visibleRemarks !== undefined) updates.student_visible_remarks = visibleRemarks;
  if (status === 'completed') updates.completion_date = new Date().toISOString().slice(0, 10);
  const { error } = await supabase.from('certificate_requests').update(updates).eq('id', id);
  return { error: error ? error.message : null };
}
