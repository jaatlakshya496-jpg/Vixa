import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';
import BrandLogo from '../../components/BrandLogo';

export default function Register() {
  const { user, loading, signUpWithEmail, authFetch } = useAuth();
  const { content } = useSiteContent();
  const pageContent = content.pages.register;
  const navigate = useNavigate();

  const [form, setForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    city: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (!loading && user) navigate('/dashboard', { replace: true });
  }, [loading, user, navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setStatus(null);

    const businessName = form.businessName.trim();
    const ownerName = form.ownerName.trim();
    const email = form.email.trim().toLowerCase();

    if (!businessName) {
      setStatus({ type: 'error', text: 'Please enter your business or store name.' });
      return;
    }
    if (!ownerName) {
      setStatus({ type: 'error', text: 'Please enter the owner’s full name.' });
      return;
    }
    if (!email.includes('@')) {
      setStatus({ type: 'error', text: 'Please enter a valid business email address.' });
      return;
    }
    if (form.password.length < 6) {
      setStatus({ type: 'error', text: 'Password must be at least 6 characters.' });
      return;
    }
    if (form.password !== form.confirmPassword) {
      setStatus({ type: 'error', text: 'The two passwords do not match.' });
      return;
    }

    setSubmitting(true);
    const result = await signUpWithEmail(email, form.password, ownerName);
    if (!result.ok) {
      setSubmitting(false);
      setStatus({ type: 'error', text: result.error || 'Could not create your account.' });
      return;
    }

    try {
      const storesRes = await authFetch('/api/stores');
      if (storesRes.ok) {
        const stores = await storesRes.json();
        const storeId = stores[0]?.id;
        if (storeId) {
          await authFetch(`/api/stores/${encodeURIComponent(storeId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              businessName,
              ownerName,
              email,
              city: form.city.trim() || undefined,
            }),
          });
        }
      }

      const enquiryId = `enq-reg-${Date.now()}`;
      const message = `${ownerName} (${email}) created a secure account and store "${businessName}"${
        form.city.trim() ? ` in ${form.city.trim()}` : ''
      }.`;
      const supa = await syncEnquiryToSupabase({
        id: enquiryId,
        eventType: 'merchant_signup',
        senderName: ownerName,
        senderEmail: email,
        subject: `New Store Signup: ${businessName}`,
        message,
        recipientEmail: OWNER_EMAIL,
      });
      await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: enquiryId,
          eventType: 'merchant_signup',
          senderName: ownerName,
          senderEmail: email,
          subject: `New Store Signup: ${businessName}`,
          message,
          clientSupabaseSynced: supa.synced,
        }),
      });
    } catch {
      // The account is already created; store setup can be completed from Settings.
    }

    setSubmitting(false);
    setStatus({
      type: 'success',
      text: 'Store account created. Opening your business dashboard...',
    });
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="relative py-12 sm:py-16 px-4">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[720px] max-w-full h-72 bg-purple-600/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-6xl mx-auto rounded-[2rem] overflow-hidden border border-purple-500/25 bg-slate-950/70 shadow-2xl shadow-purple-950/50 grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-purple-950/80 via-indigo-950/60 to-[#05030f] border-r border-purple-500/20 overflow-hidden">
          <div className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-indigo-600/20 blur-[90px]" />
          <div className="relative space-y-6">
            <BrandLogo size="lg" />
            <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-purple-200 bg-purple-500/10 border border-purple-400/30 px-3 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" /> {pageContent.badge}
            </span>
            <h2 className="text-3xl font-black text-white leading-tight">{pageContent.title}</h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">{pageContent.subtitle}</p>
          </div>

          <div className="relative space-y-3 pt-10">
            {[
              'Real email + password account — no shared login',
              'Store dashboard, products, orders and CRM included',
              'Every signup alert reaches the platform owner',
              'Upgrade, customise and manage everything later',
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
              <ShieldCheck className="w-3 h-3" /> Secure merchant registration
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Create your store account</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your email and password are verified by Firebase Authentication. Choose a private
              password you do not use anywhere else.
            </p>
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

          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Business / Store Name
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={form.businessName}
                  placeholder="Your Store Name"
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Owner Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={form.ownerName}
                    placeholder="Your Full Name"
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  City (optional)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={form.city}
                    placeholder="Mumbai, Delhi..."
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Business Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  placeholder="you@yourbusiness.com"
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={form.password}
                    placeholder="Min 6 characters"
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-10 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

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
                    value={form.confirmPassword}
                    placeholder="Re-enter password"
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed">
              By creating an account you agree that all enquiries, orders and messages submitted on
              this platform are routed to the platform owner at{' '}
              <span className="text-slate-300">{OWNER_EMAIL}</span>.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? 'Creating secure store account...' : 'Create Account & Launch Store'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-purple-300 font-semibold hover:text-purple-200">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
