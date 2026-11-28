import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  UserPlus,
  CheckCircle2,
  MapPin,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../context/SupabaseContext';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';
import ImageUploadField from '../../components/ImageUploadField';

export default function Login() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'create-profile' ? 'profile' : 'signin';
  const [mode, setMode] = useState<'signin' | 'profile'>(initialMode);

  const { user, signInWithGoogle, authError } = useAuth();
  const { isConfigured: supabaseConfigured, signInWithEmail, signUpWithEmail } = useSupabase();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginStatus, setLoginStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    city: '',
    password: '',
    avatarUrl: '',
  });
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [createdProfileMsg, setCreatedProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    const requestedMode = searchParams.get('mode') === 'create-profile' ? 'profile' : 'signin';
    setMode(requestedMode);
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const switchMode = (nextMode: 'signin' | 'profile') => {
    setMode(nextMode);
    setSearchParams(nextMode === 'profile' ? { mode: 'create-profile' } : {});
    setLoginStatus(null);
    setProfileError(null);
  };

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setLoginStatus(null);
    const ok = await signInWithGoogle();
    setSigningIn(false);
    if (ok) navigate('/dashboard');
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginStatus(null);

    if (!email.trim() || !password) {
      setLoginStatus({
        type: 'error',
        text: 'Enter your email and password, or click Continue with Google above.',
      });
      return;
    }

    if (supabaseConfigured) {
      setSigningIn(true);
      const { error } = await signInWithEmail(email, password);
      setSigningIn(false);
      if (error) {
        setLoginStatus({ type: 'error', text: error });
        return;
      }
      setLoginStatus({ type: 'success', text: 'Signed in! Opening store experience...' });
      setTimeout(() => navigate('/?demo=store'), 800);
      return;
    }

    await handleGoogleLogin();
  };

  const handleCreateCustomerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creatingProfile) return;
    setProfileError(null);
    setCreatedProfileMsg(null);

    if (!profileForm.name.trim() || !profileForm.email.trim().includes('@')) {
      setProfileError('Please enter your full name and a valid email address.');
      return;
    }

    setCreatingProfile(true);
    try {
      let supaSignupNote = '';
      if (supabaseConfigured && profileForm.password.length >= 6) {
        const { error: supaErr } = await signUpWithEmail(
          profileForm.email.trim(),
          profileForm.password,
          { full_name: profileForm.name.trim(), city: profileForm.city.trim() || 'India' }
        );
        if (supaErr) {
          supaSignupNote = ` (${supaErr})`;
        }
      }

      const supaSync = await syncEnquiryToSupabase({
        id: `enq-prof-${Date.now()}`,
        eventType: 'customer_profile_created',
        senderName: profileForm.name.trim(),
        senderEmail: profileForm.email.trim(),
        subject: `New Customer Profile: ${profileForm.name.trim()}`,
        message: `${profileForm.name.trim()} (${profileForm.email.trim()}) from ${
          profileForm.city.trim() || 'India'
        } created a new customer profile.`,
        recipientEmail: OWNER_EMAIL,
        metadata: { city: profileForm.city.trim() || 'India', imageUrl: profileForm.avatarUrl || undefined },
      });

      const res = await fetch('/api/customer-portal/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileForm.name.trim(),
          email: profileForm.email.trim(),
          city: profileForm.city.trim() || 'India',
          avatarUrl: profileForm.avatarUrl || undefined,
          clientSupabaseSynced: supaSync.synced,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Could not create customer profile.');
      }

      setCreatedProfileMsg(
        `Welcome ${profileForm.name.trim()}! Your customer profile is now active${supaSignupNote}.`
      );
      setProfileForm({ name: '', email: '', city: '', password: '', avatarUrl: '' });
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to create customer profile.');
    } finally {
      setCreatingProfile(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#03060b] border border-slate-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-purple-600/30">
            <div className="w-full h-full bg-[#050B14] rounded-[14px] flex items-center justify-center">
              <span className="text-xl font-black text-purple-400">V</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-white">
            {mode === 'profile' ? 'Create a New Profile' : 'Welcome to VYAPAARX'}
          </h2>
          <p className="text-xs text-slate-400">
            {mode === 'profile'
              ? 'Register your customer profile to upload products & browse storefronts'
              : 'Sign in with your account or create a new customer profile'}
          </p>
        </div>

        {/* Interactive Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => switchMode('signin')}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              mode === 'signin'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode('profile')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              mode === 'profile'
                ? 'bg-purple-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Create a New Profile
          </button>
        </div>

        {(authError || loginStatus?.type === 'error' || profileError) && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{profileError || loginStatus?.text || authError}</span>
          </div>
        )}

        {loginStatus?.type === 'success' && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{loginStatus.text}</span>
          </div>
        )}

        {mode === 'signin' ? (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 rounded-xl text-sm shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {signingIn ? 'Signing in...' : 'Continue with Google'} <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <div className="h-px flex-1 bg-slate-800"></div>
              <span>OR SIGN IN WITH EMAIL</span>
              <div className="h-px flex-1 bg-slate-800"></div>
            </div>

            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    placeholder="you@example.com"
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    placeholder="Enter your password"
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                Sign In <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <>
            {createdProfileMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4" /> {createdProfileMsg}
                </div>
                <Link
                  to="/?demo=store"
                  className="inline-flex items-center gap-1 text-purple-300 font-semibold hover:underline"
                >
                  Open Online Store & Upload Product Pic <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <form onSubmit={handleCreateCustomerProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    placeholder="Enter your full name"
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    placeholder="you@example.com"
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">City</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      type="text"
                      value={profileForm.city}
                      placeholder="Mumbai, Delhi..."
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Password (Optional)</label>
                  <input
                    type="password"
                    value={profileForm.password}
                    placeholder="Min 6 chars"
                    onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <ImageUploadField
                label="Profile Picture (Optional)"
                value={profileForm.avatarUrl}
                onChange={(url) => setProfileForm({ ...profileForm, avatarUrl: url })}
                compact
              />

              <button
                type="submit"
                disabled={creatingProfile}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {creatingProfile ? 'Creating Profile...' : 'Activate Customer Profile'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </>
        )}

        <div className="pt-4 border-t border-slate-800 text-center space-y-2">
          <p className="text-xs text-slate-400">
            Want to launch a merchant store?{' '}
            <Link to="/register" className="text-purple-400 font-semibold hover:underline">
              Register Free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
