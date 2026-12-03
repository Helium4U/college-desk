/*
 * Fee structure management — create structures and assign fees to students.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { feeStructureSchema } from '@/validation';
import type { z } from 'zod';
type FeeStructureFormInput = z.input<typeof feeStructureSchema>;
import { listFeeStructures, listFeeCategories, createFeeStructure, assignFeeToStudent } from '@/services/fees';
import { listCourses, listAcademicYears } from '@/services/admin';
import { listStudents } from '@/services/students';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatRupees, rupeesToPaise } from '@/formatting';
import { Wallet, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { FeeStructure } from '@/types';

export default function FeeStructurePage() {
  const { toast } = useToast();
  const structuresQuery = useQuery({ queryKey: ['fee-structures'], queryFn: listFeeStructures });
  const categoriesQuery = useQuery({ queryKey: ['fee-categories'], queryFn: listFeeCategories });
  const coursesQuery = useQuery({ queryKey: ['admin-courses'], queryFn: listCourses });
  const yearsQuery = useQuery({ queryKey: ['academic-years'], queryFn: listAcademicYears });
  const studentsQuery = useQuery({ queryKey: ['students-for-fees'], queryFn: () => listStudents({ pageSize: 200 }) });

  const [open, setOpen] = React.useState(false);
  const [assignFor, setAssignFor] = React.useState<FeeStructure | null>(null);
  const [studentId, setStudentId] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const form = useForm<FeeStructureFormInput>({
    resolver: zodResolver(feeStructureSchema),
    defaultValues: {
      academic_year_id: '', course_id: '', semester: '', student_category: '', fee_category_id: '',
      amount_paise: 0, due_date: '', installments: 1, concession_paise: 0, scholarship_paise: 0,
    },
  });

  const onCreate = async (data: FeeStructureFormInput) => {
    setSubmitting(true);
    const { error } = await createFeeStructure(data as never);
    setSubmitting(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Fee structure created', variant: 'success' }); setOpen(false); form.reset(); structuresQuery.refetch(); }
  };

  const onAssign = async () => {
    if (!assignFor || !studentId) return;
    setSubmitting(true);
    const { error } = await assignFeeToStudent(studentId, assignFor.id);
    setSubmitting(false);
    if (error) toast({ title: 'Failed', description: error, variant: 'destructive' });
    else { toast({ title: 'Fee assigned to student', variant: 'success' }); setAssignFor(null); setStudentId(''); }
  };

  return (
    <div>
      <PageHeader
        title="Fee Structures"
        description="Configure fee structures per course and assign them to students."
        actions={<Button onClick={() => setOpen(true)}><Plus size={16} /> New fee structure</Button>}
      />

      <Card>
        {structuresQuery.isLoading ? <Skeleton /> : structuresQuery.data?.data.length ? (
          <div className="overflow-x-auto">
            <table className="table-wrap">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Amount</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Semester</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Category</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Due date</th>
                  <th className="py-2 pr-4 font-medium text-slate-500 dark:text-slate-400">Installments</th>
                  <th className="py-2 font-medium text-slate-500 dark:text-slate-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {structuresQuery.data.data.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{formatRupees(s.amount_paise)}</td>
                    <td className="py-2 pr-4">{s.semester ?? '-'}</td>
                    <td className="py-2 pr-4">{s.student_category ?? '-'}</td>
                    <td className="py-2 pr-4">{s.due_date ?? '-'}</td>
                    <td className="py-2 pr-4">{s.installments}</td>
                    <td className="py-2"><Button size="sm" variant="secondary" onClick={() => setAssignFor(s)}>Assign</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon={<Wallet className="w-10 h-10" />} title="No fee structures" description="Create a fee structure to get started." />}
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogHeader><DialogTitle>New fee structure</DialogTitle></DialogHeader>
        <form onSubmit={form.handleSubmit(onCreate)}>
          <DialogContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="academic_year_id">Academic year *</Label>
                <Select id="academic_year_id" {...form.register('academic_year_id')}>
                  <option value="">Select</option>
                  {yearsQuery.data?.data.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course_id">Course *</Label>
                <Select id="course_id" {...form.register('course_id')}>
                  <option value="">Select</option>
                  {coursesQuery.data?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fee_category_id">Fee category *</Label>
                <Select id="fee_category_id" {...form.register('fee_category_id')}>
                  <option value="">Select</option>
                  {categoriesQuery.data?.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="semester">Semester</Label>
                <Input id="semester" placeholder="Semester 1" {...form.register('semester')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹) *</Label>
                <Input id="amount" type="number" step="0.01" min="0" onChange={(e) => form.setValue('amount_paise', rupeesToPaise(Number(e.target.value)))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="due_date">Due date</Label>
                <Input id="due_date" type="date" {...form.register('due_date')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="installments">Installments</Label>
                <Input id="installments" type="number" min="1" max="24" {...form.register('installments', { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student_category">Student category</Label>
                <Input id="student_category" placeholder="e.g. General" {...form.register('student_category')} />
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={submitting}>Create</Button>
          </DialogFooter>
        </form>
      </Dialog>

      <Dialog open={!!assignFor} onClose={() => setAssignFor(null)}>
        <DialogHeader><DialogTitle>Assign fee to student</DialogTitle></DialogHeader>
        <DialogContent className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Assigning {assignFor ? formatRupees(assignFor.amount_paise) : ''} to a student.
            Concessions and scholarships from the structure are applied as adjustments.
          </p>
          <div className="space-y-2">
            <Label htmlFor="assign-student">Student *</Label>
            <Select id="assign-student" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              <option value="">Select student</option>
              {studentsQuery.data?.data.map((s) => <option key={s.id} value={s.id}>{s.full_name} ({s.student_id})</option>)}
            </Select>
          </div>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAssignFor(null)}>Cancel</Button>
          <Button onClick={onAssign} isLoading={submitting} disabled={!studentId}>Assign</Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
