/*
 * Student certificate requests page — submit + track.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { certificateRequestSchema, type CertificateRequestInput } from '@/validation';
import type { z } from 'zod';

type CertificateRequestFormInput = z.input<typeof certificateRequestSchema>;
import { useStudent } from '@/hooks/use-student';
import { listCertificateTypes, submitCertificateRequest, getStudentCertificateRequests } from '@/services/certificates';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatDate } from '@/formatting';
import { FileCheck, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StudentCertificates() {
  const { student, isLoading } = useStudent();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const typesQuery = useQuery({ queryKey: ['certificate-types'], queryFn: listCertificateTypes });
  const requestsQuery = useQuery({
    queryKey: ['student-certificate-requests', student?.id],
    enabled: !!student?.id,
    queryFn: () => getStudentCertificateRequests(student!.id),
  });

  const form = useForm<CertificateRequestFormInput>({
    resolver: zodResolver(certificateRequestSchema),
    defaultValues: { certificate_type_id: '', purpose: '', required_by_date: '', delivery_preference: 'collection' },
  });

  const onSubmit = async (data: CertificateRequestFormInput) => {
    if (!student) return;
    setSubmitting(true);
    const { error, requestNumber } = await submitCertificateRequest(student.id, data as CertificateRequestInput);
    setSubmitting(false);
    if (error) {
      toast({ title: 'Submission failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Request submitted', description: `Reference: ${requestNumber}`, variant: 'success' });
      setOpen(false);
      form.reset();
      requestsQuery.refetch();
    }
  };

  if (isLoading) return <Skeleton variant="rectangular" className="h-64" />;
  if (!student) return <Card>No student record linked to your account.</Card>;

  return (
    <div>
      <PageHeader
        title="Certificate Requests"
        description="Submit and track certificate applications."
        actions={<Button onClick={() => setOpen(true)}><Plus size={16} /> New request</Button>}
      />

      <Card>
        {requestsQuery.isLoading ? (
          <Skeleton />
        ) : requestsQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Request No.</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Applied</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Purpose</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {requestsQuery.data.data.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{r.request_number}</td>
                    <td className="py-2 pr-4">{formatDate(r.application_date)}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{r.purpose}</td>
                    <td className="py-2 pr-4"><StatusBadge status={r.status} /></td>
                    <td className="py-2 max-w-xs truncate text-slate-600 dark:text-slate-400">{r.student_visible_remarks ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<FileCheck className="w-10 h-10" />} title="No certificate requests" description="Submit a certificate request to get started." />
        )}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeader>
          <DialogTitle>New certificate request</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="certificate_type_id">Certificate type *</Label>
              <Select id="certificate_type_id" {...form.register('certificate_type_id')}>
                <option value="">Select type</option>
                {typesQuery.data?.data.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
              {form.formState.errors.certificate_type_id && <p className="text-xs text-red-600">{form.formState.errors.certificate_type_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose *</Label>
              <Input id="purpose" {...form.register('purpose')} />
              {form.formState.errors.purpose && <p className="text-xs text-red-600">{form.formState.errors.purpose.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="required_by_date">Required by</Label>
                <Input id="required_by_date" type="date" {...form.register('required_by_date')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivery_preference">Delivery</Label>
                <Select id="delivery_preference" {...form.register('delivery_preference')}>
                  <option value="collection">Collection</option>
                  <option value="delivery">Delivery</option>
                </Select>
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Submit request</Button>
          </DialogFooter>
        </form>
      </Dialog>
    </div>
  );
}
