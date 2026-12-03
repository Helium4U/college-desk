/*
 * Student receipts page — view and download receipts for verified payments.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useStudent } from '@/hooks/use-student';
import { getStudentReceipts, getReceiptById } from '@/services/fees';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog } from '@/components/ui/dialog';
import { ReceiptView } from '@/features/receipts/receipt-view';
import { formatRupees, formatDate } from '@/formatting';
import { Receipt as ReceiptIcon, Download } from 'lucide-react';
import type { Receipt, Payment, Institution } from '@/types';

export default function StudentReceipts() {
  const { student, isLoading } = useStudent();
  const [selected, setSelected] = React.useState<{ receipt: Receipt; payment: Payment | null } | null>(null);
  const [institution, setInstitution] = React.useState<Institution | null>(null);

  const receiptsQuery = useQuery({
    queryKey: ['student-receipts', student?.id],
    enabled: !!student?.id,
    queryFn: () => getStudentReceipts(student!.id),
  });

  React.useEffect(() => {
    supabase.from('institutions').select('*').limit(1).maybeSingle().then(({ data }) => {
      setInstitution(data as Institution | null);
    });
  }, []);

  const openReceipt = async (receiptId: string) => {
    const { data: receipt } = await getReceiptById(receiptId);
    if (!receipt) return;
    const { data: payment } = await supabase.from('payments').select('*').eq('receipt_id', receiptId).maybeSingle();
    setSelected({ receipt, payment: payment as Payment | null });
  };

  if (isLoading) return <Skeleton variant="rectangular" className="h-64" />;
  if (!student) return <Card>No student record linked to your account.</Card>;

  return (
    <div>
      <PageHeader title="My Receipts" description="Receipts are available only for verified payments." />

      <Card>
        {receiptsQuery.isLoading ? (
          <Skeleton />
        ) : receiptsQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Receipt No.</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Date</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {receiptsQuery.data.data.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{r.receipt_number}</td>
                    <td className="py-2 pr-4">{formatDate(r.issued_at)}</td>
                    <td className="py-2 pr-4">{formatRupees(r.amount_paise)}</td>
                    <td className="py-2 pr-4">{r.is_cancelled ? <span className="text-red-600 text-xs font-semibold">Cancelled</span> : <span className="text-teal-700 dark:text-teal-400 text-xs font-semibold">Valid</span>}</td>
                    <td className="py-2">
                      <Button size="sm" variant="secondary" onClick={() => openReceipt(r.id)}>
                        <Download size={14} /> View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<ReceiptIcon className="w-10 h-10" />}
            title="No receipts yet"
            description="Receipts appear here after the accounts office verifies your payment."
          />
        )}
      </Card>

      <Dialog open={!!selected} onClose={() => setSelected(null)}>
        <div className="p-6">
          {selected && (
            <ReceiptView
              receipt={selected.receipt}
              payment={selected.payment}
              student={student}
              institution={institution}
              onClose={() => setSelected(null)}
            />
          )}
        </div>
      </Dialog>
    </div>
  );
}
