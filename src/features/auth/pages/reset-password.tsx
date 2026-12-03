/*
 * Password reset page (triggered by email link).
 */

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resetPasswordSchema, type ResetPasswordInput } from '@/validation';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const { toast } = useToast();
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirm_password: '' },
  });

  const onSubmit = async (data: ResetPasswordInput) => {
    setError(null);
    const { error: err } = await updatePassword(data.password);
    if (err) {
      setError(err);
      toast({ title: 'Reset failed', description: err, variant: 'destructive' });
    } else {
      setSuccess(true);
      toast({ title: 'Password updated', description: 'Your password has been changed.' });
    }
  };

  if (success) {
    return (
      <div className="card p-6 sm:p-8 text-center">
        <Lock className="w-10 h-10 text-teal-600 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Password reset</h2>
        <p className="text-slate-600 dark:text-slate-400">Your password has been updated successfully.</p>
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Reset Password</h2>
      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" placeholder="••••••••" {...form.register('password')} />
          {form.formState.errors.password && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.password.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm_password">Confirm new password</Label>
          <Input id="confirm_password" type="password" placeholder="••••••••" {...form.register('confirm_password')} />
          {form.formState.errors.confirm_password && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.confirm_password.message}</p>
          )}
        </div>
        <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}>
          Update password
        </Button>
      </form>
    </div>
  );
}
