/*
 * Audit log viewer (admin only).
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAuditLogs } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/formatting';
import { FileText } from 'lucide-react';

export default function AuditLogsPage() {
  const [page, setPage] = React.useState(1);
  const query = useQuery({ queryKey: ['audit-logs', page], queryFn: () => listAuditLogs({ page, pageSize: 50 }) });
  const totalPages = Math.max(1, Math.ceil((query.data?.total ?? 0) / 50));

  return (
    <div>
      <PageHeader title="Audit Logs" description="Important administrative and financial actions." />
      <Card>
        {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="table-wrap">
                <thead>
                  <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Time</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Action</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Resource</th>
                    <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {query.data.data.map((l) => (
                    <tr key={l.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 pr-4 text-xs whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                      <td className="py-2 pr-4 font-medium">{l.action}</td>
                      <td className="py-2 pr-4 text-xs">{l.resource_type ?? '-'}{l.resource_id ? ` • ${l.resource_id.slice(0, 8)}` : ''}</td>
                      <td className="py-2 text-xs text-slate-500 max-w-xs truncate">{l.details ? JSON.stringify(l.details) : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-slate-500">Page {page} of {totalPages} • {query.data.total} total</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          </>
        ) : <EmptyState icon={<FileText className="w-10 h-10" />} title="No audit entries" description="Administrative and financial actions will be recorded here." />}
      </Card>
    </div>
  );
}
