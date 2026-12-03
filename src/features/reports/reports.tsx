/*
 * Reports & exports page — real data, authorization-respecting CSV exports.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  getCollectionReport, getAppointmentReport, getServiceRequestReport,
  getCertificateReport, getOutstandingDuesReport,
} from '@/services/reports';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRupees, formatDate } from '@/formatting';
import { downloadCsv } from '@/utils/csv';
import { Download, Receipt, Calendar, MessageCircle, FileCheck, Wallet } from 'lucide-react';

export default function ReportsPage() {
  const [fromDate, setFromDate] = React.useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = React.useState(() => new Date().toISOString().slice(0, 10));

  const collectionQuery = useQuery({
    queryKey: ['report-collections', fromDate, toDate],
    queryFn: () => getCollectionReport({ fromDate, toDate }),
  });
  const apptQuery = useQuery({
    queryKey: ['report-appointments', fromDate, toDate],
    queryFn: () => getAppointmentReport({ fromDate, toDate }),
  });
  const srQuery = useQuery({ queryKey: ['report-sr'], queryFn: getServiceRequestReport });
  const certQuery = useQuery({ queryKey: ['report-cert'], queryFn: getCertificateReport });
  const duesQuery = useQuery({ queryKey: ['report-dues'], queryFn: getOutstandingDuesReport });

  const collections = collectionQuery.data?.data ?? [];
  const totalCollection = collections.filter((c) => !c.is_cancelled).reduce((s, c) => s + c.amount_paise, 0);

  const exportCollections = () => {
    downloadCsv(
      `collections-${fromDate}-to-${toDate}`,
      ['Receipt', 'Date', 'Amount (paise)', 'Mode', 'Status', 'Cancelled'],
      collections.map((c) => [c.receipt_number, formatDate(c.issued_at), c.amount_paise, c.mode, c.status, c.is_cancelled]),
    );
  };
  const exportAppointments = () => {
    downloadCsv(
      `appointments-${fromDate}-to-${toDate}`,
      ['Number', 'Date', 'Status', 'Purpose'],
      (apptQuery.data?.data ?? []).map((a) => [a.appointment_number, a.appointment_date, a.status, a.purpose ?? '']),
    );
  };
  const exportRequests = () => {
    downloadCsv(
      'service-requests',
      ['Reference', 'Subject', 'Status', 'Priority', 'Created'],
      (srQuery.data?.data ?? []).map((r) => [r.reference_number, r.subject, r.status, r.priority, formatDate(r.created_at)]),
    );
  };
  const exportCertificates = () => {
    downloadCsv(
      'certificate-requests',
      ['Request No.', 'Status', 'Applied', 'Completed'],
      (certQuery.data?.data ?? []).map((c) => [c.request_number, c.status, c.application_date, c.completion_date ?? '']),
    );
  };
  const exportDues = () => {
    downloadCsv(
      'outstanding-dues',
      ['Student', 'Total (paise)', 'Paid (paise)', 'Adjustment (paise)', 'Status'],
      (duesQuery.data?.data ?? []).map((d) => [d.student_id, d.total_paise, d.paid_paise, d.adjustment_paise, d.status]),
    );
  };

  return (
    <div>
      <PageHeader title="Reports & Exports" description="Live reports and CSV exports. Access respects your permissions." />

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="space-y-2">
            <Label htmlFor="from">From</Label>
            <Input id="from" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to">To</Label>
            <Input id="to" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Collections (range)" value={formatRupees(totalCollection)} tone="success" icon={<Wallet className="w-5 h-5" />} />
        <StatCard label="Appointments (range)" value={apptQuery.data?.data.length ?? 0} icon={<Calendar className="w-5 h-5" />} />
        <StatCard label="Service requests" value={srQuery.data?.data.length ?? 0} tone="info" icon={<MessageCircle className="w-5 h-5" />} />
        <StatCard label="Certificate requests" value={certQuery.data?.data.length ?? 0} tone="warning" icon={<FileCheck className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2"><Receipt className="w-4 h-4" /> Collections</h2>
            <Button size="sm" variant="secondary" onClick={exportCollections}><Download size={14} /> CSV</Button>
          </div>
          {collectionQuery.isLoading ? <Skeleton /> : collections.length ? (
            <div className="max-h-64 overflow-y-auto">
              <table className="table-wrap">
                <thead><tr className="text-left border-b"><th className="py-1 pr-3 font-medium text-slate-500">Receipt</th><th className="py-1 pr-3 font-medium text-slate-500">Date</th><th className="py-1 font-medium text-slate-500 text-right">Amount</th></tr></thead>
                <tbody>
                  {collections.slice(0, 25).map((c) => (
                    <tr key={c.receipt_number} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-1 pr-3 font-mono text-xs">{c.receipt_number}</td>
                      <td className="py-1 pr-3 text-xs">{formatDate(c.issued_at)}</td>
                      <td className="py-1 text-right text-xs">{formatRupees(c.amount_paise)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No collections in range" />}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2"><Calendar className="w-4 h-4" /> Appointments</h2>
            <Button size="sm" variant="secondary" onClick={exportAppointments}><Download size={14} /> CSV</Button>
          </div>
          {apptQuery.isLoading ? <Skeleton /> : apptQuery.data?.data.length ? (
            <div className="max-h-64 overflow-y-auto">
              <table className="table-wrap">
                <thead><tr className="text-left border-b"><th className="py-1 pr-3 font-medium text-slate-500">Number</th><th className="py-1 pr-3 font-medium text-slate-500">Date</th><th className="py-1 font-medium text-slate-500">Status</th></tr></thead>
                <tbody>
                  {apptQuery.data.data.slice(0, 25).map((a) => (
                    <tr key={a.appointment_number} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-1 pr-3 font-mono text-xs">{a.appointment_number}</td>
                      <td className="py-1 pr-3 text-xs">{formatDate(a.appointment_date)}</td>
                      <td className="py-1 text-xs capitalize">{a.status.replace('_', ' ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState title="No appointments in range" />}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Service requests</h2>
            <Button size="sm" variant="secondary" onClick={exportRequests}><Download size={14} /> CSV</Button>
          </div>
          {srQuery.isLoading ? <Skeleton /> : srQuery.data?.data.length ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">{srQuery.data.data.length} requests. Export for full detail.</p>
          ) : <EmptyState title="No service requests" />}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2"><FileCheck className="w-4 h-4" /> Certificates & dues</h2>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={exportCertificates}><Download size={14} /> Certs</Button>
              <Button size="sm" variant="secondary" onClick={exportDues}><Download size={14} /> Dues</Button>
            </div>
          </div>
          {duesQuery.isLoading ? <Skeleton /> : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {certQuery.data?.data.length ?? 0} certificate requests; {duesQuery.data?.data.length ?? 0} outstanding fee assignments.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
