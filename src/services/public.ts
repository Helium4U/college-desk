/*
 * Public (unauthenticated) reads used by the marketing site.
 *
 * RLS allows anonymous SELECT on institutions, institution settings, active
 * admission categories and published announcements; nothing else is exposed.
 */

import { supabase } from '@/lib/supabase';
import type { Announcement, Institution } from '@/types';

export async function getPublicInstitution(): Promise<{
  data: Institution | null;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from('institutions')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) return { data: null, error: error.message };
  return { data: data as Institution | null, error: null };
}

export async function getPublishedAnnouncements(
  limit = 5,
): Promise<{ data: Announcement[]; error: string | null }> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .eq('published', true)
    .or(`expires_at.is.null,expires_at.gte.${now}`)
    .order('published_at', { ascending: false, nullsFirst: false })
    .limit(limit);
  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as Announcement[], error: null };
}
