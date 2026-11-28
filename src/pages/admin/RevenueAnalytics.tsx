import React from 'react';
import { TrendingUp, Download } from 'lucide-react';

export default function RevenueAnalytics() {
  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Financial Performance</span>
          <h1 className="text-2xl font-black text-white">Revenue Analytics</h1>
          <p className="text-xs text-slate-400">Track aggregate MRR, ARR, and payment transaction summaries.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2">
          <Download className="w-4 h-4" /> Export CSV Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Monthly Recurring Revenue (MRR)</div>
          <div className="text-3xl font-black text-white">₹1.04 Cr</div>
          <div className="text-xs text-emerald-400 font-semibold">↑ 18.2% vs last month</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Annual Run Rate (ARR)</div>
          <div className="text-3xl font-black text-white">₹12.5 Cr</div>
          <div className="text-xs text-emerald-400 font-semibold">Healthy compounding growth</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Average Revenue Per User (ARPU)</div>
          <div className="text-3xl font-black text-white">₹1,165 / mo</div>
          <div className="text-xs text-indigo-400 font-semibold">Stable tier distribution</div>
        </div>
      </div>
    </div>
  );
}
