/*
 * Authentication context for CollegeDesk.
 *
 * Derives user identity from verified Supabase Auth sessions. Role and
 * permissions come from the user_profiles table (server-side source of truth),
 * never from the client.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Role, UserStatus, AuthUser } from '@/types';
import { getPermissionsForRole, can, type PermissionResource } from '@/permissions/matrix';

export interface AuthContextType {
  user: SupabaseUser | null;
  session: Session | null;
  profile: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  role: Role | null;
  permissions: ReturnType<typeof getPermissionsForRole>;
  can: (resource: PermissionResource, action: 'create' | 'read' | 'update' | 'delete') => boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (data: {
    email: string;
    password: string;
    full_name: string;
    mobile: string;
    role: 'student' | 'parent' | 'applicant';
  }) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (uid: string | null) => {
    if (!uid) {
      setProfile(null);
      return;
    }
    const { data, error } = await supabase
      .from('user_profiles')
      .select('id, email, full_name, phone, role, status, student_id, avatar_url')
      .eq('id', uid)
      .maybeSingle();
    if (error) {
      console.error('Failed to load profile:', error);
      setProfile(null);
      return;
    }
    if (!data) {
      setProfile(null);
      return;
    }
    setProfile({
      id: data.id,
      email: data.email ?? null,
      full_name: data.full_name ?? null,
      phone: data.phone ?? null,
      role: (data.role as Role) ?? null,
      student_id: data.student_id ?? null,
      status: (data.status as UserStatus) ?? 'inactive',
      avatar_url: data.avatar_url ?? null,
    });
  }, []);

  useEffect(() => {
    // Initialize session
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error('Auth session load error:', error);
      }
      setSession(data.session ?? null);
      setUser(data.session?.user ?? null);
      if (data.session?.user) {
        fetchProfile(data.session.user.id);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return { error: error ? error.message : null };
    },
    [],
  );

  const signUp = useCallback(
    async ({
      email,
      password,
      full_name,
      mobile,
      role,
    }: {
      email: string;
      password: string;
      full_name: string;
      mobile: string;
      role: 'student' | 'parent' | 'applicant';
    }) => {
      // Public registration is restricted to non-privileged roles only.
      const allowed = ['student', 'parent', 'applicant'];
      if (!allowed.includes(role)) {
        return { error: 'Public registration cannot create staff or administrator accounts.' };
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name,
            phone: mobile,
            role,
          },
        },
      });
      return { error: error ? error.message : null };
    },
    [],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? error.message : null };
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error: error ? error.message : null };
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  const isAuthenticated = !!user && !!profile && profile.status === 'active';
  const role = profile?.role ?? null;
  const permissions = getPermissionsForRole(role);

  const canAction = useCallback(
    (resource: PermissionResource, action: 'create' | 'read' | 'update' | 'delete') => {
      return can(role, resource, action);
    },
    [role],
  );

  const value = {
    user,
    session,
    profile,
    loading,
    isAuthenticated,
    role,
    permissions,
    can: canAction,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
