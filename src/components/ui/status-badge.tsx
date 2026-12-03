import { Badge } from '@/components/ui/badge';
import { titleCase } from '@/formatting';

const statusVariants: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'> = {
  submitted: 'info',
  new: 'info',
  pending: 'warning',
  assigned: 'info',
  under_review: 'warning',
  additional_info_required: 'warning',
  approved: 'success',
  processing: 'info',
  ready_for_collection: 'success',
  completed: 'success',
  resolved: 'success',
  closed: 'default',
  rejected: 'danger',
  cancelled: 'danger',
  failed: 'danger',
  reversed: 'danger',
  refunded: 'warning',
  verified: 'success',
  confirmed: 'success',
  paid: 'success',
  partial: 'warning',
  overdue: 'danger',
  waived: 'default',
  active: 'success',
  inactive: 'default',
  contacted: 'info',
  appointment_scheduled: 'info',
  visited: 'info',
  documents_pending: 'warning',
  follow_up_required: 'warning',
  waiting_for_student: 'warning',
  in_progress: 'info',
  reopened: 'warning',
  no_show: 'danger',
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <Badge variant="secondary">-</Badge>;
  const variant = statusVariants[status] ?? 'default';
  return <Badge variant={variant}>{titleCase(status)}</Badge>;
}
