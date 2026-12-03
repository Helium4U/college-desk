/*
 * Public admission enquiry form.
 */

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { admissionEnquirySchema, type AdmissionEnquiryInput } from '@/validation';
import { submitAdmissionEnquiry, listAdmissionCategories } from '@/services/admissions';
import { listCourses } from '@/services/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { AdmissionCategory, Course } from '@/types';

export default function AdmissionEnquiryPage() {
  const [categories, setCategories] = React.useState<AdmissionCategory[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [result, setResult] = React.useState<{ reference?: string; error?: string } | null>(null);

  const form = useForm<AdmissionEnquiryInput>({
    resolver: zodResolver(admissionEnquirySchema),
    defaultValues: {
      full_name: '',
      mobile: '',
      email: '',
      parent_name: '',
      parent_phone: '',
      course_id: '',
      admission_category: '',
      entrance_exam: '',
      entrance_rank: '',
      previous_qualification: '',
      enquiry_source: '',
      preferred_appointment_date: '',
      description: '',
    },
  });

  React.useEffect(() => {
    Promise.all([listAdmissionCategories(), listCourses()]).then(([catRes, courseRes]) => {
      setCategories(catRes.data);
      setCourses(courseRes.data);
      setLoading(false);
    });
  }, []);

  const onSubmit = async (data: AdmissionEnquiryInput) => {
    setResult(null);
    const { error, reference } = await submitAdmissionEnquiry(data);
    if (error) {
      setResult({ error });
    } else {
      setResult({ reference });
      form.reset();
    }
  };

  return (
    <div className="page max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Admission Enquiry</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6">
        Submit your admission enquiry. Our admission team will review it and contact you.
        This portal does not verify official KCET/COMEDK ranks and does not guarantee admission.
      </p>

      {result?.reference && (
        <Card className="mb-6 border-teal-300 bg-teal-50 dark:border-teal-800 dark:bg-teal-900/20">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Enquiry submitted</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your reference number is <span className="font-mono font-semibold">{result.reference}</span>.
                Please save it to track your enquiry.
              </p>
            </div>
          </div>
        </Card>
      )}

      {result?.error && (
        <Card className="mb-6 border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{result.error}</p>
          </div>
        </Card>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Applicant details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name *</Label>
              <Input id="full_name" {...form.register('full_name')} />
              {form.formState.errors.full_name && <p className="text-xs text-red-600">{form.formState.errors.full_name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile number *</Label>
              <Input id="mobile" type="tel" {...form.register('mobile')} />
              {form.formState.errors.mobile && <p className="text-xs text-red-600">{form.formState.errors.mobile.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" {...form.register('email')} />
              {form.formState.errors.email && <p className="text-xs text-red-600">{form.formState.errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent_name">Parent / guardian name</Label>
              <Input id="parent_name" {...form.register('parent_name')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="parent_phone">Parent / guardian contact</Label>
              <Input id="parent_phone" type="tel" {...form.register('parent_phone')} />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Admission details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course_id">Preferred course *</Label>
              <Select id="course_id" {...form.register('course_id')} disabled={loading}>
                <option value="">Select a course</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
              {form.formState.errors.course_id && <p className="text-xs text-red-600">{form.formState.errors.course_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="admission_category">Admission category *</Label>
              <Select id="admission_category" {...form.register('admission_category')} disabled={loading}>
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </Select>
              {form.formState.errors.admission_category && <p className="text-xs text-red-600">{form.formState.errors.admission_category.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrance_exam">Entrance examination</Label>
              <Input id="entrance_exam" placeholder="e.g. KCET, COMEDK" {...form.register('entrance_exam')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="entrance_rank">Entrance rank</Label>
              <Input id="entrance_rank" {...form.register('entrance_rank')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="previous_qualification">Previous qualification</Label>
              <Input id="previous_qualification" {...form.register('previous_qualification')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="passing_year">Passing year</Label>
              <Input
                id="passing_year"
                type="number"
                value={form.watch('passing_year') ?? ''}
                onChange={(e) => form.setValue('passing_year', e.target.value ? Number(e.target.value) : undefined)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="enquiry_source">Where did you hear about us?</Label>
              <Input id="enquiry_source" {...form.register('enquiry_source')} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preferred_appointment_date">Preferred appointment date</Label>
              <Input id="preferred_appointment_date" type="date" {...form.register('preferred_appointment_date')} />
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <Label htmlFor="description">Enquiry description</Label>
            <Textarea id="description" rows={4} {...form.register('description')} />
          </div>
        </Card>

        <Card>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500" {...form.register('consent')} />
            <span className="text-sm text-slate-600 dark:text-slate-300">
              I consent to the college processing my information for the purpose of this
              admission enquiry and agree to the privacy notice.
            </span>
          </label>
          {form.formState.errors.consent && <p className="text-xs text-red-600 mt-1">{form.formState.errors.consent.message}</p>}
        </Card>

        <Button type="submit" size="lg" isLoading={form.formState.isSubmitting}>
          Submit enquiry
        </Button>
      </form>
    </div>
  );
}
