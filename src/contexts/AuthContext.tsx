import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, completeRedirectSignIn, logOut } from '../lib/firebase.ts';
import { fetchProfile } from '../services/api.ts';
import type { Profile } from '../types/index.ts';

interface AuthCtx {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  profileError: string | null;
  refreshProfile: () => Promise<void>;
  setProfile: React.Dispatch<React.SetStateAction<Profile | null>>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  profile: null,
  loading: true,
  authError: null,
  clearAuthError: () => {},
  profileError: null,
  refreshProfile: async () => {},
  setProfile: () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setProfileError(null);
    try {
      const p = await fetchProfile();
      setProfile(p);
      try {
        localStorage.setItem('pr_profile', JSON.stringify(p));
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load profile';
      setProfileError(msg);
      try {
        const cached = localStorage.getItem('pr_profile');
        if (cached) {
          const parsed: unknown = JSON.parse(cached);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            setProfile(parsed as Profile);
          }
        }
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    void completeRedirectSignIn().then((redirectErr) => {
      if (mounted && redirectErr) {
        setAuthError(redirectErr);
      }
    });
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!mounted) return;
      setUser(nextUser);
      if (nextUser) {
        setAuthError(null);
        await loadProfile();
      } else {
        setProfile(null);
        setProfileError(null);
        try {
          localStorage.removeItem('pr_profile');
        } catch {
          // ignore storage errors in restricted contexts
        }
      }
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, [loadProfile]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await loadProfile();
    }
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    try {
      await logOut();
    } catch {
      // ignore sign-out transport errors
    }
    setProfile(null);
    setUser(null);
    try {
      localStorage.removeItem('pr_profile');
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authError,
        clearAuthError,
        profileError,
        refreshProfile,
        setProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
