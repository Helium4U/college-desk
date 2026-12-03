/*
 * Session expired page.
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Home } from 'lucide-react';

export default function SessionExpired() {
  return (
    <div className="page">
      <div className="card max-w-2xl mx-auto text-center py-12">
        <Clock className="w-16 h-16 text-amber-600 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Session expired</h1>
        <p className="text-slate-600 dark:text-slate-400 mb-6">
          Your session has expired. Please sign in again to continue.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/student/login" className="btn-primary"><Home size={18} /> Sign in</Link>
        </div>
      </div>
    </div>
  );
}
