import React, { useState } from 'react';
import { Megaphone, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { OWNER_EMAIL, syncEnquiryToSupabase } from '../../lib/supabaseEnquiries';

export default function MarketingTools() {
  const { customers, activeStore } = useStore();
  const { authFetch } = useAuth();
  const [broadcastSent, setBroadcastSent] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const [broadcastError, setBroadcastError] = useState('');
  const [couponCreated, setCouponCreated] = useState(false);
  const [couponCode, setCouponCode] = useState('WELCOME10');
  const [discountPct, setDiscountPct] = useState('10');
  const [customCopy, setCustomCopy] = useState('');
  const [generatingCopy, setGeneratingCopy] = useState(false);

  const handleGenerateAiCopy = async () => {
    if (generatingCopy) return;
    try {
      setGeneratingCopy(true);
      setBroadcastError('');
      const res = await authFetch('/api/ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: activeStore?.id,
          prompt: `Write a short, high-converting promotional email message (2-3 sentences, warm Indian retail tone) for "${activeStore?.businessName || 'our store'}" offering ${discountPct}% OFF with coupon code ${couponCode.toUpperCase()}.`,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Failed to generate AI campaign copy');
      if (data.reply) {
        setCustomCopy(data.reply);
      }
    } catch (err) {
      setBroadcastError(err instanceof Error ? err.message : 'Unable to generate AI copy right now.');
    } finally {
      setGeneratingCopy(false);
    }
  };

  const handleBroadcast = async () => {
    if (customers.length === 0) {
      setBroadcastError('No registered customers yet. Add or register real customers before sending a campaign.');
      setTimeout(() => setBroadcastError(''), 4000);
      return;
    }
    try {
      setBroadcasting(true);
      setBroadcastError('');
      const supa = await syncEnquiryToSupabase({
        id: `enq-mkt-${Date.now()}`,
        eventType: 'marketing_campaign',
        senderName: activeStore?.ownerName || 'Lakshya Malik',
        senderEmail: activeStore?.email || OWNER_EMAIL,
        subject: `Email Campaign (${couponCode.toUpperCase()} - ${discountPct}% OFF)`,
        message:
          customCopy.trim() ||
          `Email campaign queued for ${customers.length} customer(s) using coupon ${couponCode.toUpperCase()}.`,
        recipientEmail: OWNER_EMAIL,
      });

      const res = await authFetch('/api/marketing/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: activeStore?.id,
          couponCode,
          discountPct: Number(discountPct),
          clientSupabaseSynced: supa.synced,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || 'Failed to dispatch campaign');
      }

      setBroadcastSent(true);
      setTimeout(() => setBroadcastSent(false), 3500);
    } catch (err) {
      setBroadcastError(err instanceof Error ? err.message : 'Failed to send email campaign.');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleCoupon = () => {
    if (!couponCode.trim()) return;
    setCouponCreated(true);
    setTimeout(() => setCouponCreated(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Customer Engagement</span>
          <h1 className="text-2xl font-black text-white">Marketing Tools</h1>
          <p className="text-xs text-slate-400">Launch email promotional campaigns from {activeStore?.email || 'jaatlakshya496@gmail.com'} and festival discount coupons.</p>
        </div>
      </div>

      {broadcastError && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {broadcastError}
        </div>
      )}

      {broadcastSent && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Email promotional campaign queued for {customers.length} registered customer{customers.length === 1 ? '' : 's'}!
        </div>
      )}

      {couponCreated && (
        <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Discount coupon code {couponCode.toUpperCase()} ({discountPct}% OFF) created!
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-purple-400" /> Email Broadcast Campaign
            </h3>
            <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-400">
              {customers.length} Audience
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Send promotional emails and discount codes from {activeStore?.email || 'jaatlakshya496@gmail.com'} directly to your {customers.length} registered customer account{customers.length === 1 ? '' : 's'}.
          </p>
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap">
            {customCopy ||
              `"Special Offer from ${activeStore?.businessName || 'our store'}: Get ${discountPct}% OFF! Use code ${couponCode.toUpperCase()}. Shop now on VYAPAARX."`}
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleGenerateAiCopy}
              disabled={generatingCopy}
              className="sm:w-1/2 bg-slate-800 hover:bg-slate-700 text-purple-300 py-2.5 px-3 rounded-xl text-xs font-semibold border border-purple-500/30 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {generatingCopy ? 'Drafting AI Copy...' : 'Draft Copy with AI'}
            </button>
            <button
              type="button"
              onClick={handleBroadcast}
              disabled={broadcasting}
              className="sm:w-1/2 bg-purple-600 hover:bg-purple-500 text-white py-2.5 px-3 rounded-xl text-xs font-semibold shadow-md transition-all disabled:opacity-50"
            >
              {broadcasting ? 'Dispatching Campaign...' : `Send Email Campaign (${customers.length})`}
            </button>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" /> Discount Coupon Generator
            </h3>
            <span className="px-2.5 py-1 rounded-full text-xs bg-purple-500/10 text-purple-300">Active</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">Create instant coupon codes for cart recovery or first-time buyer incentives.</p>
          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 mb-1 block">Coupon Code</label>
              <input
                type="text"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 uppercase font-mono"
              />
            </div>
            <div>
              <label className="text-slate-400 mb-1 block">Discount Percentage</label>
              <input
                type="number"
                min="1"
                max="90"
                value={discountPct}
                onChange={e => setDiscountPct(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
              />
            </div>
          </div>
          <button 
            onClick={handleCoupon}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-2.5 rounded-xl text-xs font-semibold border border-slate-700 transition-all"
          >
            Generate Coupon Code
          </button>
        </div>
      </div>
    </div>
  );
}
