import * as React from 'react';
import { clsx } from 'clsx';

interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

const Label = React.forwardRef<HTMLLabelElement, LabelProps>(({ className, ...props }, ref) => {
  return (
    <label ref={ref} className={clsx('text-sm font-medium text-slate-700 dark:text-slate-200', className)} {...props} />
  );
});

Label.displayName = 'Label';

export { Label };
