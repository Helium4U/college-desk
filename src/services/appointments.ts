/*
 * Appointments service — types, slots, booking (via atomic RPC), cancellation.
 */

import { supabase } from '@/lib/supabase';
import type { AppointmentType, Appointment, AppointmentSlot } from '@/types';

export async function listAppointmentTypes(): Promise<{ data: AppointmentType[]; error: string | null }> {
  const { data, error } = await supabase
    .from('appointment_types')
    .select('*')
    .eq('is_active', true)
    .order('name');
  return { data: (data ?? []) as AppointmentType[], error: error ? error.message : null };
}

export async function listAvailableSlots(
  appointmentTypeId: string,
  fromDate: string,
  toDate: string,
): Promise<{ data: AppointmentSlot[]; error: string | null }> {
  const { data, error } = await supabase
    .from('appointment_slots')
    .select('*')
    .eq('appointment_type_id', appointmentTypeId)
    .eq('is_available', true)
    .gte('date', fromDate)
    .lte('date', toDate)
    .order('date')
    .order('start_time');
  return { data: (data ?? []) as AppointmentSlot[], error: error ? error.message : null };
}

export async function bookAppointment(input: {
  slotId: string;
  appointmentTypeId: string;
  applicantId?: string | null;
  studentId?: string | null;
  departmentId?: string | null;
  purpose?: string | null;
  remarks?: string | null;
}): Promise<{ error: string | null; appointmentId?: string; appointmentNumber?: string }> {
  const { data, error } = await supabase.rpc('book_appointment', {
    p_slot_id: input.slotId,
    p_appointment_type_id: input.appointmentTypeId,
    p_applicant_id: input.applicantId ?? null,
    p_student_id: input.studentId ?? null,
    p_department_id: input.departmentId ?? null,
    p_purpose: input.purpose ?? null,
    p_remarks: input.remarks ?? null,
  });
  if (error) return { error: error.message };
  const result = data as { appointment_id?: string; appointment_number?: string } | null;
  return { error: null, appointmentId: result?.appointment_id, appointmentNumber: result?.appointment_number };
}

export async function cancelAppointment(id: string, reason?: string): Promise<{ error: string | null }> {
  const { error } = await supabase.rpc('cancel_appointment', { p_appointment_id: id, p_reason: reason ?? null });
  return { error: error ? error.message : null };
}

export async function updateAppointmentStatus(id: string, status: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('appointments')
    .update({ status, completed_at: status === 'completed' ? new Date().toISOString() : null })
    .eq('id', id);
  return { error: error ? error.message : null };
}

export async function getStudentAppointments(studentId: string): Promise<{ data: Appointment[]; error: string | null }> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('student_id', studentId)
    .order('appointment_date', { ascending: false });
  return { data: (data ?? []) as Appointment[], error: error ? error.message : null };
}

export async function getApplicantAppointments(applicantId: string): Promise<{ data: Appointment[]; error: string | null }> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('applicant_id', applicantId)
    .order('appointment_date', { ascending: false });
  return { data: (data ?? []) as Appointment[], error: error ? error.message : null };
}

export async function getTodayAppointments(): Promise<{ data: Appointment[]; error: string | null }> {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('appointment_date', today)
    .order('start_time');
  return { data: (data ?? []) as Appointment[], error: error ? error.message : null };
}
