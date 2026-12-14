import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as api from '../api';
import type { User } from '../types';

const STORAGE_KEY = 'tic.session.v1';

type Session = { token: string; user: User };

type AuthContextValue = {
  token: string | null;
  user: User | null;
  initializing: boolean;
  signingIn: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw || cancelled) {
          return;
        }

        const stored = JSON.parse(raw) as Session;
        setSession(stored);

        // Refresh the profile, but keep the cached session if offline.
        try {
          const fresh = await api.fetchMe(stored.token);
          if (!cancelled) {
            setSession({ token: stored.token, user: fresh.user });
          }
        } catch (error) {
          if (error instanceof api.ApiError && error.status === 401 && !cancelled) {
            setSession(null);
            await AsyncStorage.removeItem(STORAGE_KEY);
          }
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    setSigningIn(true);
    try {
      const result = await api.login(username.trim(), password);
      const next: Session = { token: result.token, user: result.user };
      setSession(next);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setSession(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const setUser = useCallback((user: User) => {
    setSession((current) => (current ? { ...current, user } : current));
  }, []);

  useEffect(() => {
    if (session) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session)).catch(() => {});
    }
  }, [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      initializing,
      signingIn,
      signIn,
      signOut,
      setUser,
    }),
    [session, initializing, signingIn, signIn, signOut, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return value;
}
