/*
 * Privacy policy page — public.
 */

import * as React from 'react';

export default function Privacy() {
  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Privacy Policy</h1>
      <div className="card max-w-2xl">
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          CollegeDesk collects personal information only for documented college purposes:
          admissions, fee payments, certificate requests and service requests. Personal
          data is not shared with third parties except as required by law or with your
          consent. Uploaded documents are stored in private storage and accessed only by
          authorized staff.
        </p>
      </div>
    </div>
  );
}
