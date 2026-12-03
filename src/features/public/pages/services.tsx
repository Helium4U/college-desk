/*
 * Services page — public.
 */

import * as React from 'react';

const services = [
  { name: 'Admission Enquiry', desc: 'Management Quota, KCET, COMEDK and general admission enquiries.' },
  { name: 'Fee Payment', desc: 'Pay tuition and other fees; receive official receipts.' },
  { name: 'Certificate Requests', desc: 'Bonafide, study, transfer and conduct certificates.' },
  { name: 'Appointment Booking', desc: 'Book appointments with admission, accounts and other offices.' },
  { name: 'Complaints', desc: 'Submit and track service requests and grievances.' },
  { name: 'Scholarship Services', desc: 'Enquiries, application checklists and document tracking.' },
  { name: 'Examination Services', desc: 'Exam applications, hall tickets and revaluation tracking.' },
  { name: 'Hostel & Transport', desc: 'Enquiries and application status for hostel and transport.' },
  { name: 'Student Records', desc: 'Record corrections, ID card replacement and general letters.' },
];

export default function Services() {
  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Available Services</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8">
        CollegeDesk provides the following office services. Some services require login;
        others are open to prospective applicants.
      </p>
      <div className="grid md:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.name} className="card">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-2">{s.name}</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
