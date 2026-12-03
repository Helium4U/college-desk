/*
 * Service requests (enquiries, complaints, general services) + comments.
 */

import { supabase } from '@/lib/supabase';
import type { ServiceCategory, ServiceRequest, ServiceRequestComment } from '@/types';
import type { ServiceRequestInput } from '@/validation';

/** Server-generated reference (see migration 00005). */
async function nextReference(prefix: string): Promise<{ reference: string | null; error: string | null }> {
  const { data, error } = await supabase.rpc('next_reference', { prefix });
  if (error) return { reference: null, error: error.message };
  if (typeof data !== 'string' || !data) {
    return { reference: null, error: 'Could not generate a reference number' };
  }
  return { reference: data, error: null };
}

export async function listServiceCategories(): Promise<{ data: ServiceCategory[]; error: string | null }> {
  const { data, error } = await supabase
    .from('service_categories')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');
  return { data: (data ?? []) as ServiceCategory[], error: error ? error.message : null };
}

export async function submitServiceRequest(
  requesterId: string,
  requesterType: 'student' | 'applicant' | 'parent' | 'staff',
  input: ServiceRequestInput,
): Promise<{ error: string | null; reference?: string }> {
  const { reference, error: refError } = await nextReference('SR');
  if (refError || !reference) return { error: refError ?? 'Could not generate a reference number' };
  const { error } = await supabase.from('service_requests').insert({
    reference_number: reference,
    requester_id: requesterId,
    requester_type: requesterType,
    service_category_id: input.service_category_id,
    subject: input.subject,
    description: input.description,
    priority: input.priority,
    status: 'submitted',
  });
  if (error) return { error: error.message };
  return { error: null, reference };
}

export async function getMyServiceRequests(userId: string): Promise<{ data: ServiceRequest[]; error: string | null }> {
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('requester_id', userId)
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as ServiceRequest[], error: error ? error.message : null };
}

export async function listServiceRequests(params: {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ data: ServiceRequest[]; total: number; error: string | null }> {
  const { status, priority, search, page = 1, pageSize = 20 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let query = supabase.from('service_requests').select('*', { count: 'exact' });
  if (status) query = query.eq('status', status);
  if (priority) query = query.eq('priority', priority);
  if (search) query = query.or(`subject.ilike.%${search}%,reference_number.ilike.%${search}%`);
  query = query.order('created_at', { ascending: false }).range(from, to);
  const { data, count, error } = await query;
  return { data: (data ?? []) as ServiceRequest[], total: count ?? 0, error: error ? error.message : null };
}

export async function getServiceRequestByReference(reference: string): Promise<{ data: ServiceRequest | null; error: string | null }> {
  const { data, error } = await supabase
    .from('service_requests')
    .select('*')
    .eq('reference_number', reference)
    .maybeSingle();
  return { data: data as ServiceRequest | null, error: error ? error.message : null };
}

export async function updateServiceRequest(
  id: string,
  updates: { status?: string; assigned_department_id?: string; assigned_staff_id?: string; resolution_notes?: string },
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('service_requests').update(updates).eq('id', id);
  return { error: error ? error.message : null };
}

export async function getServiceRequestComments(requestId: string): Promise<{ data: ServiceRequestComment[]; error: string | null }> {
  const { data, error } = await supabase
    .from('service_request_comments')
    .select('*')
    .eq('service_request_id', requestId)
    .order('created_at');
  return { data: (data ?? []) as ServiceRequestComment[], error: error ? error.message : null };
}

export async function addServiceRequestComment(input: {
  requestId: string;
  comment: string;
  isInternal: boolean;
  authorType: 'staff' | 'student' | 'applicant' | 'parent';
}): Promise<{ error: string | null }> {
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: 'Authentication required' };
  const { error } = await supabase.from('service_request_comments').insert({
    service_request_id: input.requestId,
    author_id: auth.user.id,
    author_type: input.authorType,
    comment: input.comment,
    is_internal: input.isInternal,
  });
  return { error: error ? error.message : null };
}
