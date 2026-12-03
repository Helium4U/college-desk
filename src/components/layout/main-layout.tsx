/*
 * Main application layout for authenticated dashboards.
 * Provides a collapsible sidebar, top nav, and page content area.
 */

import * as React from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { TopNav } from '@/components/layout/top-nav';
import { useAuth } from '@/features/auth/auth-context';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { role, can, signOut, profile, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const userName = profile?.full_name ?? profile?.email ?? null;

  const hideSidebar = false;

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      {!hideSidebar && (
        <Sidebar
          role={role ?? null}
          can={(resource, action) => can(resource as never, action as never)}
          onLogout={() => signOut()}
          userName={userName}
        />
      )}
      <div className="flex flex-col flex-1 relative">
        {!hideSidebar && (
          <TopNav onMenuToggle={() => setIsSidebarOpen((p) => !p)} isSidebarOpen={isSidebarOpen} />
        )}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 ${hideSidebar ? 'lg:ml-0' : 'lg:ml-64'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
