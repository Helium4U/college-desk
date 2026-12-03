/*
 * Document requirements configuration.
 */

import * as React from 'react';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { DocumentRequirement } from '@/types';

export default function DocumentRequirementsPage() {
  const { toast } = useToast();
  const [rows, setRows] = React.useState<DocumentRequirement[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [name, setName] = React.useState('');
  const [serviceType, setServiceType] = React.useState('certificate_request');
  const [maxSize, setMaxSize] = React.useState('5');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('document_requirements').select('*').order('created_at', { ascending: false });
    setRows((data ?? []) as DocumentRequirement[]);
    setLoading(false);
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('document_requirements').insert({
      service_type: serviceType, document_name: name.trim(), max_size_mb: Number(maxSize), accepted_types: 'pdf,jpg,jpeg,png',
    });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Requirement added', variant: 'success' }); setName(''); load(); }
  };

  return (
    <div>
      <PageHeader title="Document Requirements" description="Configure required documents and upload limits per service." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add requirement</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="serviceType">Service type</Label>
              <Select id="serviceType" value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                <option value="certificate_request">Certificate request</option>
                <option value="admission_enquiry">Admission enquiry</option>
                <option value="service_request">Service request</option>
              </Select>
            </div>
            <div className="space-y-2"><Label htmlFor="name">Document name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="maxSize">Max size (MB)</Label><Input id="maxSize" type="number" min="1" max="20" value={maxSize} onChange={(e) => setMaxSize(e.target.value)} /></div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Requirements</h2>
          {loading ? <Skeleton /> : rows.length ? (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Document</th><th className="py-2 pr-4 font-medium text-slate-500">Service</th><th className="py-2 pr-4 font-medium text-slate-500">Types</th><th className="py-2 font-medium text-slate-500">Max size</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{r.document_name}</td>
                    <td className="py-2 pr-4 text-xs">{r.service_type.replace('_', ' ')}</td>
                    <td className="py-2 pr-4 text-xs">{r.accepted_types}</td>
                    <td className="py-2 text-xs">{r.max_size_mb} MB</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState icon={<FileText className="w-10 h-10" />} title="No requirements" />}
        </Card>
      </div>
    </div>
  );
}
