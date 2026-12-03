/*
 * Public site shell: header navigation, main content, footer.
 */

import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import * as React from 'react';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Admission', to: '/admission' },
  { label: 'Appointments', to: '/book-appointment' },
  { label: 'Track', to: '/track' },
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
];

export function PublicShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 dark:border-slate-800 dark:bg-slate-900/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-navy-900 flex items-center justify-center text-white text-sm font-bold">C</div>
              <div className="leading-tight">
                <span className="block text-sm font-bold text-slate-900 dark:text-white tracking-tight">CollegeDesk</span>
                <span className="block text-[10px] text-slate-500 dark:text-slate-400">College Office & Student Services</span>
              </div>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-teal-700 bg-teal-50 dark:text-teal-300 dark:bg-teal-900/30'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="hidden md:flex items-center gap-2">
              <Link to="/staff/login" className="btn-ghost">Staff</Link>
              <Link to="/student/login" className="btn-secondary">Sign in</Link>
              <Link to="/student/register" className="btn-primary">Register</Link>
            </div>
            <button
              className="md:hidden rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
          {open && (
            <div className="md:hidden pb-4 space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="block px-3 py-2 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="flex gap-2 pt-2">
                <Link to="/student/login" className="btn-secondary flex-1" onClick={() => setOpen(false)}>Sign in</Link>
                <Link to="/student/register" className="btn-primary flex-1" onClick={() => setOpen(false)}>Register</Link>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">CollegeDesk</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">College Office Management and Student Services</p>
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
              <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">About</Link>
              <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white">Privacy</Link>
              <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">Terms</Link>
              <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
