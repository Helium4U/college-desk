/*
 * Admission officer dashboard — real applicant data, filters, status updates.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listApplicants, getAdmissionStats, updateApplicantStatus } from '@/services/admissions';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate } from '@/formatting';
import { downloadCsv } from '@/utils/csv';
import { GraduationCap, Users, CheckCircle2, Clock, Download, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Applicant } from '@/types';

const STATUSES = ['new', 'contacted', 'appointment_scheduled', 'visited', 'documents_pending', 'under_review', 'follow_up_required', 'completed', 'closed'];

export default function AdmissionDashboard() {
  const { toast } = useToast();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState('');
  const [category, setCategory] = React.useState('');

  const statsQuery = useQuery({ queryKey: ['admission-stats'], queryFn: getAdmissionStats });
  const listQuery = useQuery({
    queryKey: ['applicants', page, search, status, category],
    queryFn: () => listApplicants({ page, pageSize: 15, search: search || undefined, status: status || undefined, category: category || undefined }),
  });

  const stats = statsQuery.data?.data;
  const totalPages = Math.max(1, Math.ceil((listQuery.data?.total ?? 0) / 15));

  const handleStatusChange = async (id: string, newStatus: string) => {
    const { error } = await updateApplicantStatus(id, newStatus);
    if (error) toast({ title: 'Update failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Status updated', variant: 'success' }); listQuery.refetch(); }
  };

  const exportCsv = () => {
    const rows = (listQuery.data?.data ?? []).map((a: Applicant) => [
      a.reference_number, a.full_name, a.mobile, a.email ?? '', a.admission_category ?? '',
      a.entrance_exam ?? '', a.entrance_rank ?? '', a.status, formatDate(a.created_at),
    ]);
    downloadCsv('admission-enquiries', ['Reference', 'Name', 'Mobile', 'Email', 'Category', 'Exam', 'Rank', 'Status', 'Created'], rows);
  };

  return (
    <div>
      <PageHeader
        title="Admission Dashboard"
        description="Manage admission enquiries and applicants."
        actions={<Button variant="secondary" onClick={exportCsv}><Download size={16} /> Export CSV</Button>}
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total enquiries" value={stats?.total ?? 0} icon={<Users className="w-5 h-5" />} />
        <StatCard label="New enquiries" value={stats?.new ?? 0} tone="warning" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Completed" value={stats?.completed ?? 0} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Categories" value={Object.keys(stats?.byCategory ?? {}).length} tone="info" icon={<GraduationCap className="w-5 h-5" />} />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input className="pl-9" placeholder="Search name, mobile, reference" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="sm:w-48">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </Select>
          <Input className="sm:w-48" placeholder="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} />
        </div>

        {listQuery.isLoading ? (
          <Skeleton />
        ) : listQuery.data?.data.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="table-wrap">
                <thead>
                  <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Reference</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Applicant</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Mobile</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Category</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Created</th>
                    <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {listQuery.data.data.map((a) => (
                    <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 pr-4 font-mono text-xs">{a.reference_number}</td>
                      <td className="py-2 pr-4 font-medium text-slate-900 dark:text-white">{a.full_name}</td>
                      <td className="py-2 pr-4">{a.mobile}</td>
                      <td className="py-2 pr-4">{a.admission_category ?? '-'}</td>
                      <td className="py-2 pr-4">{formatDate(a.created_at)}</td>
                      <td className="py-2">
                        <Select value={a.status} onChange={(e) => handleStatusChange(a.id, e.target.value)} className="h-8 text-xs">
                          {STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-slate-500">Page {page} of {totalPages} • {listQuery.data.total} total</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState icon={<GraduationCap className="w-10 h-10" />} title="No enquiries found" description="New admission enquiries will appear here." />
        )}
      </Card>
    </div>
  );
}
