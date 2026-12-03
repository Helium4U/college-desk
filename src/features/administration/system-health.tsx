/*
 * System health & configuration status.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSystemHealth } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, XCircle, Database, ShieldCheck, Settings } from 'lucide-react';

export default function SystemHealthPage() {
  const query = useQuery({ queryKey: ['system-health'], queryFn: getSystemHealth });
  const handlerEnabled = import.meta.env.VITE_ONLINE_PAYMENTS_ENABLED === 'true';
  const emailEnabled = import.meta.env.VITE_EMAIL_ENABLED === 'true';

  if (query.isLoading) return <Skeleton variant="rectangular" className="h-64" />;

  const health = query.data?.data;

  const rows = [
    { label: 'Database', ok: health?.database ?? false, icon: <Database className="w-5 h-5" />, desc: 'Supabase PostgreSQL connection' },
    { label: 'Authentication', ok: health?.auth ?? false, icon: <ShieldCheck className="w-5 h-5" />, desc: 'Active Supabase Auth session' },
    { label: 'Settings', ok: (health?.settings ?? 0) > 0, icon: <Settings className="w-5 h-5" />, desc: `${health?.settings ?? 0} institution settings configured` },
  ];

  return (
    <div>
      <PageHeader title="System Health" description="Configuration and service status." />
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {rows.map((r) => (
          <Card key={r.label} className="flex items-center gap-3">
            <div className={`rounded-lg p-2 ${r.ok ? 'bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-200' : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200'}`}>
              {r.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-slate-900 dark:text-white">{r.label}</p>
                {r.ok ? <CheckCircle2 className="w-4 h-4 text-teal-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{r.desc}</p>
            </div>
            <Badge variant={r.ok ? 'success' : 'danger'}>{r.ok ? 'OK' : 'Issue'}</Badge>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Optional integrations</h2>
        <ul className="space-y-3 text-sm">
          <li className="flex items-center justify-between">
            <span className="text-slate-700 dark:text-slate-300">Online payment gateway</span>
            <Badge variant={handlerEnabled ? 'success' : 'secondary'}>
              {handlerEnabled ? 'Configured' : 'Not configured (offline payments only)'}
            </Badge>
          </li>
          <li className="flex items-center justify-between">
            <span className="text-slate-700 dark:text-slate-300">Email notifications</span>
            <Badge variant={emailEnabled ? 'success' : 'secondary'}>
              {emailEnabled ? 'Configured' : 'In-app notifications only'}
            </Badge>
          </li>
        </ul>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
          Optional integrations require server-side credentials (never placed in the frontend).
          See the README deployment section for configuration details.
        </p>
      </Card>
    </div>
  );
}
