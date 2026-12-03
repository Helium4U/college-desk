import { describe, expect, it } from 'vitest';
import {
  can,
  emptyPermissions,
  getPermissionsForRole,
  type PermissionResource,
} from '@/permissions/matrix';

const RESOURCES: PermissionResource[] = [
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

describe('permission matrix', () => {
  it('gives super_admin full access', () => {
    // Reports are generated, not edited; audit logs are read-only.
    const readOnly = new Set<PermissionResource>(['audit-logs', 'reports']);
    for (const resource of RESOURCES) {
      expect(can('super_admin', resource, 'read')).toBe(true);
      if (resource !== 'audit-logs') {
        expect(can('super_admin', resource, 'create')).toBe(true);
      }
      if (!readOnly.has(resource)) {
        expect(can('super_admin', resource, 'update')).toBe(true);
      }
    }
    expect(can('super_admin', 'audit-logs', 'create')).toBe(false);
    expect(can('super_admin', 'audit-logs', 'update')).toBe(false);
    expect(can('super_admin', 'audit-logs', 'delete')).toBe(false);
    expect(can('super_admin', 'reports', 'update')).toBe(false);
    expect(can('super_admin', 'uploads', 'delete')).toBe(true);
  });

  it('limits students to their own read/create capabilities', () => {
    expect(can('student', 'fees', 'read')).toBe(true);
    expect(can('student', 'fees', 'create')).toBe(false);
    expect(can('student', 'certificates', 'create')).toBe(true);
    expect(can('student', 'certificates', 'update')).toBe(false);
    expect(can('student', 'students', 'update')).toBe(false);
    expect(can('student', 'administration', 'read')).toBe(false);
    expect(can('student', 'audit-logs', 'read')).toBe(false);
  });

  it('keeps parents read-only', () => {
    expect(can('parent', 'fees', 'read')).toBe(true);
    expect(can('parent', 'fees', 'create')).toBe(false);
    expect(can('parent', 'appointments', 'create')).toBe(false);
    expect(can('parent', 'service-requests', 'read')).toBe(true);
  });

  it('gives accountants finance access but not admissions', () => {
    expect(can('accountant', 'fees', 'create')).toBe(true);
    expect(can('accountant', 'payments', 'create')).toBe(true);
    expect(can('accountant', 'admissions', 'read')).toBe(false);
    expect(can('accountant', 'audit-logs', 'read')).toBe(true);
    expect(can('accountant', 'administration', 'read')).toBe(false);
  });

  it('restricts admission officers to admissions and appointments', () => {
    expect(can('admission_officer', 'admissions', 'create')).toBe(true);
    expect(can('admission_officer', 'applicants', 'read')).toBe(true);
    expect(can('admission_officer', 'fees', 'read')).toBe(false);
    expect(can('admission_officer', 'audit-logs', 'read')).toBe(false);
  });

  it('allows office staff to manage service requests and appointments', () => {
    expect(can('office_staff', 'service-requests', 'update')).toBe(true);
    expect(can('office_staff', 'appointments', 'read')).toBe(true);
    expect(can('office_staff', 'fees', 'read')).toBe(false);
    expect(can('office_staff', 'administration', 'read')).toBe(false);
  });

  it('denies everything for unknown or missing roles', () => {
    expect(getPermissionsForRole(null)).toEqual(emptyPermissions());
    expect(getPermissionsForRole('wizard')).toEqual(emptyPermissions());
    expect(can(null, 'profile', 'read')).toBe(false);
    expect(can('wizard', 'students', 'read')).toBe(false);
  });

  it('never grants delete to non-management staff roles', () => {
    for (const role of ['accountant', 'admission_officer', 'department_staff', 'office_staff', 'student', 'parent', 'applicant']) {
      for (const resource of RESOURCES) {
        expect(can(role, resource, 'delete')).toBe(false);
      }
    }
  });
});
