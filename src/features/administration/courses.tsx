/*
 * Courses management.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listCourses, createCourse, listDepartments } from '@/services/admin';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function CoursesPage() {
  const { toast } = useToast();
  const coursesQuery = useQuery({ queryKey: ['admin-courses'], queryFn: listCourses });
  const deptsQuery = useQuery({ queryKey: ['admin-departments'], queryFn: listDepartments });
  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [dept, setDept] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await createCourse({ name: name.trim(), code: code.trim(), department_id: dept || undefined });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Course created', variant: 'success' }); setName(''); setCode(''); setDept(''); coursesQuery.refetch(); }
  };

  return (
    <div>
      <PageHeader title="Courses" description="Manage courses offered by the institution." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add course</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Course name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2"><Label htmlFor="code">Code</Label><Input id="code" value={code} onChange={(e) => setCode(e.target.value)} /></div>
            <div className="space-y-2">
              <Label htmlFor="dept">Department</Label>
              <Select id="dept" value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="">None</option>
                {deptsQuery.data?.data.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            <Button type="submit" isLoading={saving}>Add course</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Courses</h2>
          {coursesQuery.isLoading ? <Skeleton /> : coursesQuery.data?.data.length ? (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 pr-4 font-medium text-slate-500">Code</th><th className="py-2 font-medium text-slate-500">Status</th></tr></thead>
              <tbody>
                {coursesQuery.data.data.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{c.name}</td>
                    <td className="py-2 pr-4 font-mono text-xs">{c.code ?? '-'}</td>
                    <td className="py-2 text-xs">{c.is_active ? 'Active' : 'Inactive'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <EmptyState icon={<GraduationCap className="w-10 h-10" />} title="No courses" />}
        </Card>
      </div>
    </div>
  );
}
