/*
 * Fee categories management.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listFeeCategories } from '@/services/fees';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function FeeCategoriesPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['fee-categories'], queryFn: listFeeCategories });
  const [name, setName] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('fee_categories').insert({ name: name.trim(), sort_order: (query.data?.data.length ?? 0) + 1 });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Fee category added', variant: 'success' }); setName(''); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Fee Categories" description="Configure the categories used in fee structures." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add category</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Categories</h2>
          {query.isLoading ? <Skeleton /> : (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 font-medium text-slate-500">Description</th></tr></thead>
              <tbody>
                {query.data?.data.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{c.name}</td>
                    <td className="py-2 text-xs text-slate-500">{c.description ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
