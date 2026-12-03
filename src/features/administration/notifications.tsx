/*
 * Notifications & announcements configuration.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAnnouncements, createAnnouncement } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/formatting';
import { Megaphone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function NotificationsAdminPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['announcements'], queryFn: listAnnouncements });
  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');
  const [audience, setAudience] = React.useState<'all' | 'students' | 'staff' | 'applicants'>('all');
  const [published, setPublished] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const { error } = await createAnnouncement({ title: title.trim(), content: content || undefined, audience, published });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Announcement created', variant: 'success' }); setTitle(''); setContent(''); query.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Announcements & Notifications" description="Publish office announcements. Email/SMS delivery requires provider configuration." />
      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">New announcement</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="title">Title *</Label><Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="content">Content</Label><Textarea id="content" rows={3} value={content} onChange={(e) => setContent(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="audience">Audience</Label>
                <Select id="audience" value={audience} onChange={(e) => setAudience(e.target.value as typeof audience)}>
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="staff">Staff</option>
                  <option value="applicants">Applicants</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="published">Status</Label>
                <Select id="published" value={published ? 'yes' : 'no'} onChange={(e) => setPublished(e.target.value === 'yes')}>
                  <option value="yes">Published</option>
                  <option value="no">Draft</option>
                </Select>
              </div>
            </div>
            <Button type="submit" isLoading={saving}>Publish</Button>
          </form>
        </Card>
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Announcements</h2>
          {query.isLoading ? <Skeleton /> : query.data?.data.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {query.data.data.map((a) => (
                <li key={a.id} className="py-3">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900 dark:text-white text-sm">{a.title}</p>
                    <Badge variant={a.published ? 'success' : 'secondary'}>{a.published ? 'Published' : 'Draft'}</Badge>
                  </div>
                  {a.content && <p className="text-xs text-slate-500 mt-1">{a.content}</p>}
                  <p className="text-[10px] text-slate-400 mt-1">{a.published_at ? formatDateTime(a.published_at) : 'Not published'}</p>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={<Megaphone className="w-10 h-10" />} title="No announcements" />}
        </Card>
      </div>
    </div>
  );
}
