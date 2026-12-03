/*
 * Top navigation bar with mobile menu toggle, search, and user profile.
 */

import * as React from 'react';
import { useLocation, NavLink } from 'react-router-dom';
import { Menu, Search, Bell } from 'lucide-react';

interface TopNavProps {
  onMenuToggle: () => void;
  isSidebarOpen: boolean;
}

export function TopNav({ onMenuToggle, isSidebarOpen }: TopNavProps) {
  const location = useLocation();

  const publicRoutes = ['/', '/about', '/services', '/admission', '/book-appointment', '/track', '/contact', '/faq', '/privacy', '/terms', '/staff/login', '/student/login', '/student/register'];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 dark:bg-slate-900/90 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-slate-900/60">
      <div className="flex items-center justify-between px-4 py-2 md:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="md:hidden rounded-md p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            aria-expanded={isSidebarOpen}
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          {location.pathname === '/' && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded bg-navy-900 flex items-center justify-center text-white font-bold text-xs">C</div>
              <span className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">CollegeDesk</span>
            </div>
          )}
        </div>

        <div className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="search"
              placeholder="Search students, appointments, requests..."
              className="w-full pl-10 pr-3 py-1.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Notifications">
            <Bell className="w-4 h-4" />
            <span className="sr-only">Notifications</span>
          </button>
          <nav className="hidden md:flex items-center gap-1">
            {publicRoutes.includes(location.pathname) ? null : (
              <NavLink to="/" end className="px-3 py-2 rounded-md text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Home</NavLink>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
