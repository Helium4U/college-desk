/*
 * FAQ page — public.
 */

import * as React from 'react';

const faqs = [
  {
    q: 'Who can use CollegeDesk?',
    a: 'Students, parents, prospective applicants, office staff and administrators can use the portal according to their assigned roles.',
  },
  {
    q: 'How do I register as a student?',
    a: 'Go to Student registration, fill in your details and verify your email. Public registration cannot create administrator or staff accounts.',
  },
  {
    q: 'Can I pay fees online?',
    a: 'Online payments are available only when a payment gateway is configured. Otherwise, record payments through the accounts office and collect a receipt.',
  },
  {
    q: 'How do I track my application?',
    a: 'Use the Track page with your reference number, or log in to your student dashboard to view request status.',
  },
];

export default function FAQ() {
  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h1>
      <div className="space-y-3">
        {faqs.map(({ q, a }, i) => (
          <div key={i} className="card">
            <h4 className="font-semibold text-slate-900 dark:text-white">{q}</h4>
            <p className="text-slate-600 dark:text-slate-400 mt-2">{a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
