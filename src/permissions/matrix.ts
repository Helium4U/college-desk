/*
 * CollegeDesk Permission Matrix
 *
 * Every role is assigned a set of permissions per resource. Permissions are
 * enforced on the server (Supabase RLS + Edge Functions / server logic) and
 * reflected in the frontend UI. Never rely only on hiding frontend buttons.
 *
 * Resources:
 *   - profile: user profile & account settings
 *   - students: student records
 *   - applicants: admission applicant records
 *   - admissions: admission enquiry workflow
 *   - appointments: appointment booking & scheduling
 *   - fees: fee structures & student fee assignments
 *   - payments: payment transactions
 *   - receipts: fee receipts
 *   - certificates: certificate requests
 *   - service-requests: enquiries, complaints & service requests
 *   - departments: department management
 *   - notifications: in-app notifications
 *   - announcements: office announcements
 *   - audit-logs: audit log viewer
 *   - administration: institution settings, staff & role management
 *   - reports: exports & reports
 *   - uploads: document uploads & downloads
 *
 * Each boolean indicates whether the role may perform that action on the
 * resource (subject to RLS row-level filters, e.g. students only see their own rows).
 */

export type PermissionResource =
  | 'profile'
  | 'students'
  | 'applicants'
  | 'admissions'
  | 'appointments'
  | 'fees'
  | 'payments'
  | 'receipts'
  | 'certificates'
  | 'service-requests'
  | 'departments'
  | 'notifications'
  | 'announcements'
  | 'audit-logs'
  | 'administration'
  | 'reports'
  | 'uploads';

export interface RolePermissions {
  can_create: boolean;
  can_read: boolean;
  can_update: boolean;
  can_delete: boolean;
}

export type PermissionMap = Record<PermissionResource, RolePermissions>;

/*
 * Default permission matrix.
 *
 * - super_admin: full access to everything.
 * - administrator: broad institutional access, cannot change super-admin role assignments.
 * - accountant: financial functions only (fees, payments, receipts, reports).
 * - admission_officer: admissions & appointments for applicants.
 * - department_staff: own department's service requests, certificates, students.
 * - head_of_department: department_staff + department-level approvals & workload.
 * - office_staff: general office service requests & appointments.
 * - student: own records only.
 * - parent: own child's records (where enabled).
 * - applicant: own applicant record & appointments only.
 */

