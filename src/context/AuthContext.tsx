import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';

interface AuthActionResult {
  ok: boolean;
  error: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<AuthActionResult>;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  getFreshToken: () => Promise<string | null>;
  authFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getAuthErrorMessage(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password is incorrect. Please check both and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the platform owner.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is disabled in Firebase. Enable Google under Authentication → Sign-in method, then try again.';
    case 'auth/unauthorized-domain': {
      const hostname = typeof window !== 'undefined' ? window.location.hostname : 'this website';
      return `Google sign-in is not enabled for ${hostname}. In Firebase Console, open Authentication → Settings → Authorized domains and add ${hostname}.`;
    }
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Check your internet connection and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was closed before it finished.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups and try again.';
    case 'auth/unauthorized-domain':
      return 'This website domain is not authorised in Firebase Authentication. Add it under Authentication → Settings → Authorized domains.';
    default:
      return err instanceof Error ? err.message : 'Authentication could not be completed.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          const idToken = await firebaseUser.getIdToken();
          setUser(firebaseUser);
          setToken(idToken);
        } else {
          setUser(null);
          setToken(null);
        }
      } catch (err) {
        console.error('Auth state refresh failed:', err);
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      setAuthError(null);
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      setUser(cred.user);
      setToken(idToken);
      return { ok: true, error: null };
    } catch (err) {
      const message = getAuthErrorMessage(err);
      setAuthError(message);
      return { ok: false, error: message };
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@') || !password) {
      const message = 'Please enter a valid email address and password.';
      setAuthError(message);
      return { ok: false, error: message };
    }

    try {
      setAuthError(null);
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const idToken = await cred.user.getIdToken();
      setUser(cred.user);
      setToken(idToken);
      return { ok: true, error: null };
    } catch (err) {
      const message = getAuthErrorMessage(err);
      setAuthError(message);
      return { ok: false, error: message };
    }
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName = '') => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail.includes('@')) {
        const message = 'Please enter a valid email address.';
        setAuthError(message);
        return { ok: false, error: message };
      }
      if (password.length < 6) {
        const message = 'Password must be at least 6 characters long.';
        setAuthError(message);
        return { ok: false, error: message };
      }

      try {
        setAuthError(null);
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
        }
        await cred.user.reload();
        const refreshedUser = auth.currentUser;
        const idToken = await refreshedUser?.getIdToken(true);
        setUser(refreshedUser);
        setToken(idToken ?? null);
        return { ok: true, error: null };
      } catch (err) {
        const message = getAuthErrorMessage(err);
        setAuthError(message);
        return { ok: false, error: message };
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      const message = 'Enter the email address linked to your account.';
      setAuthError(message);
      return { ok: false, error: message };
    }

    try {
      setAuthError(null);
      await sendPasswordResetEmail(auth, cleanEmail);
      return { ok: true, error: null };
    } catch (err) {
      const message = getAuthErrorMessage(err);
      setAuthError(message);
      return { ok: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setToken(null);
      setAuthError(null);
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  }, []);

  const getFreshToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    const idToken = await auth.currentUser.getIdToken();
    setToken(idToken);
    return idToken;
  }, []);

  const authFetch = useCallback(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const activeToken = auth.currentUser ? await auth.currentUser.getIdToken() : token;
      const headers = new Headers(init.headers);
      if (activeToken) {
        headers.set('Authorization', `Bearer ${activeToken}`);
      }
      return fetch(input, { ...init, headers });
    },
    [token]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authError,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        logout,
        getFreshToken,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
