import * as React from 'react';
import { clsx } from 'clsx';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ className, variant = 'text', ...props }, ref) => {
  const styles = {
    text: 'h-4 w-full rounded-full animate-pulse',
    circular: 'h-10 w-10 rounded-full animate-pulse',
    rectangular: 'h-24 w-full rounded-md animate-pulse',
  };
  return (
    <div ref={ref} className={clsx('bg-slate-200 dark:bg-slate-700', styles[variant], className)} {...props} />
  );
});

Skeleton.displayName = 'Skeleton';

export { Skeleton };
