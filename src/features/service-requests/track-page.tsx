/*
 * Public track page: retrieve a service request by its secure reference number.
 * Reference numbers include random components so they are not guessable.
 */

import * as React from 'react';
import { getServiceRequestByReference } from '@/services/service-requests';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/status-badge';
import { EmptyState } from '@/components/ui/empty-state';
import { AlertTriangle, Search, PackageSearch } from 'lucide-react';
import { formatDateTime } from '@/formatting';
import type { ServiceRequest } from '@/types';

export default function TrackPage() {
  const [reference, setReference] = React.useState('');
  const [result, setResult] = React.useState<ServiceRequest | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);

  const onSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setSearched(true);
    const { data, error: err } = await getServiceRequestByReference(reference.trim());
    setLoading(false);
    if (err) {
      setError(err);
    } else if (!data) {
      setError('No request found with that reference number.');
    } else {
      setResult(data);
    }
  };

  return (
    <div className="page max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Track an Application or Request</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6">
        Enter the reference number you received when you submitted a service request.
      </p>

      <Card>
        <form onSubmit={onSearch} className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="reference">Reference number</Label>
            <Input
              id="reference"
              placeholder="e.g. SR-20261025-000123"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              required
            />
          </div>
          <Button type="submit" isLoading={loading}>
            <Search className="w-4 h-4" /> Track
          </Button>
        </form>
      </Card>

      {error && (
        <Card className="mt-4 border-red-300 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        </Card>
      )}

      {result && (
        <Card className="mt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Reference</p>
              <p className="font-mono font-semibold text-slate-900 dark:text-white">{result.reference_number}</p>
            </div>
            <StatusBadge status={result.status} />
          </div>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Subject</dt>
              <dd className="text-right text-slate-900 dark:text-white font-medium">{result.subject}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Priority</dt>
              <dd className="text-right capitalize text-slate-900 dark:text-white">{result.priority}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Submitted</dt>
              <dd className="text-right text-slate-900 dark:text-white">{formatDateTime(result.created_at)}</dd>
            </div>
            {result.resolution_notes && (
              <div>
                <dt className="text-slate-500 dark:text-slate-400 mb-1">Resolution</dt>
                <dd className="text-slate-900 dark:text-white">{result.resolution_notes}</dd>
              </div>
            )}
          </dl>
        </Card>
      )}

      {searched && !result && !error && !loading && (
        <EmptyState icon={<PackageSearch className="w-10 h-10" />} title="No request found" description="Check the reference number and try again." />
      )}
    </div>
  );
}
