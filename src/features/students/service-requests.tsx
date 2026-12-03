/*
 * Student service requests (enquiries, complaints) page.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { serviceRequestSchema, type ServiceRequestInput } from '@/validation';
import type { z } from 'zod';

type ServiceRequestFormInput = z.input<typeof serviceRequestSchema>;
import { useAuth } from '@/features/auth/auth-context';
import {
  listServiceCategories, submitServiceRequest, getMyServiceRequests,
  getServiceRequestComments, addServiceRequestComment,
} from '@/services/service-requests';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatDateTime } from '@/formatting';
import { MessageCircle, Plus, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { ServiceRequestComment } from '@/types';

export default function StudentServiceRequests() {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [comment, setComment] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const categoriesQuery = useQuery({ queryKey: ['service-categories'], queryFn: listServiceCategories });
  const requestsQuery = useQuery({
    queryKey: ['my-service-requests', user?.id],
    enabled: !!user?.id,
    queryFn: () => getMyServiceRequests(user!.id),
  });
  const commentsQuery = useQuery({
    queryKey: ['sr-comments', selectedId],
    enabled: !!selectedId,
    queryFn: () => getServiceRequestComments(selectedId!),
  });

  const form = useForm<ServiceRequestFormInput>({
    resolver: zodResolver(serviceRequestSchema),
    defaultValues: { service_category_id: '', subject: '', description: '', priority: 'medium' },
  });

  const onSubmit = async (data: ServiceRequestFormInput) => {
    if (!user) return;
    setSubmitting(true);
    const requesterType = profile?.role === 'parent' ? 'parent' : 'student';
    const { error, reference } = await submitServiceRequest(user.id, requesterType, data as ServiceRequestInput);
    setSubmitting(false);
    if (error) {
      toast({ title: 'Submission failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Request submitted', description: `Reference: ${reference}`, variant: 'success' });
      setOpen(false);
      form.reset();
      requestsQuery.refetch();
    }
  };

  const sendComment = async () => {
    if (!selectedId || !comment.trim()) return;
    const { error } = await addServiceRequestComment({ requestId: selectedId, comment, isInternal: false, authorType: 'student' });
    if (error) {
      toast({ title: 'Failed to send', description: error, variant: 'destructive' });
    } else {
      setComment('');
      commentsQuery.refetch();
    }
  };

  return (
    <div>
      <PageHeader
        title="Enquiries & Complaints"
        description="Submit and track service requests."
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
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Reference</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Subject</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Priority</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {requestsQuery.data.data.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{r.reference_number}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{r.subject}</td>
                    <td className="py-2 pr-4 capitalize">{r.priority}</td>
                    <td className="py-2 pr-4"><StatusBadge status={r.status} /></td>
                    <td className="py-2">
                      <Button size="sm" variant="secondary" onClick={() => setSelectedId(r.id)}>Open</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<MessageCircle className="w-10 h-10" />} title="No requests yet" description="Submit an enquiry or complaint to get started." />
        )}
      </Card>

      {/* New request dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeader><DialogTitle>New service request</DialogTitle></DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service_category_id">Category *</Label>
              <Select id="service_category_id" {...form.register('service_category_id')}>
                <option value="">Select category</option>
                {categoriesQuery.data?.data.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              {form.formState.errors.service_category_id && <p className="text-xs text-red-600">{form.formState.errors.service_category_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              <Input id="subject" {...form.register('subject')} />
              {form.formState.errors.subject && <p className="text-xs text-red-600">{form.formState.errors.subject.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea id="description" rows={4} {...form.register('description')} />
              {form.formState.errors.description && <p className="text-xs text-red-600">{form.formState.errors.description.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Select id="priority" {...form.register('priority')}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Submit</Button>
          </DialogFooter>
        </form>
      </Dialog>

      {/* Detail dialog */}
      <Dialog open={!!selectedId} onClose={() => setSelectedId(null)}>
        <DialogHeader><DialogTitle>Request thread</DialogTitle></DialogHeader>
        <DialogContent>
          <div className="max-h-72 overflow-y-auto space-y-3 mb-4">
            {commentsQuery.isLoading && <Skeleton />}
            {commentsQuery.data?.data.length ? (
              commentsQuery.data.data.map((c: ServiceRequestComment) => (
                <div key={c.id} className={`p-2 rounded-md text-sm ${c.author_type === 'staff' ? 'bg-slate-100 dark:bg-slate-800' : 'bg-teal-50 dark:bg-teal-900/20'}`}>
                  <p className="text-xs font-medium text-slate-500 mb-1">{c.author_type} • {formatDateTime(c.created_at)}</p>
                  <p className="text-slate-800 dark:text-slate-200">{c.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No messages yet.</p>
            )}
          </div>
          <div className="flex gap-2">
            <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Type a reply…" />
            <Button onClick={sendComment} disabled={!comment.trim()}><Send size={16} /></Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
