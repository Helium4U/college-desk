/*
 * Service catalogue management (service categories).
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listServiceCategories } from '@/services/service-requests';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function ServiceCataloguePage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['service-categories-admin'], queryFn: listServiceCategories });
  const [all, setAll] = React.useState<{ id: string; name: string; is_active: boolean }[]>([]);
  const [name, setName] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    const { data } = await supabase.from('service_categories').select('id, name, is_active').order('sort_order');
    setAll(data ?? []);
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('service_categories').insert({ name: name.trim(), sort_order: all.length + 1 });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Service added', variant: 'success' }); setName(''); load(); query.refetch(); }
  };

  const toggle = async (id: string, active: boolean) => {
    const { error } = await supabase.from('service_categories').update({ is_active: !active }).eq('id', id);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else load();
  };

  return (
    <div>
      <PageHeader title="Service Catalogue" description="Configure services offered without changing source code." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add service</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Service name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Services</h2>
          {query.isLoading ? <Skeleton /> : (
            <div className="max-h-96 overflow-y-auto">
              <table className="table-wrap">
                <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 pr-4 font-medium text-slate-500">Status</th><th className="py-2 font-medium text-slate-500">Action</th></tr></thead>
                <tbody>
                  {all.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 pr-4">{c.name}</td>
                      <td className="py-2 pr-4"><Badge variant={c.is_active ? 'success' : 'secondary'}>{c.is_active ? 'Active' : 'Disabled'}</Badge></td>
                      <td className="py-2"><Button size="sm" variant="secondary" onClick={() => toggle(c.id, c.is_active)}>{c.is_active ? 'Disable' : 'Enable'}</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
