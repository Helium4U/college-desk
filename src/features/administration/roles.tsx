/*
 * Role & permission configuration. Shows the documented permission matrix and
 * allows admins to inspect default role capabilities. Server-side RLS is the
 * authoritative enforcement layer.
 */

import * as React from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { DEFAULT_PERMISSIONS } from '@/permissions/matrix';
import { titleCase } from '@/formatting';

const ROLES = ['super_admin', 'administrator', 'accountant', 'admission_officer', 'department_staff', 'head_of_department', 'office_staff', 'student', 'parent', 'applicant'];
const RESOURCES = ['students', 'admissions', 'appointments', 'fees', 'payments', 'receipts', 'certificates', 'service-requests', 'reports', 'administration', 'audit-logs'];

export default function RolesPage() {
  const [selected, setSelected] = React.useState('administrator');
  const perms = DEFAULT_PERMISSIONS[selected];

  return (
    <div>
      <PageHeader title="Roles & Permissions" description="Documented permission matrix. Enforcement happens server-side via RLS." />

      <Card className="mb-4">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200 mr-2">Role</label>
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-800 px-3 py-1.5 text-sm"
        >
          {ROLES.map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
        </select>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="table-wrap">
            <thead>
              <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Resource</th>
                <th className="py-2 px-2 font-medium text-slate-500 dark:text-slate-400 text-center">Create</th>
                <th className="py-2 px-2 font-medium text-slate-500 dark:text-slate-400 text-center">Read</th>
                <th className="py-2 px-2 font-medium text-slate-500 dark:text-slate-400 text-center">Update</th>
                <th className="py-2 px-2 font-medium text-slate-500 dark:text-slate-400 text-center">Delete</th>
              </tr>
            </thead>
            <tbody>
              {RESOURCES.map((res) => {
                const p = perms?.[res as keyof typeof perms];
                return (
                  <tr key={res} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 capitalize">{titleCase(res)}</td>
                    {(['can_create', 'can_read', 'can_update', 'can_delete'] as const).map((k) => (
                      <td key={k} className="py-2 px-2 text-center">
                        {p?.[k] ? <span className="text-teal-600 font-bold">✓</span> : <span className="text-slate-300">—</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400 max-w-3xl">
        Note: row-level filters additionally restrict which records a role can see.
        For example, students can only read their own records even though the
        "students" resource is marked readable. Administrators cannot change a
        super-admin assignment through the UI; see the README for the bootstrap process.
      </p>
    </div>
  );
}