export const DEFAULT_PERMISSIONS: Record<string, PermissionMap> = {
  super_admin: {
    profile: { can_create: true, can_read: true, can_update: true, can_delete: false },
    students: { can_create: true, can_read: true, can_update: true, can_delete: false },
    applicants: { can_create: true, can_read: true, can_update: true, can_delete: false },
    admissions: { can_create: true, can_read: true, can_update: true, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: true, can_read: true, can_update: true, can_delete: false },
    payments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    receipts: { can_create: true, can_read: true, can_update: true, can_delete: false },
    certificates: { can_create: true, can_read: true, can_update: true, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: true, can_delete: false },
    departments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    notifications: { can_create: true, can_read: true, can_update: true, can_delete: false },
    announcements: { can_create: true, can_read: true, can_update: true, can_delete: false },
    'audit-logs': { can_create: false, can_read: true, can_update: false, can_delete: false },
    administration: { can_create: true, can_read: true, can_update: true, can_delete: false },
    reports: { can_create: true, can_read: true, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: true, can_delete: true },
  },
  administrator: {
    profile: { can_create: true, can_read: true, can_update: true, can_delete: false },
    students: { can_create: true, can_read: true, can_update: true, can_delete: false },
    applicants: { can_create: true, can_read: true, can_update: true, can_delete: false },
    admissions: { can_create: true, can_read: true, can_update: true, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: true, can_read: true, can_update: true, can_delete: false },
    payments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    receipts: { can_create: true, can_read: true, can_update: true, can_delete: false },
    certificates: { can_create: true, can_read: true, can_update: true, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: true, can_delete: false },
    departments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    notifications: { can_create: true, can_read: true, can_update: true, can_delete: false },
    announcements: { can_create: true, can_read: true, can_update: true, can_delete: false },
    'audit-logs': { can_create: false, can_read: true, can_update: false, can_delete: false },
    administration: { can_create: true, can_read: true, can_update: true, can_delete: false },
    reports: { can_create: true, can_read: true, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: true, can_delete: true },
  },
  accountant: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: true, can_update: false, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    fees: { can_create: true, can_read: true, can_update: true, can_delete: false },
    payments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    receipts: { can_create: true, can_read: true, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: false, can_update: false, can_delete: false },
    'service-requests': { can_create: false, can_read: false, can_update: false, can_delete: false },
    departments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: true, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: true, can_read: true, can_update: false, can_delete: false },
    uploads: { can_create: false, can_read: false, can_update: false, can_delete: false },
  },
  admission_officer: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: false, can_update: false, can_delete: false },
    applicants: { can_create: true, can_read: true, can_update: true, can_delete: false },
    admissions: { can_create: true, can_read: true, can_update: true, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: false, can_read: false, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: false, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: false, can_update: false, can_delete: false },
    'service-requests': { can_create: false, can_read: false, can_update: false, can_delete: false },
    departments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: true, can_read: true, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
  department_staff: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: true, can_update: true, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    fees: { can_create: false, can_read: false, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: false, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: true, can_update: true, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: true, can_delete: false },
    departments: { can_create: false, can_read: true, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
  head_of_department: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: true, can_update: true, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    fees: { can_create: false, can_read: false, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: false, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: true, can_update: true, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: true, can_delete: false },
    departments: { can_create: false, can_read: true, can_update: true, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
  office_staff: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: true, can_update: true, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: false, can_read: false, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: false, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: true, can_update: true, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: true, can_delete: false },
    departments: { can_create: false, can_read: true, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
  student: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: true, can_update: false, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: false, can_read: true, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: true, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: true, can_update: false, can_delete: false },
    certificates: { can_create: true, can_read: true, can_update: false, can_delete: false },
    'service-requests': { can_create: true, can_read: true, can_update: false, can_delete: false },
    departments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
  parent: {
    profile: { can_create: false, can_read: true, can_update: false, can_delete: false },
    students: { can_create: false, can_read: true, can_update: false, can_delete: false },
    applicants: { can_create: false, can_read: false, can_update: false, can_delete: false },
    admissions: { can_create: false, can_read: false, can_update: false, can_delete: false },
    appointments: { can_create: false, can_read: true, can_update: false, can_delete: false },
    fees: { can_create: false, can_read: true, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: true, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: true, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'service-requests': { can_create: false, can_read: true, can_update: false, can_delete: false },
    departments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: true, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: true, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: false, can_read: false, can_update: false, can_delete: false },
  },
  applicant: {
    profile: { can_create: false, can_read: true, can_update: true, can_delete: false },
    students: { can_create: false, can_read: false, can_update: false, can_delete: false },
    applicants: { can_create: true, can_read: true, can_update: true, can_delete: false },
    admissions: { can_create: true, can_read: true, can_update: false, can_delete: false },
    appointments: { can_create: true, can_read: true, can_update: true, can_delete: false },
    fees: { can_create: false, can_read: false, can_update: false, can_delete: false },
    payments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    receipts: { can_create: false, can_read: false, can_update: false, can_delete: false },
    certificates: { can_create: false, can_read: false, can_update: false, can_delete: false },
    'service-requests': { can_create: false, can_read: false, can_update: false, can_delete: false },
    departments: { can_create: false, can_read: false, can_update: false, can_delete: false },
    notifications: { can_create: false, can_read: false, can_update: false, can_delete: false },
    announcements: { can_create: false, can_read: false, can_update: false, can_delete: false },
    'audit-logs': { can_create: false, can_read: false, can_update: false, can_delete: false },
    administration: { can_create: false, can_read: false, can_update: false, can_delete: false },
    reports: { can_create: false, can_read: false, can_update: false, can_delete: false },
    uploads: { can_create: true, can_read: true, can_update: false, can_delete: false },
  },
};

/**
 * Get the permissions for a role. Falls back to an empty (no access) map for
 * unknown roles.
 */
export function getPermissionsForRole(role: string | null): PermissionMap {
  if (!role) {
    return emptyPermissions();
  }
  return DEFAULT_PERMISSIONS[role] ?? emptyPermissions();
}

export function emptyPermissions(): PermissionMap {
  const resources: PermissionResource[] = [
    'profile',
    'students',
    'applicants',
    'admissions',
    'appointments',
    'fees',
    'payments',
    'receipts',
    'certificates',
    'service-requests',
    'departments',
    'notifications',
    'announcements',
    'audit-logs',
    'administration',
    'reports',
    'uploads',
  ];
  const empty: Record<PermissionResource, RolePermissions> = {} as Record<
    PermissionResource,
    RolePermissions
  >;
  for (const r of resources) {
    empty[r] = { can_create: false, can_read: false, can_update: false, can_delete: false };
  }
  return empty;
}

/**
 * Check whether a role can perform an action on a resource.
 */
export function can(
  role: string | null,
  resource: PermissionResource,
  action: 'create' | 'read' | 'update' | 'delete',
): boolean {
  const perms = getPermissionsForRole(role);
  const resourcePerms = perms[resource];
  if (!resourcePerms) return false;
  switch (action) {
    case 'create':
      return resourcePerms.can_create;
    case 'read':
      return resourcePerms.can_read;
    case 'update':
      return resourcePerms.can_update;
    case 'delete':
      return resourcePerms.can_delete;
  }
}
