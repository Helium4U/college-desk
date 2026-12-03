/*
 * Dashboard statistics service. All figures come from real database queries.
 */

import { supabase } from '@/lib/supabase';

export interface AdminDashboardStats {
  activeStudents: number;
  totalApplicants: number;
  todayAppointments: number;
  pendingServiceRequests: number;
  pendingCertificates: number;
  totalCollectionsPaise: number;
  pendingPaymentsCount: number;
}

export async function getAdminDashboardStats(): Promise<{ data: AdminDashboardStats; error: string | null }> {
  const today = new Date().toISOString().slice(0, 10);

  const [studentsRes, applicantsRes, apptRes, srRes, certRes, payRes] = await Promise.all([
    supabase.from('students').select('*', { count: 'exact', head: true }).eq('status', 'active'),
    supabase.from('applicants').select('*', { count: 'exact', head: true }),
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('appointment_date', today),
    supabase.from('service_requests').select('*', { count: 'exact', head: true }).in('status', ['submitted', 'assigned', 'under_review', 'in_progress', 'waiting_for_student']),
    supabase.from('certificate_requests').select('*', { count: 'exact', head: true }).in('status', ['submitted', 'under_review', 'additional_info_required', 'approved', 'processing']),
    supabase.from('payments').select('amount_paise, status'),
  ]);

  let totalCollectionsPaise = 0;
  let pendingPaymentsCount = 0;
  for (const p of payRes.data ?? []) {
    if (p.status === 'verified') totalCollectionsPaise += p.amount_paise ?? 0;
    if (p.status === 'pending') pendingPaymentsCount++;
  }

  return {
    data: {
      activeStudents: studentsRes.count ?? 0,
      totalApplicants: applicantsRes.count ?? 0,
      todayAppointments: apptRes.count ?? 0,
      pendingServiceRequests: srRes.count ?? 0,
      pendingCertificates: certRes.count ?? 0,
      totalCollectionsPaise,
      pendingPaymentsCount,
    },
    error: null,
  };
}

export interface StudentDashboardStats {
  upcomingAppointments: number;
  pendingCertificates: number;
  openServiceRequests: number;
  totalFeePaise: number;
  paidFeePaise: number;
  outstandingPaise: number;
  unreadNotifications: number;
}

export async function getStudentDashboardStats(
  studentId: string,
  userId: string,
): Promise<{ data: StudentDashboardStats; error: string | null }> {
  const today = new Date().toISOString().slice(0, 10);

  const [apptRes, certRes, srRes, feeRes, notifRes] = await Promise.all([
    supabase.from('appointments').select('*', { count: 'exact', head: true }).eq('student_id', studentId).gte('appointment_date', today).in('status', ['pending', 'confirmed']),
    supabase.from('certificate_requests').select('*', { count: 'exact', head: true }).eq('student_id', studentId).in('status', ['submitted', 'under_review', 'additional_info_required', 'approved', 'processing', 'ready_for_collection']),
    supabase.from('service_requests').select('*', { count: 'exact', head: true }).eq('requester_id', userId).in('status', ['submitted', 'assigned', 'under_review', 'in_progress', 'waiting_for_student', 'reopened']),
    supabase.from('student_fee_assignments').select('amount_paise, paid_paise, adjustment_paise').eq('student_id', studentId),
    supabase.from('notifications').select('*', { count: 'exact', head: true }).eq('user_id', userId).eq('is_read', false),
  ]);

  let totalFeePaise = 0;
  let paidFeePaise = 0;
  let adjustmentPaise = 0;
  for (const row of feeRes.data ?? []) {
    totalFeePaise += row.amount_paise ?? 0;
    paidFeePaise += row.paid_paise ?? 0;
    adjustmentPaise += row.adjustment_paise ?? 0;
  }

  return {
    data: {
      upcomingAppointments: apptRes.count ?? 0,
      pendingCertificates: certRes.count ?? 0,
      openServiceRequests: srRes.count ?? 0,
      totalFeePaise,
      paidFeePaise,
      outstandingPaise: Math.max(totalFeePaise + adjustmentPaise - paidFeePaise, 0),
      unreadNotifications: notifRes.count ?? 0,
    },
    error: null,
  };
}
