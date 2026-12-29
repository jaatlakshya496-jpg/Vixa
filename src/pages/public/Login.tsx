import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { isOwnerEmail } from '../../lib/owner';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';
import BrandLogo from '../../components/BrandLogo';

type Mode = 'signin' | 'signup';

export default function Login() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode: Mode = searchParams.get('mode') === 'create-profile' ? 'signup' : 'signin';
  const [mode, setMode] = useState<Mode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const { user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, sendPasswordReset } =
    useAuth();
  const { content } = useSiteContent();
  const navigate = useNavigate();
  const pageContent = content.pages.login;

  const redirectTarget = useMemo(
    () => (isOwnerEmail(user?.email) ? '/admin' : '/dashboard'),
    [user?.email]
  );

  useEffect(() => {
    if (!loading && user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [loading, user, navigate, redirectTarget]);

  useEffect(() => {
    const requested: Mode = searchParams.get('mode') === 'create-profile' ? 'signup' : 'signin';
    setMode(requested);
  }, [searchParams]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setStatus(null);
    setSearchParams(next === 'signup' ? { mode: 'create-profile' } : {});
  };

  const notifyOwnerOfSignup = async (fullName: string, accountEmail: string) => {
    const enquiryId = `enq-signup-${Date.now()}`;
    try {
      const supa = await syncEnquiryToSupabase({
        id: enquiryId,
        eventType: 'account_signup',
        senderName: fullName,
        senderEmail: accountEmail,
        subject: `New Account Created: ${fullName}`,
        message: `${fullName} (${accountEmail}) created a verified email/password account on ${content.brand.name}.`,
        recipientEmail: OWNER_EMAIL,
      });
      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: enquiryId,
          eventType: 'account_signup',
          senderName: fullName,
          senderEmail: accountEmail,
          subject: `New Account Created: ${fullName}`,
          message: `${fullName} (${accountEmail}) created a verified email/password account on ${content.brand.name}.`,
          clientSupabaseSynced: supa.synced,
        }),
      });
    } catch {
      // Account creation must not fail because the optional owner alert failed.
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setStatus(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (!password) {
      setStatus({ type: 'error', text: 'Please enter your password.' });
      return;
    }

    if (mode === 'signup') {
      if (!name.trim()) {
        setStatus({ type: 'error', text: 'Please enter your full name.' });
        return;
      }
      if (password.length < 6) {
        setStatus({ type: 'error', text: 'Password must be at least 6 characters.' });
        return;
      }
      if (password !== confirmPassword) {
        setStatus({ type: 'error', text: 'The two passwords do not match.' });
        return;
      }

      setSubmitting(true);
      const result = await signUpWithEmail(cleanEmail, password, name.trim());
      setSubmitting(false);
      if (!result.ok) {
        setStatus({ type: 'error', text: result.error || 'Could not create your account.' });
        return;
      }

      await notifyOwnerOfSignup(name.trim(), cleanEmail);
      setStatus({ type: 'success', text: 'Account created successfully. Opening your workspace...' });
      navigate(redirectTarget, { replace: true });
      return;
    }

    setSubmitting(true);
    const result = await signInWithEmail(cleanEmail, password);
    setSubmitting(false);
    if (!result.ok) {
      setStatus({ type: 'error', text: result.error || 'Email or password is incorrect.' });
      return;
    }

    setStatus({ type: 'success', text: 'Signed in successfully. Opening your workspace...' });
    navigate(isOwnerEmail(cleanEmail) ? '/admin' : '/dashboard', { replace: true });
  };

  const handleGoogleLogin = async () => {
    if (submitting) return;
    setSubmitting(true);
    setStatus(null);
    const result = await signInWithGoogle();
    setSubmitting(false);
    if (result.ok) navigate('/dashboard', { replace: true });
    else {
      setStatus({
        type: 'error',
        text: result.error || 'Google sign-in could not be completed.',
      });
    }
  };

  const handleForgotPassword = async () => {
    if (resetting) return;
    if (!email.trim().includes('@')) {
      setStatus({
        type: 'error',
        text: 'Enter the email address linked to your account, then click Forgot password.',
      });
      return;
    }
    setResetting(true);
    const result = await sendPasswordReset(email);
    setResetting(false);
    setStatus(
      result.ok
        ? {
            type: 'success',
            text: 'Password reset link sent. Check your email inbox (and spam folder).',
          }
        : { type: 'error', text: result.error || 'Could not send the reset email.' }
    );
  };

  return (
    <div className="relative py-12 sm:py-16 px-4">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] max-w-full h-72 bg-purple-600/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-5xl mx-auto rounded-[2rem] overflow-hidden border border-purple-500/25 bg-slate-950/70 shadow-2xl shadow-purple-950/50 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-purple-950/80 via-indigo-950/60 to-[#05030f] border-r border-purple-500/20 overflow-hidden">
          <div className="absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-purple-600/20 blur-[90px]" />
          <div className="relative space-y-6">
            <BrandLogo size="lg" />
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-purple-200 bg-purple-500/10 border border-purple-400/30 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> Secure verified access
            </span>
            <h2 className="text-3xl font-black text-white leading-tight">
              One account.
              <br />
              Your store, orders,
              <br />
              customers and growth.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Every sign-in checks the exact email and password registered to the account. No
              shared passwords, no demo login shortcuts.
            </p>
          </div>

          <div className="relative space-y-3 pt-10">
            {[
              'Email + password verification on every login',
              'Google sign-in remains available as an option',
              'Owner admin panel is invisible to normal visitors',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {pageContent.image && (
            <img
              src={pageContent.image}
              alt={pageContent.title}
              className="relative mt-8 rounded-2xl border border-purple-400/20 object-cover max-h-44 w-full"
            />
          )}
        </div>

        <div className="p-7 sm:p-10">
          <div className="lg:hidden mb-6">
            <BrandLogo />
          </div>

          <div className="space-y-2 mb-6">
            <span className="text-[10px] font-bold text-purple-300 uppercase tracking-[0.18em] flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> {pageContent.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {mode === 'signup' ? 'Create your account' : pageContent.title}
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              {mode === 'signup'
                ? 'Use your real email and a private password. The owner is notified when a new account is created.'
                : pageContent.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800 mb-5">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
                mode === 'signin'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Create Account
            </button>
          </div>

          {status && (
            <div
              className={`mb-4 p-3 rounded-xl text-xs flex items-start gap-2 border ${
                status.type === 'error'
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}
            >
              {status.type === 'error' ? (
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    placeholder="Your full name"
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  placeholder="you@example.com"
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  placeholder="Enter your password"
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-11 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    placeholder="Re-enter the same password"
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            {mode === 'signin' && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={resetting}
                  className="text-[11px] font-semibold text-purple-300 hover:text-purple-200 disabled:opacity-50"
                >
                  {resetting ? 'Sending reset link...' : 'Forgot password?'}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting
                ? mode === 'signup'
                  ? 'Creating secure account...'
                  : 'Verifying email & password...'
                : mode === 'signup'
                  ? 'Create Secure Account'
                  : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center gap-3 text-[10px] text-slate-500 my-5">
            <div className="h-px flex-1 bg-slate-800" />
            <span>OR CONTINUE WITH</span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={submitting}
            className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3 rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.14-4.07 1.14-3.13 0-5.78-2.11-6.73-4.96H1.27v3.09A12 12 0 0 0 12 24Z" />
              <path fill="#FBBC05" d="M5.27 14.27a7.2 7.2 0 0 1 0-4.54V6.64H1.27a12 12 0 0 0 0 10.72l4-3.09Z" />
              <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.98 11.98 0 0 0 1.27 6.64l4 3.09C6.22 6.88 8.87 4.77 12 4.77Z" />
            </svg>
            Continue with Google
          </button>

          <p className="text-center text-[11px] text-slate-500 mt-5">
            Need a merchant storefront?{' '}
            <Link to="/register" className="text-purple-300 font-semibold hover:text-purple-200">
              Register your business
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
