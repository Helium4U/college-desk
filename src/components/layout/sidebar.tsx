/*
 * Responsive sidebar navigation for staff/admin dashboards.
 * Role-based navigation items driven by permissions.
 */

import * as React from 'react';
import { clsx } from 'clsx';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Receipt,
  FileCheck,
  MessageCircle,
  Settings,
  ShieldAlert,
  BarChart3,
  LogOut,
  Calendar,
  GraduationCap,
  Building2,
  UserCog,
} from 'lucide-react';

interface SidebarItem {
  label: string;
  to: string;
  icon: React.ElementType;
  resource?: string;
  action?: 'create' | 'read' | 'update' | 'delete';
}

interface SidebarProps {
  role: string | null;
  can: (resource: string, action: string) => boolean;
  onLogout: () => void;
  userName: string | null;
}

const NAV_ITEMS: Record<string, SidebarItem[]> = {
  student: [
    { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Profile', to: '/student/profile', icon: UserCog },
    { label: 'Fees', to: '/student/fees', icon: CreditCard },
    { label: 'Receipts', to: '/student/receipts', icon: Receipt },
    { label: 'Appointments', to: '/student/appointments', icon: Calendar },
    { label: 'Certificates', to: '/student/certificates', icon: FileCheck },
    { label: 'Service Requests', to: '/student/service-requests', icon: MessageCircle },
    { label: 'Notifications', to: '/student/notifications', icon: Bell },
  ],
  accountant: [
    { label: 'Dashboard', to: '/accounts/dashboard', icon: LayoutDashboard },
    { label: 'Fees', to: '/admin/fee-structure', icon: CreditCard },
    { label: 'Payments', to: '/admin/reports', icon: Receipt },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  ],
  admission_officer: [
    { label: 'Dashboard', to: '/admission/dashboard', icon: LayoutDashboard },
    { label: 'Applicants', to: '/admission/enquiries', icon: GraduationCap },
    { label: 'Appointments', to: '/admission/dashboard', icon: Calendar },
  ],
  department_staff: [
    { label: 'Dashboard', to: '/department/dashboard', icon: LayoutDashboard },
    { label: 'Service Requests', to: '/office/dashboard', icon: MessageCircle },
    { label: 'Students', to: '/student/dashboard', icon: Users },
  ],
  head_of_department: [
    { label: 'Dashboard', to: '/department/dashboard', icon: LayoutDashboard },
    { label: 'Department', to: '/admin/departments', icon: Building2 },
    { label: 'Service Requests', to: '/office/dashboard', icon: MessageCircle },
  ],
  office_staff: [
    { label: 'Dashboard', to: '/office/dashboard', icon: LayoutDashboard },
    { label: 'Appointments', to: '/office/dashboard', icon: Calendar },
    { label: 'Service Requests', to: '/office/dashboard', icon: MessageCircle },
  ],
  administrator: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Staff', to: '/admin/staff', icon: Users },
    { label: 'Roles & Permissions', to: '/admin/roles', icon: ShieldAlert },
    { label: 'Institution', to: '/admin/institution', icon: Building2 },
    { label: 'Courses', to: '/admin/courses', icon: GraduationCap },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileText },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  ],
  super_admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Staff', to: '/admin/staff', icon: Users },
    { label: 'Roles & Permissions', to: '/admin/roles', icon: ShieldAlert },
    { label: 'Institution', to: '/admin/institution', icon: Building2 },
    { label: 'Courses', to: '/admin/courses', icon: GraduationCap },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'Audit Logs', to: '/admin/audit-logs', icon: FileText },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
    { label: 'System Health', to: '/admin/system-health', icon: Settings },
  ],
};

function Bell() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
  );
}

export function Sidebar({ role, can, onLogout, userName }: SidebarProps) {
  const items = NAV_ITEMS[role ?? 'student'] ?? NAV_ITEMS.student;

  const visibleItems = items.filter((item) => {
    if (!item.resource) return true;
    return can(item.resource, item.action ?? 'read');
  });

  return (
    <aside
      className="fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 transform transition-transform duration-300 -translate-x-full md:translate-x-0"
      aria-label="Main navigation"
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-navy-900 flex items-center justify-center text-white font-bold text-sm">C</div>
          <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">CollegeDesk</span>
        </div>
        <button
          onClick={onLogout}
          className="rounded-md p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          aria-label="Open user menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 22c8.47 0 15-5.53 15-12S20.47 2 12 2 2 7.53 2 12 3.53 22 12 22"/></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <p className="px-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Navigation</p>
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white',
                isActive ? 'bg-navy-50 text-navy-900 dark:bg-navy-800 dark:text-white' : '',
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-700">
        <div className="px-4 py-2">
          <p className="text-xs font-medium text-slate-900 dark:text-white">{userName ?? 'User'}</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">{role ?? 'user'}</p>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-md text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
