/*
 * Student dashboard.
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import { useStudent } from '@/hooks/use-student';
import { getStudentDashboardStats } from '@/services/dashboard';
import { getMyNotifications } from '@/services/notifications';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { formatRupees, formatDateTime } from '@/formatting';
import {
  Calendar, FileCheck, MessageCircle, CreditCard, Bell,
  Wallet, Receipt, ArrowRight, UserCircle,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const { student, isLoading: studentLoading } = useStudent();
  const userId = user?.id ?? '';

  const statsQuery = useQuery({
    queryKey: ['student-dashboard-stats', student?.id, userId],
    enabled: !!student?.id && !!userId,
    queryFn: () => getStudentDashboardStats(student!.id, userId),
  });

  const notificationsQuery = useQuery({
    queryKey: ['recent-notifications', userId],
    enabled: !!userId,
    queryFn: () => getMyNotifications(userId, 5),
  });

  const stats = statsQuery.data?.data;

  const cards = [
    { label: 'Upcoming appointments', value: stats?.upcomingAppointments ?? 0, icon: <Calendar className="w-5 h-5" />, tone: 'info' as const, to: '/student/appointments' },
    { label: 'Pending certificates', value: stats?.pendingCertificates ?? 0, icon: <FileCheck className="w-5 h-5" />, tone: 'warning' as const, to: '/student/certificates' },
    { label: 'Open service requests', value: stats?.openServiceRequests ?? 0, icon: <MessageCircle className="w-5 h-5" />, tone: 'info' as const, to: '/student/service-requests' },
    { label: 'Unread notifications', value: stats?.unreadNotifications ?? 0, icon: <Bell className="w-5 h-5" />, tone: 'default' as const, to: '/student/notifications' },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome${profile?.full_name ? ', ' + profile.full_name : ''}`}
        description="Your student service overview."
        actions={<Link to="/student/profile" className="btn-secondary"><UserCircle size={16} /> My profile</Link>}
      />

      {studentLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} variant="rectangular" />)}
        </div>
      ) : !student ? (
        <Card className="mb-6 border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            No student record is linked to your account yet. Please contact the college office
            to link your student profile, or if you are an applicant, use the admission enquiry page.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map((c) => (
              <Link key={c.label} to={c.to} className="block hover:shadow-md transition-shadow rounded-xl">
                <StatCard label={c.label} value={c.value} icon={c.icon} tone={c.tone} />
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-4 mb-6">
            <Card className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Fee summary
                </h2>
                <Link to="/student/fees" className="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
                  View details <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              {stats ? (
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total fees</p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">{formatRupees(stats.totalFeePaise)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Paid</p>
                    <p className="text-lg font-semibold text-teal-700 dark:text-teal-400">{formatRupees(stats.paidFeePaise)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Outstanding</p>
                    <p className="text-lg font-semibold text-red-700 dark:text-red-400">{formatRupees(stats.outstandingPaise)}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No fee assignments yet.</p>
              )}
              <div className="mt-4 flex gap-2">
                <Link to="/student/receipts" className="btn-secondary text-xs"><Receipt size={14} /> Receipts</Link>
                <Link to="/student/fees" className="btn-secondary text-xs"><CreditCard size={14} /> Fee ledger</Link>
              </div>
            </Card>

            <Card>
              <h2 className="font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4" /> Recent notifications
              </h2>
              {notificationsQuery.data?.data.length ? (
                <ul className="space-y-2">
                  {notificationsQuery.data.data.slice(0, 4).map((n) => (
                    <li key={n.id} className="text-sm">
                      <p className={`font-medium ${n.is_read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'}`}>{n.title}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(n.created_at)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="No notifications" description="You're all caught up." />
              )}
              <Link to="/student/notifications" className="mt-3 inline-block text-xs text-teal-600 dark:text-teal-400 hover:underline">
                View all
              </Link>
            </Card>
          </div>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <UserCircle className="w-4 h-4" /> My academic details
            </h2>
            <dl className="grid sm:grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-500 dark:text-slate-400">Student ID</dt><dd className="font-medium text-slate-900 dark:text-white">{student.student_id}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Admission number</dt><dd className="font-medium text-slate-900 dark:text-white">{student.admission_number ?? '-'}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Admission category</dt><dd className="font-medium text-slate-900 dark:text-white">{student.admission_category ?? '-'}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Status</dt><dd><StatusBadge status={student.status} /></dd></div>
            </dl>
          </Card>
        </>
      )}
    </div>
  );
}
