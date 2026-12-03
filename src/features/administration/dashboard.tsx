/*
 * Administrator dashboard — real database stats and charts.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getAdminDashboardStats } from '@/services/dashboard';
import { getAdmissionStats } from '@/services/admissions';
import { PageHeader } from '@/components/layout/page-header';
import { StatCard } from '@/components/ui/stat-card';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupees } from '@/formatting';
import { Users, GraduationCap, Calendar, MessageCircle, FileCheck, Wallet, Clock } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';

export default function AdminDashboard() {
  const statsQuery = useQuery({ queryKey: ['admin-stats'], queryFn: getAdminDashboardStats });
  const admissionQuery = useQuery({ queryKey: ['admission-stats'], queryFn: getAdmissionStats });

  const stats = statsQuery.data?.data;
  const categoryData = Object.entries(admissionQuery.data?.data.byCategory ?? {}).map(([name, count]) => ({ name, count }));

  return (
    <div>
      <PageHeader title="Administrator Dashboard" description="Institution-wide overview from live data." />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Active students" value={stats?.activeStudents ?? 0} icon={<Users className="w-5 h-5" />} />
        <StatCard label="Applicants" value={stats?.totalApplicants ?? 0} tone="info" icon={<GraduationCap className="w-5 h-5" />} />
        <StatCard label="Today's appointments" value={stats?.todayAppointments ?? 0} tone="warning" icon={<Calendar className="w-5 h-5" />} />
        <StatCard label="Pending service requests" value={stats?.pendingServiceRequests ?? 0} tone="danger" icon={<MessageCircle className="w-5 h-5" />} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard label="Pending certificates" value={stats?.pendingCertificates ?? 0} tone="warning" icon={<FileCheck className="w-5 h-5" />} />
        <StatCard label="Verified collections" value={formatRupees(stats?.totalCollectionsPaise ?? 0)} tone="success" icon={<Wallet className="w-5 h-5" />} />
        <StatCard label="Payments awaiting verification" value={stats?.pendingPaymentsCount ?? 0} tone="info" icon={<Clock className="w-5 h-5" />} />
      </div>

      <Card>
        <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Admission enquiries by category</h2>
        {admissionQuery.isLoading ? (
          <Skeleton variant="rectangular" />
        ) : categoryData.length ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 8, right: 8, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-8 text-center">No admission data yet.</p>
        )}
      </Card>
    </div>
  );
}
