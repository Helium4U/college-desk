/*
 * Department dashboard — assigned service requests and certificates.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listServiceRequests, updateServiceRequest } from '@/services/service-requests';
import { listCertificateRequests, updateCertificateStatus } from '@/services/certificates';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/formatting';
import { MessageCircle, FileCheck, Clock, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SR_STATUSES = ['assigned', 'under_review', 'waiting_for_student', 'in_progress', 'resolved', 'closed'];
const CERT_STATUSES = ['under_review', 'additional_info_required', 'approved', 'processing', 'ready_for_collection', 'completed', 'rejected'];

export default function DepartmentDashboard() {
  const { toast } = useToast();
  const srQuery = useQuery({ queryKey: ['dept-service-requests'], queryFn: () => listServiceRequests({ pageSize: 50 }) });
  const certQuery = useQuery({ queryKey: ['dept-certificates'], queryFn: () => listCertificateRequests({ pageSize: 50 }) });

  const updateSr = async (id: string, status: string) => {
    const { error } = await updateServiceRequest(id, { status });
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Updated', variant: 'success' }); srQuery.refetch(); }
  };
  const updateCert = async (id: string, status: string) => {
    const { error } = await updateCertificateStatus(id, status);
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Updated', variant: 'success' }); certQuery.refetch(); }
  };

  const [nowMs] = React.useState(() => Date.now());
  const overdue = srQuery.data?.data.filter((r) => r.target_response_date && Date.parse(r.target_response_date) < nowMs && !['resolved', 'closed'].includes(r.status)).length ?? 0;

  return (
    <div>
      <PageHeader title="Department Dashboard" description="Requests and certificates assigned to your department." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Service requests" value={srQuery.data?.total ?? 0} icon={<MessageCircle className="w-5 h-5" />} />
        <StatCard label="Certificate requests" value={certQuery.data?.total ?? 0} tone="info" icon={<FileCheck className="w-5 h-5" />} />
        <StatCard label="Overdue" value={overdue} tone="danger" icon={<AlertTriangle className="w-5 h-5" />} />
        <StatCard label="In progress" value={srQuery.data?.data.filter((r) => r.status === 'in_progress').length ?? 0} tone="warning" icon={<Clock className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Assigned service requests</h2>
        {srQuery.isLoading ? <Skeleton /> : srQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Reference</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Subject</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Created</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {srQuery.data.data.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{r.reference_number}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{r.subject}</td>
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
        ) : <EmptyState title="No assigned requests" />}
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Certificate requests</h2>
        {certQuery.isLoading ? <Skeleton /> : certQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Request No.</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Applied</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {certQuery.data.data.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{c.request_number}</td>
                    <td className="py-2 pr-4">{formatDate(c.application_date)}</td>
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
        ) : <EmptyState title="No certificate requests" />}
      </Card>
    </div>
  );
}
