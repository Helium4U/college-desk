/*
 * About page — public.
 */

import * as React from 'react';

export default function About() {
  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">About the College Office</h1>
      <div className="card max-w-2xl">
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
          CollegeDesk is the integrated office management and student service portal for
          managing admissions, appointments, student records, fees, payment receipts,
          certificate applications, enquiries, complaints, departmental requests, staff
          activities, notifications, and reports.
        </p>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          The portal digitizes college office activities, provides a self-service portal
          for students and prospective applicants, reduces paperwork and waiting queues,
          and maintains accurate records, permissions, and audit logs.
        </p>
      </div>
    </div>
  );
}
