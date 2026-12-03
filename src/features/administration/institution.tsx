/*
 * Institution profile & branding configuration.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getInstitution, updateInstitution } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function InstitutionPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['institution'], queryFn: getInstitution });
  const [form, setForm] = React.useState({
    name: '', address: '', phone: '', email: '', website: '', timezone: 'Asia/Kolkata', academic_year: '', receipt_prefix: 'CD', logo_url: '',
  });
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (query.data?.data) {
      const i = query.data.data;
      setForm({
        name: i.name ?? '', address: i.address ?? '', phone: i.phone ?? '', email: i.email ?? '',
        website: i.website ?? '', timezone: i.timezone ?? 'Asia/Kolkata', academic_year: i.academic_year ?? '',
        receipt_prefix: i.receipt_prefix ?? 'CD', logo_url: i.logo_url ?? '',
      });
    }
  }, [query.data]);

  const onSave = async () => {
    if (!query.data?.data) return;
    setSaving(true);
    const { error } = await updateInstitution(query.data.data.id, form as never);
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Institution updated', variant: 'success' }); query.refetch(); }
  };

  if (query.isLoading) return <Skeleton variant="rectangular" className="h-64" />;

  return (
    <div>
      <PageHeader title="Institution Profile" description="Configure institution name, contact details and branding." />
      <Card>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="name">Institution name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input id="timezone" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="academic_year">Current academic year</Label>
            <Input id="academic_year" value={form.academic_year} onChange={(e) => setForm({ ...form, academic_year: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="receipt_prefix">Receipt prefix</Label>
            <Input id="receipt_prefix" value={form.receipt_prefix} onChange={(e) => setForm({ ...form, receipt_prefix: e.target.value })} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="logo_url">Logo URL</Label>
            <Input id="logo_url" placeholder="https://…/logo.png" value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
            <p className="text-xs text-slate-500">Upload logos to Supabase Storage and paste the public URL here, or configure a storage upload workflow.</p>
          </div>
        </div>
        <div className="mt-6">
          <Button onClick={onSave} isLoading={saving}>Save settings</Button>
        </div>
      </Card>
    </div>
  );
}
