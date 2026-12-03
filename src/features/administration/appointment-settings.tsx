/*
 * Appointment settings — appointment types, slot duration, office hours.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { listAppointmentTypes } from '@/services/appointments';
import { supabase } from '@/lib/supabase';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export default function AppointmentSettingsPage() {
  const { toast } = useToast();
  const query = useQuery({ queryKey: ['appointment-types-admin'], queryFn: listAppointmentTypes });
  const [types, setTypes] = React.useState<{ id: string; name: string; is_active: boolean; slot_duration_minutes: number; max_bookings_per_slot: number }[]>([]);
  const [name, setName] = React.useState('');
  const [duration, setDuration] = React.useState('30');
  const [capacity, setCapacity] = React.useState('1');
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    const { data } = await supabase.from('appointment_types').select('id, name, is_active, slot_duration_minutes, max_bookings_per_slot').order('name');
    setTypes(data ?? []);
  }, []);
  React.useEffect(() => { load(); }, [load]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { error } = await supabase.from('appointment_types').insert({
      name: name.trim(), slot_duration_minutes: Number(duration), max_bookings_per_slot: Number(capacity),
    });
    setSaving(false);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else { toast({ title: 'Appointment type added', variant: 'success' }); setName(''); load(); query.refetch(); }
  };

  const toggle = async (id: string, active: boolean) => {
    const { error } = await supabase.from('appointment_types').update({ is_active: !active }).eq('id', id);
    if (error) toast({ title: 'Failed', description: error.message, variant: 'destructive' });
    else load();
  };

  return (
    <div>
      <PageHeader title="Appointment Settings" description="Configure appointment types and slot capacity. Working hours and holidays are configured separately." />
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Add appointment type</h2>
          <form onSubmit={onCreate} className="space-y-3">
            <div className="space-y-2"><Label htmlFor="name">Name *</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            <div className="space-y-2">
              <Label htmlFor="duration">Slot duration (minutes)</Label>
              <Select id="duration" value={duration} onChange={(e) => setDuration(e.target.value)}>
                {[15, 20, 30, 45, 60].map((d) => <option key={d} value={d}>{d}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Max bookings per slot</Label>
              <Input id="capacity" type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
            </div>
            <Button type="submit" isLoading={saving}>Add</Button>
          </form>
        </Card>
        <Card className="lg:col-span-2">
          <h2 className="font-semibold text-slate-900 dark:text-white mb-4">Appointment types</h2>
          {query.isLoading ? <Skeleton /> : (
            <table className="table-wrap">
              <thead><tr className="text-left border-b"><th className="py-2 pr-4 font-medium text-slate-500">Name</th><th className="py-2 pr-4 font-medium text-slate-500">Duration</th><th className="py-2 pr-4 font-medium text-slate-500">Capacity</th><th className="py-2 pr-4 font-medium text-slate-500">Status</th><th className="py-2 font-medium text-slate-500">Action</th></tr></thead>
              <tbody>
                {types.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2 pr-4">{t.name}</td>
                    <td className="py-2 pr-4">{t.slot_duration_minutes}m</td>
                    <td className="py-2 pr-4">{t.max_bookings_per_slot}</td>
                    <td className="py-2 pr-4"><Badge variant={t.is_active ? 'success' : 'secondary'}>{t.is_active ? 'Active' : 'Disabled'}</Badge></td>
                    <td className="py-2"><Button size="sm" variant="secondary" onClick={() => toggle(t.id, t.is_active)}>{t.is_active ? 'Disable' : 'Enable'}</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </div>
    </div>
  );
}
