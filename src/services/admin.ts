/*
 * Administration service — institution, courses, departments, academic years,
 * staff, audit logs, settings, reports.
 */

import { supabase } from '@/lib/supabase';
import type {
  Institution,
  Course,
  Department,
  AcademicYear,
  UserProfile,
  AuditLog,
  Announcement,
  Holiday,
} from '@/types';

export async function getInstitution(): Promise<{ data: Institution | null; error: string | null }> {
  const { data, error } = await supabase.from('institutions').select('*').limit(1).maybeSingle();
  return { data: data as Institution | null, error: error ? error.message : null };
}

export async function updateInstitution(id: string, updates: Partial<Institution>): Promise<{ error: string | null }> {
  const { error } = await supabase.from('institutions').update(updates).eq('id', id);
  return { error: error ? error.message : null };
}

export async function listDepartments(): Promise<{ data: Department[]; error: string | null }> {
  const { data, error } = await supabase.from('departments').select('*').order('name');
  return { data: (data ?? []) as Department[], error: error ? error.message : null };
}

export async function createDepartment(input: { name: string; code?: string }): Promise<{ error: string | null }> {
  const { error } = await supabase.from('departments').insert({ name: input.name, code: input.code || null });
  return { error: error ? error.message : null };
}

export async function listCourses(): Promise<{ data: Course[]; error: string | null }> {
  const { data, error } = await supabase.from('courses').select('*').order('name');
  return { data: (data ?? []) as Course[], error: error ? error.message : null };
}

export async function createCourse(input: { name: string; code?: string; department_id?: string }): Promise<{ error: string | null }> {
  const { error } = await supabase.from('courses').insert({
    name: input.name,
    code: input.code || null,
    department_id: input.department_id || null,
  });
  return { error: error ? error.message : null };
}

export async function listAcademicYears(): Promise<{ data: AcademicYear[]; error: string | null }> {
  const { data, error } = await supabase.from('academic_years').select('*').order('name');
  return { data: (data ?? []) as AcademicYear[], error: error ? error.message : null };
}

export async function listStaff(): Promise<{ data: UserProfile[]; error: string | null }> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .in('role', ['super_admin', 'administrator', 'accountant', 'admission_officer', 'department_staff', 'head_of_department', 'office_staff'])
    .order('created_at', { ascending: false });
  return { data: (data ?? []) as UserProfile[], error: error ? error.message : null };
}

export async function updateUserRole(userId: string, role: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('user_profiles').update({ role }).eq('id', userId);
  return { error: error ? error.message : null };
}

export async function updateUserStatus(userId: string, status: string): Promise<{ error: string | null }> {
  const { error } = await supabase.from('user_profiles').update({ status }).eq('id', userId);
  return { error: error ? error.message : null };
}

export async function listAuditLogs(params: { page?: number; pageSize?: number }): Promise<{ data: AuditLog[]; total: number; error: string | null }> {
  const { page = 1, pageSize = 50 } = params;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count, error } = await supabase
    .from('audit_logs')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  return { data: (data ?? []) as AuditLog[], total: count ?? 0, error: error ? error.message : null };
}

export async function listAnnouncements(): Promise<{ data: Announcement[]; error: string | null }> {
  const { data, error } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
  return { data: (data ?? []) as Announcement[], error: error ? error.message : null };
}

export async function createAnnouncement(input: { title: string; content?: string; audience: 'all' | 'students' | 'staff' | 'applicants'; published: boolean }): Promise<{ error: string | null }> {
  const { error } = await supabase.from('announcements').insert({
    title: input.title,
    content: input.content || null,
    audience: input.audience,
    published: input.published,
    published_at: input.published ? new Date().toISOString() : null,
  });
  return { error: error ? error.message : null };
}

export async function listHolidays(): Promise<{ data: Holiday[]; error: string | null }> {
  const { data, error } = await supabase.from('holidays').select('*').order('date');
  return { data: (data ?? []) as Holiday[], error: error ? error.message : null };
}

export async function createHoliday(input: { name: string; date: string; is_recurring?: boolean }): Promise<{ error: string | null }> {
  const { error } = await supabase.from('holidays').insert({
    name: input.name,
    date: input.date,
    is_recurring: input.is_recurring ?? false,
  });
  return { error: error ? error.message : null };
}

export async function getSystemHealth(): Promise<{
  data: { database: boolean; auth: boolean; settings: number };
  error: string | null;
}> {
  const [dbRes, settingsRes, sessionRes] = await Promise.all([
    supabase.from('institutions').select('id', { count: 'exact', head: true }),
    supabase.from('institution_settings').select('*', { count: 'exact', head: true }),
    supabase.auth.getSession(),
  ]);
  return {
    data: {
      database: !dbRes.error,
      // A verified session is the only truthful indicator available to the
      // browser. We do not probe or claim Storage status because no storage
      // bucket is configured by default.
      auth: !sessionRes.error && Boolean(sessionRes.data.session),
      settings: settingsRes.count ?? 0,
    },
    error: null,
  };
}
