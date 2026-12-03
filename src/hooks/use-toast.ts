/*
 * Toast hook built on sonner. Provides a stable API similar to shadcn's useToast.
 */

import { toast as sonnerToast } from 'sonner';

interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
  duration?: number;
}

export function useToast() {
  const toast = ({ title, description, variant, duration }: ToastOptions) => {
    if (variant === 'destructive') {
      sonnerToast.error(title ?? 'Error', { description, duration });
    } else if (variant === 'success') {
      sonnerToast.success(title ?? 'Success', { description, duration });
    } else {
      sonnerToast(title ?? '', { description, duration });
    }
  };

  return { toast };
}
