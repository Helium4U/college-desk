/*
 * CollegeDesk public home page.
 *
 * Institution contact details and notices are read from the database so the
 * public site never displays invented contact data or fake announcements.
 */

import * as React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, Clock, ShieldCheck, MapPin } from 'lucide-react';
import { getPublicInstitution, getPublishedAnnouncements } from '@/services/public';
import { formatDate } from '@/formatting';

const services = [
  { name: 'Admission Enquiry', desc: 'Submit an enquiry for the categories your college has enabled' },
  { name: 'Fees & Receipts', desc: 'View your fee ledger and download receipts for verified payments' },
  { name: 'Certificate Requests', desc: 'Bonafide, study, transfer and conduct certificate requests' },
  { name: 'Appointment Booking', desc: 'Book an office appointment from published availability' },
  { name: 'Complaints & Grievances', desc: 'Submit and track service requests with the office' },
  { name: 'Notifications', desc: 'See updates published by the college office' },
];

export default function Home() {
  const institutionQuery = useQuery({
    queryKey: ['public-institution'],
    queryFn: getPublicInstitution,
  });
  const noticesQuery = useQuery({
    queryKey: ['public-announcements'],
    queryFn: () => getPublishedAnnouncements(5),
  });

  const institution = institutionQuery.data?.data ?? null;
  const notices = noticesQuery.data?.data ?? [];

  return (
    <div className="page">
      {/* Hero */}
      <div className="rounded-xl border border-slate-200 bg-navy-900 p-8 sm:p-12 text-white dark:border-slate-700 mb-8 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded bg-teal-500 flex items-center justify-center text-white text-sm font-bold">C</div>
            <h1 className="text-2xl font-bold tracking-tight">CollegeDesk</h1>
          </div>
          <p className="text-teal-100 text-sm uppercase tracking-wider font-semibold mb-4">
            College Office Management and Student Services
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-6 leading-tight">
            Digitize your college office. Simplify student services.
          </h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl">
            A complete portal for admissions, appointments, fees, certificates, enquiries and complaints —
            reducing paperwork and waiting queues for students and staff.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/admission" className="btn-primary lg:px-6 py-3 text-base">Start an admission enquiry</Link>
            <Link to="/book-appointment" className="btn-secondary lg:px-6 py-3 text-base">Book an appointment</Link>
          </div>
        </div>
      </div>

      {/* How it works */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">How the portal works</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { step: '1', title: 'Register', desc: 'Create a student, parent or applicant account.' },
            { step: '2', title: 'Submit', desc: 'Send an admission enquiry, an appointment request or a service request.' },
            { step: '3', title: 'Track', desc: 'Follow your applications, appointments and requests using the reference number.' },
          ].map((item) => (
            <div key={item.step} className="card">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-300 flex items-center justify-center text-sm font-bold">{item.step}</div>
                <span className="font-semibold text-slate-900 dark:text-white">{item.title}</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Available office services</h3>
          <Link to="/services" className="text-sm text-teal-600 dark:text-teal-400 hover:underline">View all services</Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {services.map((svc) => (
            <div key={svc.name} className="card">
              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-navy-900 dark:text-white mb-3">
                <ShieldCheck size={20} />
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-1">{svc.name}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400">{svc.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Notices */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Important notices</h3>
        {noticesQuery.isLoading ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading notices…</p>
        ) : notices.length ? (
          <div className="space-y-2">
            {notices.map((n) => (
              <div key={n.id} className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200 flex items-center justify-center text-xs font-bold">!</div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(n.published_at ?? n.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No notices have been published yet. Check back later.
          </p>
        )}
      </section>

      {/* Contact / CTA */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-700 dark:bg-slate-800">
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="font-semibold text-slate-900 dark:text-white mb-2">
              {institution?.name ?? 'Contact the College Office'}
            </p>
            {institution?.email && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                <Mail className="w-4 h-4 mr-2 inline" /> {institution.email}
              </p>
            )}
            {institution?.phone && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                <Phone className="w-4 h-4 mr-2 inline" /> {institution.phone}
              </p>
            )}
            {institution?.address && (
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                <MapPin className="w-4 h-4 mr-2 inline" /> {institution.address}
              </p>
            )}
            {!institution && !institutionQuery.isLoading && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Office contact details have not been published yet.
              </p>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <Clock className="w-4 h-4 mr-2 inline" /> Appointment availability is shown during booking.
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white mb-2">New to CollegeDesk?</p>
            <Link to="/student/register" className="block mb-2 text-sm text-teal-600 dark:text-teal-400 hover:underline">Student registration</Link>
            <Link to="/admission" className="block mb-2 text-sm text-teal-600 dark:text-teal-400 hover:underline">Admission enquiry</Link>
            <Link to="/staff/login" className="block text-sm text-teal-600 dark:text-teal-400 hover:underline">Staff login</Link>
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white mb-2">Already a student?</p>
            <Link to="/student/login" className="block mb-2 text-sm text-teal-600 dark:text-teal-400 hover:underline">Student login</Link>
            <Link to="/track" className="block text-sm text-teal-600 dark:text-teal-400 hover:underline">Track application</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
