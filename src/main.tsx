import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { isSupabaseConfigured } from '@/lib/supabase/client';

/**
 * Shown when the build is missing its Supabase environment variables. This is
 * a configuration error, not an application error, so we explain it clearly
 * rather than rendering a blank screen.
 */
function ConfigMissing() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-xl rounded-xl border border-amber-300 bg-white p-8 shadow-sm">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Configuration required
        </div>
        <h1 className="text-2xl font-bold text-slate-900">CollegeDesk is not configured</h1>
        <p className="mt-2 text-sm text-slate-600">
          Create a <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">.env</code>{' '}
          file in the project root (copy <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">.env.example</code>)
          and set the following variables, then restart the dev server:
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          <li className="rounded bg-slate-100 px-3 py-2 font-mono text-xs">VITE_SUPABASE_URL</li>
          <li className="rounded bg-slate-100 px-3 py-2 font-mono text-xs">VITE_SUPABASE_ANON_KEY</li>
        </ul>
        <p className="mt-4 text-sm text-slate-600">
          Both values are available in your Supabase project under
          <span className="font-medium"> Project Settings → API</span>. Use the{' '}
          <span className="font-medium">anon public</span> key only. Never put a service-role key in the frontend.
        </p>
        <p className="mt-4 text-xs text-slate-500">
          See <span className="font-medium">README.md</span> for the full setup guide.
        </p>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  isSupabaseConfigured ? <App /> : <ConfigMissing />,
);
