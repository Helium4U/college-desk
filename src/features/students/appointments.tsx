/*
 * Student appointments page — history + cancel.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useStudent } from '@/hooks/use-student';
import { getStudentAppointments, cancelAppointment } from '@/services/appointments';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { formatDate } from '@/formatting';
import { Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StudentAppointments() {
  const { student, isLoading } = useStudent();
  const { toast } = useToast();
  const [cancelId, setCancelId] = React.useState<string | null>(null);
  const [cancelling, setCancelling] = React.useState(false);

  const query = useQuery({
    queryKey: ['student-appointments', student?.id],
    enabled: !!student?.id,
    queryFn: () => getStudentAppointments(student!.id),
  });

  const handleCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    const { error } = await cancelAppointment(cancelId, 'Cancelled by student');
    setCancelling(false);
    setCancelId(null);
    if (error) {
      toast({ title: 'Cancellation failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Appointment cancelled', variant: 'success' });
      query.refetch();
    }
  };

  if (isLoading) return <Skeleton variant="rectangular" className="h-64" />;
  if (!student) return <Card>No student record linked to your account.</Card>;

  return (
    <div>
      <PageHeader
        title="My Appointments"
        description="View and manage your office appointments."
        actions={<Link to="/book-appointment" className="btn-primary"><Calendar size={16} /> Book appointment</Link>}
      />

      <Card>
        {query.isLoading ? (
          <Skeleton />
        ) : query.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Number</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Date</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Time</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Purpose</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Status</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {query.data.data.map((a) => (
                  <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4 font-mono text-xs">{a.appointment_number}</td>
                    <td className="py-2 pr-4">{formatDate(a.appointment_date)}</td>
                    <td className="py-2 pr-4">{a.start_time?.slice(0, 5)}</td>
                    <td className="py-2 pr-4 max-w-xs truncate">{a.purpose}</td>
                    <td className="py-2 pr-4"><StatusBadge status={a.status} /></td>
                    <td className="py-2">
                      {['pending', 'confirmed'].includes(a.status) && (
                        <Button size="sm" variant="danger" onClick={() => setCancelId(a.id)}>Cancel</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={<Calendar className="w-10 h-10" />} title="No appointments" description="Book your first appointment from the button above." />
        )}
      </Card>

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel appointment?"
        description="This will free your slot. You can book a new appointment afterwards."
        confirmLabel="Yes, cancel"
        destructive
        loading={cancelling}
      />
    </div>
  );
}
