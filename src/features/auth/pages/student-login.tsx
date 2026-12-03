/*
 * Student login page.
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/validation';
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StudentLogin() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: LoginInput) => {
    setError(null);
    const { error: err } = await signIn(data.email, data.password);
    if (err) {
      setError(err);
      toast({ title: 'Login failed', description: err, variant: 'destructive' });
    } else {
      toast({ title: 'Welcome back', description: 'You have been signed in.' });
    }
  };

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded bg-navy-900 flex items-center justify-center text-white text-sm font-bold">C</div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Login</h2>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
        Sign in to access your dashboard, fees, receipts and service requests.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@college.edu"
            {...form.register('email')}
          />
          {form.formState.errors.email && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            {...form.register('password')}
          />
          {form.formState.errors.password && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.password.message}</p>
          )}
        </div>
        <div className="flex items-center justify-end">
          <Link to="/reset-password" className="text-xs text-teal-600 dark:text-teal-400 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-sm text-center text-slate-600 dark:text-slate-400">
        New student?{' '}
        <Link to="/student/register" className="text-teal-600 dark:text-teal-400 font-medium hover:underline">Register here</Link>
      </p>
      <p className="mt-2 text-sm text-center text-slate-600 dark:text-slate-400">
        Staff?{' '}
        <Link to="/staff/login" className="text-teal-600 dark:text-teal-400 font-medium hover:underline">Staff login</Link>
      </p>
    </div>
  );
}
