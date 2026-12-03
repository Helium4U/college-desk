/*
 * Academic years management.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAcademicYears } from '@/services/admin';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { useToast } from '@/hooks/use-toast';

export default function AcademicYearsPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['academic-years'], queryFn: listAcademicYears });
  const [name, setName] = React.useState('');
  const [start, setStart] = React.useState('');
  const [end, setEnd] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('academic_years').insert({
      name: name.trim(), start_date: start || null, end_date: end || null,
    });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Academic year created', variant: 'success' }); setName(''); setStart(''); setEnd(''); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Academic Years" description="Define academic years used across fees and records." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add academic year</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" placeholder="2027-28" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="start">Start date</Label><Input id="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="end">End date</Label><Input id="end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Academic years</h2>
          {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 pr-4 font-medium text-slate-500">Start</th><th className="py-2 pr-4 font-medium text-slate-500">End</th><th className="py-2 font-medium text-slate-500">Current</th></tr></thead>
              <tbody>
                {query.data.data.map((y) => (
                  <tr key={y.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{y.name}</td>
                    <td className="py-2 pr-4 text-xs">{y.start_date ?? '-'}</td>
                    <td className="py-2 pr-4 text-xs">{y.end_date ?? '-'}</td>
                    <td className="py-2 text-xs">{y.is_current ? 'Yes' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState title="No academic years" />}
        </Card>
      </div>
    </div>
  );
}
