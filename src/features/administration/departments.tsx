/*
 * Departments management.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listDepartments, createDepartment } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Building2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DepartmentsPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['admin-departments'], queryFn: listDepartments });
  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await createDepartment({ name: name.trim(), code: code.trim() });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Department created', variant: 'success' }); setName(''); setCode(''); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Departments" description="Manage departments used for routing requests and appointments." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add department</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="code">Code</Label><Input id="code" value={code} onChange={(e) => setCode(e.target.value)} /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Departments</h2>
          {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 font-medium text-slate-500">Code</th></tr></thead>
              <tbody>
                {query.data.data.map((d) => (
                  <tr key={d.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{d.name}</td>
                    <td className="py-2 font-mono text-xs">{d.code ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState icon={<Building2 className="w-10 h-10" />} title="No departments" />}
        </Card>
      </div>
    </div>
  );
}
