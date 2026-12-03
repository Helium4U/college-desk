/*
 * Holidays management.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listHolidays, createHoliday } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/formatting';
import { CalendarX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function HolidaysPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['holidays'], queryFn: listHolidays });
  const [name, setName] = React.useState('');
  const [date, setDate] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;
    setSaving(true);
    const { error } = await createHoliday({ name: name.trim(), date });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Holiday added', variant: 'success' }); setName(''); setDate(''); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Holidays" description="Blackout dates when the office is closed for appointments." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add holiday</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="date">Date *</Label><Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Holidays</h2>
          {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 font-medium text-slate-500">Date</th></tr></thead>
              <tbody>
                {query.data.data.map((h) => (
                  <tr key={h.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{h.name}</td>
                    <td className="py-2">{formatDate(h.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState icon={<CalendarX className="w-10 h-10" />} title="No holidays configured" />}
        </Card>
      </div>
    </div>
  );
}
