import React from 'react';
import { CreditCard, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function BillingSubscription() {
  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Subscription Management</span>
          <h1 className="text-2xl font-black text-white">Billing & Subscription</h1>
          <p className="text-xs text-slate-400">View active subscription plan, billing invoices, and payment methods.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 p-8 rounded-3xl bg-gradient-to-br from-purple-950/60 via-slate-900 to-[#050B14] border-2 border-purple-500 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-purple-300 font-bold uppercase tracking-wider">Current Active Plan</div>
              <h3 className="text-3xl font-black text-white mt-1">Enterprise Scale Plan</h3>
            </div>
            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Active & Verified
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Your next billing date is <span className="text-white font-bold">December 27, 2026</span>. You are currently saving 25% with annual billing.
          </p>

          <div className="pt-4 border-t border-slate-800 flex items-center gap-4">
            <button className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all">
              Upgrade / Change Plan
            </button>
            <button className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-3 rounded-xl text-xs font-semibold border border-slate-700 transition-all">
              Download GST Invoice
            </button>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" /> Payment Security
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">All billing transactions are securely encrypted via PCI-DSS compliant payment gateways.</p>
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="flex items-center justify-between">
              <span>Payment Method</span>
              <span className="font-mono text-purple-300">UPI / Razorpay</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Auto-Renew</span>
              <span className="text-emerald-400 font-semibold">Enabled</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
