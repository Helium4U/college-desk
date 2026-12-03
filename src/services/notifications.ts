/*
 * Notifications service.
 */

import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types';

export async function getMyNotifications(userId: string, limit = 50): Promise<{ data: Notification[]; error: string | null }> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data: (data ?? []) as Notification[], error: error ? error.message : null };
}

export async function getUnreadCount(userId: string): Promise<{ count: number; error: string | null }> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('is_read', false);
  return { count: count ?? 0, error: error ? error.message : null };
}

export async function markNotificationRead(id: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('id', id);
  return { error: error ? error.message : null };
}

export async function markAllNotificationsRead(userId: string): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('user_id', userId)
    .eq('is_read', false);
  return { error: error ? error.message : null };
}

export async function getNotificationPreferences(userId: string) {
  const { data, error } = await supabase
    .from('notification_preferences')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  return { data, error: error ? error.message : null };
}

export async function updateNotificationPreferences(
  userId: string,
  updates: { email_enabled?: boolean; sms_enabled?: boolean; whatsapp_enabled?: boolean; in_app_enabled?: boolean },
): Promise<{ error: string | null }> {
  const { error } = await supabase.from('notification_preferences').upsert({
    user_id: userId,
    ...updates,
  });
  return { error: error ? error.message : null };
}

export async function createNotification(input: {
  userId: string;
  type: string;
  title: string;
  message?: string;
  data?: Record<string, unknown>;
}): Promise<{ error: string | null }> {
  const { error } = await supabase.from('notifications').insert({
    user_id: input.userId,
    type: input.type,
    title: input.title,
    message: input.message ?? null,
    data: input.data ?? null,
  });
  return { error: error ? error.message : null };
}
