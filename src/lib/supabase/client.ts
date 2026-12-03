import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/*
 * Supabase client.
 *
 * The environment variables must be provided at build time (Vite inlines
 * VITE_* variables). We never place a service-role key here — only the public
 * anon key is shipped to the browser, and all authorisation is enforced by
 * PostgreSQL Row Level Security policies.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseUrlResolved = supabaseUrl ?? '';
export const supabaseAnonKeyResolved = supabaseAnonKey ?? '';

/**
 * Whether both required environment variables are present. The UI uses this to
 * show a clear configuration screen instead of failing with a blank page.
 */
export const isSupabaseConfigured =
  Boolean(supabaseUrlResolved) && Boolean(supabaseAnonKeyResolved);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    // Fall back to syntactically valid placeholders so importing modules never
    // crashes the bundle. Requests made without configuration fail visibly and
    // the configuration screen is shown by main.tsx.
    client = createClient(
      supabaseUrlResolved || 'https://placeholder.supabase.co',
      supabaseAnonKeyResolved || 'public-anon-key-placeholder',
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    );
  }
  return client;
}

export const supabase = getSupabaseClient();
