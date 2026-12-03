/*
 * Contact page — public. Contact details come from the institution record so
 * the site never shows invented addresses, phone numbers or office hours.
 */

import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, CalendarClock } from 'lucide-react';
import { getPublicInstitution } from '@/services/public';

export default function Contact() {
  const { data, isLoading } = useQuery({
    queryKey: ['public-institution'],
    queryFn: getPublicInstitution,
  });
  const institution = data?.data ?? null;

  return (
    <div className="page">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Contact the College Office</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="card">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Office location</h3>
          {isLoading ? (
            <p className="text-slate-500 dark:text-slate-400">Loading contact details…</p>
          ) : institution?.address ? (
            <p className="text-slate-600 dark:text-slate-400 mb-4 flex gap-2">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" /> {institution.address}
            </p>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              The office address has not been published yet.
            </p>
          )}

          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Contact</h3>
          {institution?.email && (
            <p className="text-slate-600 dark:text-slate-400 mb-2 flex gap-2">
              <Mail className="w-4 h-4 mt-0.5 shrink-0" /> {institution.email}
            </p>
          )}
          {institution?.phone && (
            <p className="text-slate-600 dark:text-slate-400 flex gap-2">
              <Phone className="w-4 h-4 mt-0.5 shrink-0" /> {institution.phone}
            </p>
          )}
          {!institution?.email && !institution?.phone && !isLoading && (
            <p className="text-slate-500 dark:text-slate-400">
              Contact details have not been published yet.
            </p>
          )}
        </div>

        <div className="card">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Visiting the office</h3>
          <p className="text-slate-600 dark:text-slate-400 mb-3 flex gap-2">
            <CalendarClock className="w-4 h-4 mt-0.5 shrink-0" />
            Office hours and available appointment slots are shown on the booking page and
            reflect the college's configured holidays.
          </p>
          <Link to="/book-appointment" className="text-sm text-teal-600 dark:text-teal-400 hover:underline">
            Check available appointment slots
          </Link>
        </div>
      </div>
    </div>
  );
}
