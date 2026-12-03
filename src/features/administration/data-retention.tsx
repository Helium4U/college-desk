/*
 * Data retention settings & backup notes.
 * These settings are documentation-oriented; actual retention enforcement is a
 * database/operational concern and is described in the README.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function DataRetentionPage() {
  const { toast } = useToast();
  const query = useQuery({
    queryKey: ['retention-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('institution_settings').select('*').in('key', ['retention_years', 'audit_retention_years']);
      return data ?? [];
    },
  });
  const [retention, setRetention] = React.useState('7');
  const [auditRetention, setAuditRetention] = React.useState('3');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    for (const r of query.data ?? []) {
      if (r.key === 'retention_years') setRetention(r.value ?? '7');
      if (r.key === 'audit_retention_years') setAuditRetention(r.value ?? '3');
    }
  }, [query.data]);

  const onSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('institution_settings').upsert([
      { key: 'retention_years', value: retention },
      { key: 'audit_retention_years', value: auditRetention },
    ]);
    setSaving(false);
    if (error) toast({ title: 'Save failed', description: error.message, variant: 'destructive' });
    else toast({ title: 'Retention settings saved', variant: 'success' });
  };

  if (query.isLoading) return <Skeleton variant="rectangular" className="h-64" />;

  return (
    <div>
      <PageHeader title="Data Retention & Backup" description="Document retention preferences and review backup guidance." />
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Retention settings</h2>
          <div className="space-y-4">
            <div className="space-y-2"><Label htmlFor="retention">Business record retention (years)</Label><Input id="retention" type="number" min="1" value={retention} onChange={(e) => setRetention(e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="audit">Audit log retention (years)</Label><Input id="audit" type="number" min="1" value={auditRetention} onChange={(e) => setAuditRetention(e.target.value)} /></div>
            <Button onClick={onSave} isLoading={saving}>Save</Button>
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Backup guidance</h2>
          <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-5">
            <li>Database backups and CSV exports are different things: CSV exports are business-data extracts; backups are full database snapshots.</li>
            <li>Supabase free tier includes limited backup retention. For production, configure scheduled backups via the Supabase dashboard or a paid plan.</li>
            <li>Never delete financial history; use reversals and cancellations.</li>
            <li>Do not include private student documents in backups stored in public repositories.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
