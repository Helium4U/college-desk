/*
 * Staff manager — view staff accounts, change role/status.
 * New staff accounts are provisioned via Supabase Auth (invite) or by an admin
 * from the Supabase dashboard. This page manages existing accounts only.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listStaff, updateUserRole, updateUserStatus } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatDate } from '@/formatting';
import { Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/types';

const STAFF_ROLES = ['administrator', 'accountant', 'admission_officer', 'department_staff', 'head_of_department', 'office_staff', 'super_admin'];
const STATUSES = ['active', 'inactive', 'deactivated'];

export default function StaffManager() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['staff'], queryFn: listStaff });

  const onChangeRole = async (u: UserProfile, role: string) => {
    const { error } = await updateUserRole(u.id, role);
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Role updated', variant: 'success' }); query.refetch(); }
  };
  const onChangeStatus = async (u: UserProfile, status: string) => {
    const { error } = await updateUserStatus(u.id, status);
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Status updated', variant: 'success' }); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Staff & User Manager" description="Manage staff roles and account status. Staff accounts are created by an administrator." />
      <Card>
        {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Name</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Email</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Role</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Joined</th>
                </tr>
              </thead>
              <tbody>
                {query.data.data.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-medium text-slate-900 dark:text-white">{u.full_name ?? '-'}</td>
                    <td className="py-2 pr-4 text-xs">{u.email}</td>
                    <td className="py-2 pr-4">
                      <Select value={u.role ?? ''} onChange={(e) => onChangeRole(u, e.target.value)} className="h-8 text-xs">
                        {STAFF_ROLES.map((r) => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
                      </Select>
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={u.status} />
                        <Select value={u.status} onChange={(e) => onChangeStatus(u, e.target.value)} className="h-8 text-xs w-28">
                          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </Select>
                      </div>
                    </td>
                    <td className="py-2 text-xs">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<Users className="w-10 h-10" />} title="No staff accounts" description="Provision staff accounts from the Supabase Auth dashboard, then assign roles here." />
        )}
      </Card>
      <Card className="mt-4 bg-slate-50 dark:bg-slate-800/50">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          To create a new staff account securely: invite the user via Supabase Auth
          (or have them sign up, then promote them here). Public registration cannot
          create staff or administrator privileges.
        </p>
      </Card>
    </div>
  );
}
