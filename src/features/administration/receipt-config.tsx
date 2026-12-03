/*
 * Receipt configuration — prefix, academic year, verification notes.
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

export default function ReceiptConfigPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['institution'], queryFn: getInstitution });
  const [prefix, setPrefix] = React.useState('CD');
  const [year, setYear] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (query.data?.data) {
      setPrefix(query.data.data.receipt_prefix ?? 'CD');
      setYear(query.data.data.academic_year ?? '');
    }
  }, [query.data]);

  const onSave = async () => {
    if (!query.data?.data) return;
    setSaving(true);
    const { error } = await updateInstitution(query.data.data.id, { receipt_prefix: prefix, academic_year: year });
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error, variant: 'destructive' });
    else toast({ title: 'Receipt configuration saved', variant: 'success' });
  };

  if (query.isLoading) return <Skeleton variant="rectangular" className="h-64" />;

  return (
    <div>
      <PageHeader title="Receipt Configuration" description="Configure receipt numbering and print layout." />
      <Card className="max-w-xl">
        <div className="space-y-4">
          <div className="space-y-2"><Label htmlFor="prefix">Receipt prefix</Label><Input id="prefix" value={prefix} onChange={(e) => setPrefix(e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="year">Academic year (used in receipt numbers)</Label><Input id="year" value={year} onChange={(e) => setYear(e.target.value)} /></div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Receipt numbers are generated atomically as <code>PREFIX/YEAR/000001</code>. Cancelled
            receipts are retained and never deleted. The A4 print layout is available from any
            receipt view; use the browser's Print / Save as PDF.
          </p>
          <Button onClick={onSave} isLoading={saving}>Save</Button>
        </div>
      </Card>
    </div>
  );
}
