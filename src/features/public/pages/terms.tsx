/*
 * Terms of service page — public.
 */

import * as React from 'react';

export default function Terms() {
  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Terms of Service</h1>
      <div className="card max-w-2xl">
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          By using CollegeDesk you agree to provide accurate information and to use the
          portal only for legitimate college-related purposes. Misuse of the portal,
          including attempting to access another user's records, may result in account
          suspension. Financial transactions are verified before receipts are issued.
        </p>
      </div>
    </div>
  );
}
