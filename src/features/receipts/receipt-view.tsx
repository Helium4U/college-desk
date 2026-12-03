/*
 * Printable fee receipt (A4 and compact layouts).
 * Printing uses the browser's native print-to-PDF, which is reliable and needs
 * no paid dependency. The receipt includes amount in words and a verification QR.
 */

import * as React from 'react';
import { formatRupees, formatDate, amountInWords } from '@/formatting';
import { Button } from '@/components/ui/button';
import { Printer, X } from 'lucide-react';
import type { Receipt, Payment, Student, Institution } from '@/types';

interface ReceiptViewProps {
  receipt: Receipt;
  payment: Payment | null;
  student: Student | null;
  institution: Institution | null;
  onClose: () => void;
}

function qrUrl(value: string): string {
  // Use a public QR image endpoint only for display. This is not a dependency.
  return `https://api.qrserver.com/v1/create-qr-code/?size=90x90&data=${encodeURIComponent(value)}`;
}

export function ReceiptView({ receipt, payment, student, institution, onClose }: ReceiptViewProps) {
  const handlePrint = () => {
    window.print();
  };

  const institutionName = institution?.name ?? 'Institution Name';
  const institutionAddress = institution?.address ?? '';
  const institutionPhone = institution?.phone ?? '';
  const institutionEmail = institution?.email ?? '';

  return (
    <div>
      {/* Toolbar (hidden when printing) */}
      <div className="flex items-center justify-between mb-4 print:hidden">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Receipt {receipt.receipt_number}</h2>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handlePrint}><Printer size={16} /> Print / PDF</Button>
          <Button variant="ghost" onClick={onClose} aria-label="Close"><X size={18} /></Button>
        </div>
      </div>

      {/* Receipt */}
      <div id="receipt-print" className="bg-white text-slate-900 p-8 border border-slate-200 rounded-lg print:border-0 print:p-0">
        <div className="flex items-start justify-between border-b pb-4 mb-4">
          <div>
            <h3 className="text-xl font-bold">{institutionName}</h3>
            <p className="text-xs text-slate-600 whitespace-pre-line">{institutionAddress}</p>
            <p className="text-xs text-slate-600">{institutionPhone} {institutionEmail && `• ${institutionEmail}`}</p>
          </div>
          {institution?.logo_url ? (
            <img src={institution.logo_url} alt="Logo" className="h-14 w-14 object-contain" />
          ) : (
            <div className="h-14 w-14 rounded bg-slate-900 text-white flex items-center justify-center font-bold">CD</div>
          )}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h4 className="text-base font-semibold uppercase tracking-wide">Fee Receipt</h4>
          <div className="text-right text-xs">
            <p><span className="text-slate-500">Receipt No:</span> <span className="font-mono font-semibold">{receipt.receipt_number}</span></p>
            <p><span className="text-slate-500">Date:</span> {formatDate(receipt.issued_at)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
          <div>
            <p className="text-xs text-slate-500">Student name</p>
            <p className="font-medium">{student?.full_name ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Student ID</p>
            <p className="font-medium">{student?.student_id ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Payment mode</p>
            <p className="font-medium capitalize">{payment?.mode?.replace('_', ' ') ?? '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Transaction reference</p>
            <p className="font-medium font-mono text-xs">{payment?.transaction_id ?? '-'}</p>
          </div>
        </div>

        <table className="w-full text-sm mb-4 border-t border-b">
          <thead>
            <tr className="text-left">
              <th className="py-2 font-medium text-slate-500">Description</th>
              <th className="py-2 text-right font-medium text-slate-500">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-2">Fee payment received</td>
              <td className="py-2 text-right">{formatRupees(receipt.amount_paise)}</td>
            </tr>
          </tbody>
        </table>

        <div className="flex items-end justify-between">
          <div className="text-sm">
            <p className="font-semibold">Total received: {formatRupees(receipt.amount_paise)}</p>
            <p className="text-xs text-slate-600 mt-1 italic">Amount in words: {amountInWords(receipt.amount_paise)}</p>
            {receipt.is_cancelled && (
              <p className="mt-2 text-red-600 font-bold text-xs">CANCELLED — {receipt.reversal_reason}</p>
            )}
          </div>
          <div className="text-center">
            <img src={qrUrl(`receipt:${receipt.receipt_number}`)} alt="Verification QR" className="h-20 w-20" />
            <p className="text-[10px] text-slate-500 mt-1">Scan to verify</p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t text-xs text-slate-500 flex justify-between">
          <span>This is a computer-generated receipt.</span>
          <span>Authorised Signatory</span>
        </div>
      </div>
    </div>
  );
}
