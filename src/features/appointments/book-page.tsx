/*
 * Public appointment booking page.
 * Loads appointment types + available slots from the server; slots are checked
 * again server-side when the booking RPC runs (prevents overbooking).
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { appointmentSchema, type AppointmentInput } from '@/validation';
import { listAppointmentTypes, listAvailableSlots, bookAppointment } from '@/services/appointments';
import { useAuth } from '@/features/auth/auth-context';
import { useStudent } from '@/hooks/use-student';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { CheckCircle2, AlertTriangle, Calendar } from 'lucide-react';
import type { AppointmentType, AppointmentSlot } from '@/types';
import { formatDate } from '@/formatting';

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const { student } = useStudent();
  const [applicantId, setApplicantId] = React.useState<string | null>(null);
  const [types, setTypes] = React.useState<AppointmentType[]>([]);
  const [slots, setSlots] = React.useState<AppointmentSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = React.useState<string>('');
  const [result, setResult] = React.useState<{ number?: string; error?: string } | null>(null);
  const [loadingTypes, setLoadingTypes] = React.useState(true);
  const [loadingSlots, setLoadingSlots] = React.useState(false);

  const form = useForm<AppointmentInput>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      appointment_type_id: '',
      purpose: '',
      appointment_date: '',
      start_time: '',
      remarks: '',
    },
  });

  const typeId = form.watch('appointment_type_id');

  React.useEffect(() => {
    if (!user) {
      setApplicantId(null);
      return;
    }
    supabase
      .from('applicants')
      .select('id')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => setApplicantId(data?.id ?? null));
  }, [user]);

  React.useEffect(() => {
    listAppointmentTypes().then((res) => {
      setTypes(res.data);
      setLoadingTypes(false);
    });
  }, []);

  React.useEffect(() => {
    if (!typeId) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    const today = new Date().toISOString().slice(0, 10);
    const future = new Date();
    future.setDate(future.getDate() + 60);
    listAvailableSlots(typeId, today, future.toISOString().slice(0, 10)).then((res) => {
      setSlots(res.data);
      setLoadingSlots(false);
    });
  }, [typeId]);

  const onSelectSlot = (slot: AppointmentSlot) => {
    setSelectedSlot(slot.id);
    form.setValue('appointment_date', slot.date);
    form.setValue('start_time', slot.start_time);
  };

  const onSubmit = async (data: AppointmentInput) => {
    setResult(null);
    if (!selectedSlot) {
      setResult({ error: 'Please select an available time slot.' });
      return;
    }
    if (!student?.id && !applicantId) {
      setResult({ error: 'We could not find a student or applicant record linked to your account. Please contact the office.' });
      return;
    }
    const { error, appointmentNumber } = await bookAppointment({
      slotId: selectedSlot,
      appointmentTypeId: data.appointment_type_id,
      studentId: student?.id ?? null,
      applicantId: applicantId,
      departmentId: data.department_id ?? null,
      purpose: data.purpose,
      remarks: data.remarks ?? null,
    });
    if (error) {
      setResult({ error });
      // Refresh slots since the chosen one may now be full
      const today = new Date().toISOString().slice(0, 10);
      const future = new Date();
      future.setDate(future.getDate() + 60);
      const res = await listAvailableSlots(data.appointment_type_id, today, future.toISOString().slice(0, 10));
      setSlots(res.data);
      setSelectedSlot('');
    } else {
      setResult({ number: appointmentNumber });
      form.reset();
      setSelectedSlot('');
      setSlots([]);
    }
  };

  // Group slots by date for display
  const slotsByDate = slots.reduce<Record<string, AppointmentSlot[]>>((acc, slot) => {
    (acc[slot.date] ??= []).push(slot);
    return acc;
  }, {});

  if (!user) {
    return (
      <div className="page max-w-xl">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Book an Appointment</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          Appointments are linked to your student or applicant record, so you need to sign in first.
        </p>
        <Card>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
            Sign in to book an office appointment. If you have not applied yet, submit an
            admission enquiry first and use the reference number you receive.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to="/student/login" className="btn-primary">Sign in</Link>
            <Link to="/student/register" className="btn-secondary">Create an account</Link>
            <Link to="/admission" className="btn-ghost">Admission enquiry</Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="page max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Book an Appointment</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6">
        Book a slot with the relevant office. Availability is checked again when you submit
        so you never double-book a full slot.
      </p>

      {result?.number && (
        <Card className="mb-6 border-teal-300 bg-teal-50 dark:border-teal-800 dark:bg-teal-900/20">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">Appointment booked</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your appointment number is <span className="font-mono font-semibold">{result.number}</span>.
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
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Appointment details</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="appointment_type_id">Appointment type *</Label>
              <Select id="appointment_type_id" {...form.register('appointment_type_id')} disabled={loadingTypes}>
                <option value="">Select type</option>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </Select>
              {form.formState.errors.appointment_type_id && <p className="text-xs text-red-600">{form.formState.errors.appointment_type_id.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose *</Label>
              <Input id="purpose" placeholder="Briefly describe the purpose" {...form.register('purpose')} />
              {form.formState.errors.purpose && <p className="text-xs text-red-600">{form.formState.errors.purpose.message}</p>}
            </div>
          </div>
          <div className="space-y-2 mt-4">
            <Label htmlFor="remarks">Remarks (optional)</Label>
            <Textarea id="remarks" rows={2} {...form.register('remarks')} />
          </div>
        </Card>

        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-1">Select a time slot *</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            {typeId ? 'Choose one of the available slots below.' : 'Select an appointment type to see available slots.'}
          </p>
          {loadingSlots && <p className="text-sm text-slate-500">Loading slots…</p>}
          {!loadingSlots && typeId && slots.length === 0 && (
            <p className="text-sm text-slate-500">No slots available for this type. Please check later or contact the office.</p>
          )}
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {Object.entries(slotsByDate).map(([date, daySlots]) => (
              <div key={date}>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {formatDate(date)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {daySlots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onSelectSlot(slot)}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors ${
                        selectedSlot === slot.id
                          ? 'border-teal-500 bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {slot.start_time?.slice(0, 5)} – {slot.end_time?.slice(0, 5)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {selectedSlot && (
            <p className="mt-3 text-sm text-teal-700 dark:text-teal-300 font-medium">
              Selected: {form.watch('appointment_date')} at {form.watch('start_time')?.slice(0, 5)}
            </p>
          )}
        </Card>

        <Card>
          <label className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" className="mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500" {...form.register('consent')} />
            <span className="text-sm text-slate-600 dark:text-slate-300">
              I consent to receiving booking-related notifications from the college.
            </span>
          </label>
          {form.formState.errors.consent && <p className="text-xs text-red-600 mt-1">{form.formState.errors.consent.message}</p>}
        </Card>

        <Button type="submit" size="lg" isLoading={form.formState.isSubmitting}>
          Confirm booking
        </Button>
      </form>
    </div>
  );
}
