/*
 * Route guard: only for unauthenticated users (login/register pages).
 * Redirects authenticated users to their dashboard.
 */

import * as React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/auth-context';

interface GuestOnlyProps {
  children: React.ReactNode;
}

export function GuestOnly({ children }: GuestOnlyProps) {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) return null;

  if (isAuthenticated) {
    const roleDashboards: Record<string, string> = {
      student: '/student/dashboard',
      parent: '/student/dashboard',
      accountant: '/accounts/dashboard',
      admission_officer: '/admission/dashboard',
      department_staff: '/department/dashboard',
      head_of_department: '/department/dashboard',
      office_staff: '/office/dashboard',
      administrator: '/admin/dashboard',
      super_admin: '/admin/dashboard',
      applicant: '/student/dashboard',
    };
    return <Navigate to={roleDashboards[role ?? ''] ?? '/track'} replace />;
  }

  return <>{children}</>;
}

export default GuestOnly;
