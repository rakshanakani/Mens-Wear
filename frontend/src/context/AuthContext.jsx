import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import api, { clearLocalSessionUser, setLocalSessionUser } from '../lib/api';

const AuthContext = createContext(null);

const isSupabaseConfigured =
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !import.meta.env.VITE_SUPABASE_URL.includes('your-project-id') &&
  !import.meta.env.VITE_SUPABASE_URL.includes('placeholder');

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshProfile() {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      return null;
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      refreshProfile().finally(() => setLoading(false));
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(async ({ data: { session: currentSession } }) => {
      if (!mounted) return;
      setSession(currentSession);
      if (currentSession?.user) {
        const synced = setLocalSessionUser(
          currentSession.user.email,
          currentSession.user.user_metadata?.full_name
        );
        setUser(synced);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      if (newSession?.user) {
        const synced = setLocalSessionUser(
          newSession.user.email,
          newSession.user.user_metadata?.full_name
        );
        setUser(synced);
      } else {
        clearLocalSessionUser();
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signUp(email, password, name) {
    if (!isSupabaseConfigured) {
      const localUser = setLocalSessionUser(email, name, 'customer');
      setUser(localUser);
      setSession({ user: localUser });
      return { user: localUser };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) throw error;
    if (data.user) {
      const synced = setLocalSessionUser(email, name, 'customer');
      setUser(synced);
    }
    return data;
  }

  async function signIn(email, password) {
    if (!isSupabaseConfigured) {
      const role = email.toLowerCase() === 'admin@koramen.in' ? 'admin' : 'customer';
      const localUser = setLocalSessionUser(email, email.split('@')[0], role);
      setUser(localUser);
      setSession({ user: localUser });
      return { user: localUser };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) {
      const synced = setLocalSessionUser(
        data.user.email,
        data.user.user_metadata?.full_name
      );
      setUser(synced);
    }
    return data;
  }

  async function signInWithGoogle() {
    if (!isSupabaseConfigured) {
      throw new Error('Configure VITE_SUPABASE_URL in frontend/.env for Google OAuth, or sign in with email.');
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) throw error;
    return data;
  }

  async function resetPassword(email) {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }

  async function updatePassword(newPassword) {
    if (!isSupabaseConfigured) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  }

  async function demoSignIn(role = 'customer') {
    const email = role === 'admin' ? 'admin@koramen.in' : 'customer@koramen.in';
    const name = role === 'admin' ? 'Admin User' : 'Aarav Kapoor';
    const localUser = setLocalSessionUser(email, name, role);
    setUser(localUser);
    setSession({ user: localUser });
    return localUser;
  }

  async function signOut() {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    clearLocalSessionUser();
    setSession(null);
    setUser(null);
  }

  const value = {
    session,
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    signUp,
    signIn,
    demoSignIn,
    signInWithGoogle,
    resetPassword,
    updatePassword,
    signOut,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
