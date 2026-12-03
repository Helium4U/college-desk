/*
 * Student registration page.
 * Public registration is restricted to student/parent/applicant roles only.
 */

import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema } from '@/validation';
import type { z } from 'zod';

type RegisterFormInput = z.input<typeof registerSchema>;
import { useAuth } from '@/features/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StudentRegister() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const { toast } = useToast();
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      full_name: '',
      email: '',
      mobile: '',
      password: '',
      confirm_password: '',
      role: 'student',
    },
  });

  const onSubmit = async (data: RegisterFormInput) => {
    setError(null);
    const { error: err } = await signUp({
      email: data.email,
      password: data.password,
      full_name: data.full_name,
      mobile: data.mobile,
      role: (data.role ?? 'student') as 'student' | 'parent' | 'applicant',
    });
    if (err) {
      setError(err);
      toast({ title: 'Registration failed', description: err, variant: 'destructive' });
    } else {
      toast({
        title: 'Account created',
        description: 'Please verify your email before signing in.',
      });
      navigate('/student/login');
    }
  };

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded bg-navy-900 flex items-center justify-center text-white text-sm font-bold">C</div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Student Registration</h2>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
        Create your account. Public registration is limited to student, parent and
        applicant roles. Staff and administrator accounts are created by an administrator.
      </p>

      {error && (
        <div className="mb-4 p-3 rounded bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" placeholder="Full name" {...form.register('full_name')} />
          {form.formState.errors.full_name && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.full_name.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="name@college.edu" {...form.register('email')} />
          {form.formState.errors.email && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="mobile">Mobile number</Label>
          <Input id="mobile" type="tel" placeholder="+91 90000 00000" {...form.register('mobile')} />
          {form.formState.errors.mobile && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.mobile.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Register as</Label>
          <Select id="role" {...form.register('role')}>
            <option value="student">Student</option>
            <option value="parent">Parent / Guardian</option>
            <option value="applicant">Prospective Applicant</option>
          </Select>
          {form.formState.errors.role && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.role.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="••••••••" {...form.register('password')} />
          {form.formState.errors.password && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.password.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm_password">Confirm password</Label>
          <Input id="confirm_password" type="password" placeholder="••••••••" {...form.register('confirm_password')} />
          {form.formState.errors.confirm_password && (
            <p className="text-xs text-red-600 dark:text-red-400">{form.formState.errors.confirm_password.message}</p>
          )}
        </div>
        <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-sm text-center text-slate-600 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/student/login" className="text-teal-600 dark:text-teal-400 font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
