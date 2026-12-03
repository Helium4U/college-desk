/*
 * Accounts dashboard — collections, payments, verification, receipt generation.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { paymentRecordSchema, type PaymentRecordInput } from '@/validation';
import { getCollectionsSummary, listPayments, recordOfflinePayment, verifyPayment } from '@/services/fees';
import { listStudents } from '@/services/students';
import { getCollectionReport } from '@/services/reports';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatRupees, formatDate, rupeesToPaise } from '@/formatting';
import { downloadCsv } from '@/utils/csv';
import { Wallet, CheckCircle2, Clock, AlertTriangle, Plus, Download, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Payment } from '@/types';

const MODES = ['cash', 'bank_transfer', 'upi', 'card', 'cheque', 'other'] as const;

export default function AccountsDashboard() {
  const { toast } = useToast();
  const [page, setPage] = React.useState(1);
  const [recordOpen, setRecordOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [verifyingId, setVerifyingId] = React.useState<string | null>(null);

  const summaryQuery = useQuery({ queryKey: ['collections-summary'], queryFn: getCollectionsSummary });
  const paymentsQuery = useQuery({ queryKey: ['payments', page], queryFn: () => listPayments({ page, pageSize: 20 }) });
  const studentsQuery = useQuery({ queryKey: ['students-for-payment'], queryFn: () => listStudents({ pageSize: 200 }) });

  const summary = summaryQuery.data?.data;
  const totalPages = Math.max(1, Math.ceil((paymentsQuery.data?.total ?? 0) / 20));

  const [paidAtDefault] = React.useState(() => new Date().toISOString().slice(0, 10));

  const form = useForm<PaymentRecordInput>({
    resolver: zodResolver(paymentRecordSchema),
    defaultValues: { amount_paise: 0, mode: 'cash', reference_number: '', paid_at: paidAtDefault },
  });

  const onRecord = async (data: PaymentRecordInput) => {
    if (!data.student_id) {
      toast({ title: 'Select a student', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    const { error } = await recordOfflinePayment({
      studentId: data.student_id,
      amountPaise: data.amount_paise,
      mode: data.mode,
      referenceNumber: data.reference_number || undefined,
      paidAt: new Date(data.paid_at).toISOString(),
    });
    setSubmitting(false);
    if (error) {
      toast({ title: 'Failed to record payment', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Payment recorded', description: 'It is pending verification. Verify it to issue a receipt.', variant: 'success' });
      setRecordOpen(false);
      form.reset();
      paymentsQuery.refetch();
      summaryQuery.refetch();
    }
  };

  const onVerify = async (paymentId: string) => {
    setVerifyingId(paymentId);
    const { error, receiptNumber } = await verifyPayment(paymentId);
    setVerifyingId(null);
    if (error) {
      toast({ title: 'Verification failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Payment verified', description: `Receipt ${receiptNumber} issued.`, variant: 'success' });
      paymentsQuery.refetch();
      summaryQuery.refetch();
    }
  };

  const exportCollections = async () => {
    const from = new Date();
    from.setDate(from.getDate() - 30);
    const { data } = await getCollectionReport({ fromDate: from.toISOString() });
    downloadCsv(
      'collections-last-30-days',
      ['Receipt', 'Date', 'Amount (paise)', 'Mode', 'Status', 'Cancelled'],
      data.map((r) => [r.receipt_number, formatDate(r.issued_at), r.amount_paise, r.mode, r.status, r.is_cancelled]),
    );
  };

  return (
    <div>
      <PageHeader
        title="Accounts Dashboard"
        description="Collections, payments and receipts."
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={exportCollections}><Download size={16} /> Collections CSV</Button>
            <Button onClick={() => setRecordOpen(true)}><Plus size={16} /> Record payment</Button>
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Today's collections" value={formatRupees(summary?.todayPaise ?? 0)} tone="success" icon={<Wallet className="w-5 h-5" />} />
        <StatCard label="Total verified" value={formatRupees(summary?.totalPaise ?? 0)} icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Pending payments" value={formatRupees(summary?.pendingPaise ?? 0)} tone="warning" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Failed transactions" value={summary?.failedCount ?? 0} tone="danger" icon={<AlertTriangle className="w-5 h-5" />} />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900 dark:text-white">Recent payments</h2>
          <span className="text-xs text-slate-500">Verify a payment to issue its receipt</span>
        </div>
        {paymentsQuery.isLoading ? (
          <Skeleton />
        ) : paymentsQuery.data?.data.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="table-wrap">
                <thead>
                  <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Transaction</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Mode</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Date</th>
                    <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                    <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsQuery.data.data.map((p: Payment) => (
                    <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-2 pr-4 font-mono text-xs">{p.transaction_id}</td>
                      <td className="py-2 pr-4">{formatRupees(p.amount_paise)}</td>
                      <td className="py-2 pr-4 capitalize">{p.mode.replace('_', ' ')}</td>
                      <td className="py-2 pr-4">{formatDate(p.created_at)}</td>
                      <td className="py-2 pr-4"><StatusBadge status={p.status} /></td>
                      <td className="py-2">
                        {p.status === 'pending' && (
                          <Button size="sm" variant="success" isLoading={verifyingId === p.id} onClick={() => onVerify(p.id)}>
                            <ShieldCheck size={14} /> Verify
                          </Button>
                        )}
                        {p.status === 'verified' && <span className="text-xs text-teal-700 dark:text-teal-400">Receipt issued</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-slate-500">Page {page} of {totalPages} • {paymentsQuery.data.total} total</p>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                <Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState icon={<Wallet className="w-10 h-10" />} title="No payments yet" description="Record an offline payment to get started." />
        )}
      </Card>

      <Dialog open={recordOpen} onClose={() => setRecordOpen(false)}>
        <DialogHeader><DialogTitle>Record offline payment</DialogTitle></DialogHeader>
        <form onSubmit={form.handleSubmit(onRecord)}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student_id">Student *</Label>
              <Select id="student_id" {...form.register('student_id')}>
                <option value="">Select student</option>
                {studentsQuery.data?.data.map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>
                ))}
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  onChange={(e) => form.setValue('amount_paise', rupeesToPaise(Number(e.target.value)))}
                />
                {form.formState.errors.amount_paise && <p className="text-xs text-red-600">{form.formState.errors.amount_paise.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="mode">Mode *</Label>
                <Select id="mode" {...form.register('mode')}>
                  {MODES.map((m) => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reference_number">Reference number</Label>
                <Input id="reference_number" {...form.register('reference_number')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paid_at">Paid on *</Label>
                <Input id="paid_at" type="date" {...form.register('paid_at')} />
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRecordOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Record payment</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
