/*
 * Simple dialog (modal) primitive built on the browser <dialog> element.
 * Accessible by default: focus management, Escape to close, backdrop click to close.
 */

import * as React from 'react';
import { clsx } from 'clsx';

interface DialogProps extends React.HTMLAttributes<HTMLDialogElement> {
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const Dialog = React.forwardRef<HTMLDialogElement, DialogProps>(({ open, onClose, children, className, ...props }, ref) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <dialog
      ref={ref}
      open={open}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className={clsx(
        'fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 border-none bg-transparent',
        className,
      )}
      {...props}
    >
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={clsx(
          'relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl',
          className,
        )}
        role="dialog"
        aria-modal="true"
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-md p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
          aria-label="Close dialog"
        >
          <span className="sr-only">Close dialog</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
        </button>
      </div>
    </dialog>
  );
});

Dialog.displayName = 'Dialog';

interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}
const DialogHeader = React.forwardRef<HTMLDivElement, DialogHeaderProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={clsx('px-6 pb-4 pt-6 sm:flex sm:items-center sm:space-x-4 sm:px-8', className)} {...props} />
));
DialogHeader.displayName = 'DialogHeader';

interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}
const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={clsx('text-base font-semibold leading-none tracking-tight', className)} {...props} />
));
DialogTitle.displayName = 'DialogTitle';

interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {}
const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={clsx('px-6 sm:px-8', className)} {...props} />
));
DialogContent.displayName = 'DialogContent';

interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {}
const DialogFooter = React.forwardRef<HTMLDivElement, DialogFooterProps>(({ className, ...props }, ref) => (
  <div ref={ref} className={clsx('flex items-center space-x-3 px-6 py-4 sm:flex-row-reverse sm:px-8', className)} {...props} />
));
DialogFooter.displayName = 'DialogFooter';

export { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter };
