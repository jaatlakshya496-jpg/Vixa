import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, User, AlertCircle } from 'lucide-react';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';
import ImageUploadField from '../../components/ImageUploadField';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deliveryLabel, setDeliveryLabel] = useState('Saved & routed');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', attachmentUrl: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    const enquiryId = `enq-${Date.now()}`;
    try {
      const supaRes = await syncEnquiryToSupabase({
        id: enquiryId,
        eventType: 'contact_enquiry',
        senderName: form.name.trim(),
        senderEmail: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        recipientEmail: OWNER_EMAIL,
        metadata: form.attachmentUrl ? { imageUrl: form.attachmentUrl } : {},
      });

      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: enquiryId,
          eventType: 'contact_enquiry',
          senderName: form.name.trim(),
          senderEmail: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          metadata: form.attachmentUrl ? { imageUrl: form.attachmentUrl } : undefined,
          clientSupabaseSynced: supaRes.synced,
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || 'Failed to submit enquiry.');
      }

      const saved = await res.json();
      setDeliveryLabel(saved.emailStatus || 'Saved to Owner Inbox');
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    form.subject || 'VYAPAARX Business Enquiry'
  )}&body=${encodeURIComponent(
    `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
  )}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">Get in Touch</span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">We're Here to Help Your Business Grow</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Have questions about our plans, features, or custom enterprise solutions? Every enquiry goes straight to {OWNER_EMAIL}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Contact Info */}
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase">Business Contact</div>
              <div className="text-base font-bold text-white">Lakshya Malik</div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase">Email Support</div>
              <a href={`mailto:${OWNER_EMAIL}`} className="text-base font-bold text-white hover:text-purple-300 transition-colors break-all">
                {OWNER_EMAIL}
              </a>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase">Headquarters</div>
              <div className="text-sm font-semibold text-white">Bandra Kurla Complex, G Block, Mumbai, Maharashtra 400051</div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#050B14] border border-slate-800 shadow-xl">
          {submitted ? (
            <div className="text-center py-14 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Enquiry Sent Successfully!</h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                Your enquiry has been recorded and routed to <strong className="text-white">{OWNER_EMAIL}</strong> ({deliveryLabel}).
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href={mailtoHref}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold"
                >
                  Also Open in Email App
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ name: '', email: '', subject: '', message: '', attachmentUrl: '' });
                  }}
                  className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold"
                >
                  Send Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Your Full Name</label>
                  <input 
                    type="text" 
                    required 
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="Lakshya Malik" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">Email Address</label>
                  <input 
                    type="email" 
                    required 
                    value={form.email} 
                    onChange={e => setForm({...form, email: e.target.value})}
                    placeholder={OWNER_EMAIL}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Subject</label>
                <input 
                  type="text" 
                  required 
                  value={form.subject} 
                  onChange={e => setForm({...form, subject: e.target.value})}
                  placeholder="Store setup or business inquiry" 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Your Message or Query</label>
                <textarea 
                  rows={4} 
                  required 
                  value={form.message} 
                  onChange={e => setForm({...form, message: e.target.value})}
                  placeholder="Tell us about your business needs..." 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500"
                ></textarea>
              </div>

              <ImageUploadField
                label="Attach Photo or Video (Optional)"
                value={form.attachmentUrl}
                onChange={(url) => setForm({ ...form, attachmentUrl: url })}
                compact
              />

              <button type="submit" disabled={submitting} className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl text-sm shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-60">
                {submitting ? 'Sending Enquiry...' : 'Send Enquiry'} <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
