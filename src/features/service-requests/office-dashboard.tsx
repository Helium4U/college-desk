/*
 * Office staff dashboard — service request work queue, certificate requests.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listServiceRequests, updateServiceRequest } from '@/services/service-requests';
import { listCertificateRequests, updateCertificateStatus } from '@/services/certificates';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/formatting';
import { MessageCircle, FileCheck, Search, Clock, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SR_STATUSES = ['submitted', 'assigned', 'under_review', 'waiting_for_student', 'in_progress', 'resolved', 'closed', 'reopened'];
const CERT_STATUSES = ['submitted', 'under_review', 'additional_info_required', 'approved', 'processing', 'ready_for_collection', 'completed', 'rejected', 'cancelled'];

export default function OfficeDashboard() {
  const { toast } = useToast();
  const [srPage, setSrPage] = React.useState(1);
  const [search, setSearch] = React.useState('');

  const srQuery = useQuery({
    queryKey: ['office-service-requests', srPage, search],
    queryFn: () => listServiceRequests({ page: srPage, pageSize: 15, search: search || undefined }),
  });
  const certQuery = useQuery({
    queryKey: ['office-certificates'],
    queryFn: () => listCertificateRequests({ pageSize: 15 }),
  });

  const updateSr = async (id: string, status: string) => {
    const { error } = await updateServiceRequest(id, { status });
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Request updated', variant: 'success' }); srQuery.refetch(); }
  };

  const updateCert = async (id: string, status: string) => {
    const { error } = await updateCertificateStatus(id, status);
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Certificate updated', variant: 'success' }); certQuery.refetch(); }
  };

  const openCount = srQuery.data?.data.filter((r) => !['resolved', 'closed'].includes(r.status)).length ?? 0;
  const pendingCerts = certQuery.data?.data.filter((c) => !['completed', 'rejected', 'cancelled'].includes(c.status)).length ?? 0;

  return (
    <div>
      <PageHeader title="Office Dashboard" description="Service requests and certificate processing." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Open requests" value={openCount} tone="warning" icon={<MessageCircle className="w-5 h-5" />} />
        <StatCard label="Total requests" value={srQuery.data?.total ?? 0} icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Pending certificates" value={pendingCerts} tone="info" icon={<FileCheck className="w-5 h-5" />} />
        <StatCard label="Completed certificates" value={certQuery.data?.data.filter((c) => c.status === 'completed').length ?? 0} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4 gap-3">
          <h2 className="font-semibold text-slate-900 dark:text-white">Service request queue</h2>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input className="pl-9" placeholder="Search…" value={search} onChange={(e) => { setSearch(e.target.value); setSrPage(1); }} />
          </div>
        </div>
        {srQuery.isLoading ? (
          <Skeleton />
        ) : srQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Reference</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Subject</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Priority</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Created</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {srQuery.data.data.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{r.reference_number}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{r.subject}</td>
                    <td className="py-2 pr-4 capitalize">{r.priority}</td>
                    <td className="py-2 pr-4">{formatDate(r.created_at)}</td>
                    <td className="py-2">
                      <Select value={r.status} onChange={(e) => updateSr(r.id, e.target.value)} className="h-8 text-xs">
                        {SR_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No service requests" description="New requests will appear here." />
        )}
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Certificate requests</h2>
        {certQuery.isLoading ? (
          <Skeleton />
        ) : certQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Request No.</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Applied</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Purpose</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {certQuery.data.data.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{c.request_number}</td>
                    <td className="py-2 pr-4">{formatDate(c.application_date)}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{c.purpose}</td>
                    <td className="py-2">
                      <Select value={c.status} onChange={(e) => updateCert(c.id, e.target.value)} className="h-8 text-xs">
                        {CERT_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No certificate requests" description="Certificate requests will appear here." />
        )}
      </Card>
    </div>
  );
}
