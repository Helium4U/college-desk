/*
 * Student fee ledger.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useStudent } from '@/hooks/use-student';
import { getStudentFeeSummary } from '@/services/students';
import { getStudentPayments } from '@/services/fees';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRupees, formatDate } from '@/formatting';
import { Wallet, Receipt, AlertCircle } from 'lucide-react';

export default function StudentFees() {
  const { student, isLoading } = useStudent();

  const feeQuery = useQuery({
    queryKey: ['student-fees', student?.id],
    enabled: !!student?.id,
    queryFn: () => getStudentFeeSummary(student!.id),
  });

  const paymentsQuery = useQuery({
    queryKey: ['student-payments', student?.id],
    enabled: !!student?.id,
    queryFn: () => getStudentPayments(student!.id),
  });

  if (isLoading) return <Skeleton variant="rectangular" className="h-64" />;
  if (!student) return <Card>No student record linked to your account.</Card>;

  const summary = feeQuery.data?.data;

  return (
    <div>
      <PageHeader title="Fees" description="Your fee structure, ledger and payment history." />

      {summary && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total assigned" value={formatRupees(summary.totalPaise)} icon={<Wallet className="w-5 h-5" />} />
          <StatCard label="Paid" value={formatRupees(summary.paidPaise)} tone="success" icon={<Receipt className="w-5 h-5" />} />
          <StatCard label="Adjustments" value={formatRupees(summary.adjustmentPaise)} tone="info" />
          <StatCard label="Outstanding" value={formatRupees(summary.outstandingPaise)} tone="danger" icon={<AlertCircle className="w-5 h-5" />} />
        </div>
      )}

      <Card className="mb-6">
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Fee assignments</h2>
        {feeQuery.isLoading ? (
          <Skeleton />
        ) : summary?.assignments.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Category</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Paid</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Due date</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.assignments.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 text-slate-900 dark:text-white">{a.fee_category}</td>
                    <td className="py-2 pr-4">{formatRupees(a.amount_paise)}</td>
                    <td className="py-2 pr-4 text-teal-700 dark:text-teal-400">{formatRupees(a.paid_paise)}</td>
                    <td className="py-2 pr-4">{formatDate(a.due_date)}</td>
                    <td className="py-2"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No fees assigned" description="Fee assignments will appear here once configured by the accounts office." />
        )}
      </Card>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Payment history</h2>
        {paymentsQuery.isLoading ? (
          <Skeleton />
        ) : paymentsQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Transaction</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Mode</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Date</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Status</th>
                </tr>
              </thead>
              <tbody>
                {paymentsQuery.data.data.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{p.transaction_id}</td>
                    <td className="py-2 pr-4">{formatRupees(p.amount_paise)}</td>
                    <td className="py-2 pr-4 capitalize">{p.mode.replace('_', ' ')}</td>
                    <td className="py-2 pr-4">{formatDate(p.created_at)}</td>
                    <td className="py-2"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No payments yet" description="Verified payments will appear here." />
        )}
      </Card>
    </div>
  );
}
