/*
 * Unauthorized access page.
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Unauthorized() {
  return (
    <div className="page">
      <div className="card max-w-2xl mx-auto text-center py-12">
        <ShieldAlert className="w-16 h-16 text-red-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Unauthorized</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          You do not have permission to access this page. If you believe this is an error,
          please contact your administrator.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/" className="btn-secondary"><Home size={18} /> Home</Link>
          <Button variant="outline">Go back</Button>
        </div>
      </div>
    </div>
  );
}
