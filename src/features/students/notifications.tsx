/*
 * Student notifications page — in-app notification centre.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/auth-context';
import {
  getMyNotifications, markNotificationRead, markAllNotificationsRead,
  getNotificationPreferences, updateNotificationPreferences,
} from '@/services/notifications';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/formatting';
import { Bell, CheckCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StudentNotifications() {
  const { user } = useAuth();
  const { toast } = useToast();
  const userId = user?.id ?? '';

  const notificationsQuery = useQuery({
    queryKey: ['my-notifications-full', userId],
    enabled: !!userId,
    queryFn: () => getMyNotifications(userId, 100),
  });

  const prefsQuery = useQuery({
    queryKey: ['notification-prefs', userId],
    enabled: !!userId,
    queryFn: () => getNotificationPreferences(userId),
  });

  const markAll = async () => {
    const { error } = await markAllNotificationsRead(userId);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { notificationsQuery.refetch(); toast({ title: 'All marked as read', variant: 'success' }); }
  };

  const togglePref = async (key: 'email_enabled' | 'in_app_enabled', value: boolean) => {
    const { error } = await updateNotificationPreferences(userId, { [key]: value });
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else prefsQuery.refetch();
  };

  const prefs = prefsQuery.data?.data;

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Your in-app notification centre."
        actions={<Button variant="secondary" onClick={markAll}><CheckCheck size={16} /> Mark all read</Button>}
      />

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          {notificationsQuery.isLoading ? (
            <Skeleton />
          ) : notificationsQuery.data?.data.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {notificationsQuery.data.data.map((n) => (
                <li key={n.id} className={`py-3 flex items-start justify-between gap-3 ${n.is_read ? '' : 'bg-teal-50/50 dark:bg-teal-900/10 -mx-2 px-2 rounded'}`}>
                  <div>
                    <p className={`text-sm ${n.is_read ? 'text-slate-600 dark:text-slate-400' : 'font-semibold text-slate-900 dark:text-white'}`}>{n.title}</p>
                    {n.message && <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>}
                    <p className="text-[10px] text-slate-400 mt-1">{formatDateTime(n.created_at)}</p>
                  </div>
                  {!n.is_read && (
                    <Button size="sm" variant="ghost" onClick={async () => { await markNotificationRead(n.id); notificationsQuery.refetch(); }}>
                      Mark read
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={<Bell className="w-10 h-10" />} title="No notifications" description="You're all caught up." />
          )}
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Notification preferences</h3>
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">In-app notifications</span>
              <input type="checkbox" className="rounded text-teal-600" checked={prefs?.in_app_enabled ?? true} onChange={(e) => togglePref('in_app_enabled', e.target.checked)} />
            </label>
            <label className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">Email notifications</span>
              <input type="checkbox" className="rounded text-teal-600" checked={prefs?.email_enabled ?? true} onChange={(e) => togglePref('email_enabled', e.target.checked)} />
            </label>
            <p className="text-xs text-slate-500">
              Email delivery requires a configured email provider. In-app notifications always work.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
