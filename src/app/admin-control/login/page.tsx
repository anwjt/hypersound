'use client';

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import styles from './login.module.css';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Disc3,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

function getFriendlyAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed sign-in attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return 'This admin account has been disabled.';
    default:
      return err instanceof Error ? err.message : 'Failed to sign in. Please try again.';
  }
}

export default function AdminControlLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [mainSiteUrl] = useState(() => {
    if (typeof window === 'undefined') return 'https://hypersound.space';
    const { protocol, host } = window.location;
    return host.startsWith('admin-control.')
      ? `${protocol}//${host.slice('admin-control.'.length)}`
      : '/';
  });
  const router = useRouter();

  const getDashboardPath = () =>
    typeof window !== 'undefined' && window.location.hostname.startsWith('admin-control.')
      ? '/'
      : '/admin-control';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace(getDashboardPath());
      } else {
        setCheckingSession(false);
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push(getDashboardPath());
    } catch (err: unknown) {
      setError(getFriendlyAuthError(err));
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className={styles.page}>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-8 py-7 shadow-sm">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-600">Checking Studio Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <div className={styles.loginBox}>
          <div className={styles.brand}>
            <div className={styles.brandBadge}>
              <Disc3 size={24} />
            </div>
            <div className={styles.eyebrow}>
              <span className={styles.updatedDot} aria-hidden="true" />
              <span>Hypersound Operations</span>
            </div>
            <div>
              <h1>Admin Control</h1>
              <p className={styles.brandSubtitle}>Sign in to manage artists, labels, discovery articles &amp; site settings.</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            {error && (
              <div className={styles.error} role="alert">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className={styles.inputGroup}>
              <label htmlFor="email">Admin Email</label>
              <div className={styles.inputWrap}>
                <Mail size={16} className={styles.inputIcon} />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="Enter admin email"
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputWrap}>
                <Lock size={16} className={styles.inputIcon} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={styles.passwordInput}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={styles.togglePassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Enter Admin Console</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className={styles.cardFooter}>
            <span className={styles.securityNote}>
              <ShieldCheck size={14} className="text-indigo-600" />
              Firebase Authenticated
            </span>
            <a href={mainSiteUrl} className={styles.backLink}>
              <span>Main Site</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
