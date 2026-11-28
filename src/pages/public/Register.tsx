import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Store, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';

export default function Register() {
  const { user, signInWithGoogle, authFetch, authError } = useAuth();
  const [form, setForm] = useState({ businessName: '', ownerName: '', email: '' });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && !submitting) {
      navigate('/dashboard');
    }
  }, [user, submitting, navigate]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await signInWithGoogle();
    if (ok) {
      try {
        if (form.businessName.trim()) {
          const storesRes = await authFetch('/api/stores');
          if (storesRes.ok) {
            const stores = await storesRes.json();
            if (stores[0]?.id) {
              await authFetch(`/api/stores/${encodeURIComponent(stores[0].id)}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  businessName: form.businessName.trim(),
                  ownerName: form.ownerName.trim() || undefined,
                  email: form.email.trim() || undefined,
                }),
              });
            }
          }
        }

        const enquiryId = `enq-reg-${Date.now()}`;
        const senderName = form.ownerName.trim() || 'New VYAPAARX Merchant';
        const senderEmail = form.email.trim() || OWNER_EMAIL;
        const businessTitle = form.businessName.trim() || 'VYAPAARX Merchant Store';

        const supa = await syncEnquiryToSupabase({
          id: enquiryId,
          eventType: 'merchant_signup',
          senderName,
          senderEmail,
          subject: `New Store Signup: ${businessTitle}`,
          message: `${senderName} (${senderEmail}) registered store "${businessTitle}".`,
          recipientEmail: OWNER_EMAIL,
        });

        await fetch('/api/enquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: enquiryId,
            eventType: 'merchant_signup',
            senderName,
            senderEmail,
            subject: `New Store Signup: ${businessTitle}`,
            message: `${senderName} (${senderEmail}) registered store "${businessTitle}".`,
            clientSupabaseSynced: supa.synced,
          }),
        });
      } catch {
        // Store defaults remain intact
      }
    }
    setSubmitting(false);
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#03060b] border border-slate-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 p-0.5 mx-auto flex items-center justify-center shadow-lg shadow-purple-600/30">
            <div className="w-full h-full bg-[#050B14] rounded-[14px] flex items-center justify-center">
              <span className="text-xl font-black text-purple-400">V</span>
            </div>
          </div>
          <h2 className="text-2xl font-black text-white">Create Your VYAPAARX Account</h2>
          <p className="text-xs text-slate-400">Launch your merchant store backed by Cloud SQL & Google Sign-In.</p>
        </div>

        {authError && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Business / Store Name</label>
            <div className="relative">
              <Store className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Your Store Name"
                value={form.businessName}
                onChange={e => setForm({...form, businessName: e.target.value})}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500" 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Owner Full Name</label>
            <input 
              type="text" 
              placeholder="Your Full Name"
              value={form.ownerName}
              onChange={e => setForm({...form, ownerName: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500" 
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Business Email</label>
            <input 
              type="email" 
              placeholder="you@yourbusiness.com"
              value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-purple-500" 
            />
          </div>

          <button type="submit" disabled={submitting} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-60">
            {submitting ? 'Setting up store...' : 'Continue with Google & Launch Store'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400">
            Already have an account? <Link to="/login" className="text-purple-400 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
