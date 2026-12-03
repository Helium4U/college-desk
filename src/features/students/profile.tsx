/*
 * Student profile page — view/update permitted fields only.
 */

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { profileSchema, type ProfileInput } from '@/validation';
import { useAuth } from '@/features/auth/auth-context';
import { useStudent } from '@/hooks/use-student';
import { updateStudentProfile } from '@/services/students';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/formatting';

export default function StudentProfile() {
  const { profile } = useAuth();
  const { student, isLoading, refetch } = useStudent();
  const { toast } = useToast();
  const [saving, setSaving] = React.useState(false);

  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile?.full_name ?? '',
      phone: '',
      address: '',
      date_of_birth: '',
      gender: undefined,
      parent_name: '',
      parent_phone: '',
    },
  });

  React.useEffect(() => {
    if (student) {
      form.reset({
        full_name: student.full_name ?? '',
        phone: student.phone ?? '',
        address: student.address ?? '',
        date_of_birth: student.date_of_birth ?? '',
        gender: (student.gender as ProfileInput['gender']) ?? undefined,
        parent_name: student.parent_name ?? '',
        parent_phone: student.parent_phone ?? '',
      });
    }
  }, [student, form]);

  const onSubmit = async (data: ProfileInput) => {
    if (!student) return;
    setSaving(true);
    const { error } = await updateStudentProfile(student.id, {
      phone: data.phone || undefined,
      address: data.address || undefined,
      parent_name: data.parent_name || undefined,
      parent_phone: data.parent_phone || undefined,
    });
    setSaving(false);
    if (error) {
      toast({ title: 'Update failed', description: error, variant: 'destructive' });
    } else {
      toast({ title: 'Profile updated', description: 'Your changes have been saved.', variant: 'success' });
      refetch();
    }
  };

  if (isLoading) return <Skeleton variant="rectangular" className="h-64" />;

  return (
    <div>
      <PageHeader title="My Profile" description="Update the fields you are permitted to change." />

      {!student ? (
        <Card>No student record linked to your account.</Card>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Personal details</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name (read-only)</Label>
                <Input id="full_name" {...form.register('full_name')} disabled />
              </div>
              <div className="space-y-2">
                <Label>Student ID (read-only)</Label>
                <Input value={student.student_id} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...form.register('phone')} />
                {form.formState.errors.phone && <p className="text-xs text-red-600">{form.formState.errors.phone.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date of birth</Label>
                <Input id="date_of_birth" type="date" {...form.register('date_of_birth')} disabled />
                <p className="text-xs text-slate-500">Contact the office to change your date of birth.</p>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" rows={2} {...form.register('address')} />
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Parent / guardian</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="parent_name">Parent name</Label>
                <Input id="parent_name" {...form.register('parent_name')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_phone">Parent phone</Label>
                <Input id="parent_phone" {...form.register('parent_phone')} />
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900 dark:text-white mb-3">Academic details (read-only)</h2>
            <dl className="grid sm:grid-cols-2 gap-3 text-sm">
              <div><dt className="text-slate-500 dark:text-slate-400">Admission number</dt><dd className="font-medium">{student.admission_number ?? '-'}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Admission category</dt><dd className="font-medium">{student.admission_category ?? '-'}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Email</dt><dd className="font-medium">{student.email ?? '-'}</dd></div>
              <div><dt className="text-slate-500 dark:text-slate-400">Enrolled</dt><dd className="font-medium">{formatDate(student.created_at)}</dd></div>
            </dl>
          </Card>

          <Button type="submit" isLoading={saving}>Save changes</Button>
        </form>
      )}
    </div>
  );
}
