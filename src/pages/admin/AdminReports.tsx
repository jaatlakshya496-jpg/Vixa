import React from 'react';
import { BarChart4, Download } from 'lucide-react';

export default function AdminReports() {
  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Platform Performance</span>
          <h1 className="text-2xl font-black text-white">Reports & Analytics</h1>
          <p className="text-xs text-slate-400">Download comprehensive platform performance audits and user growth reports.</p>
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2">
          <Download className="w-4 h-4" /> Download Full Audit Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Active Merchant Retention</div>
          <div className="text-3xl font-black text-white">94.8%</div>
          <div className="text-xs text-emerald-400 font-semibold">Industry leading retention</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Average GMV per Store</div>
          <div className="text-3xl font-black text-white">₹5.2 Lakhs / mo</div>
          <div className="text-xs text-indigo-400 font-semibold">Consistent growth across tiers</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2">
          <div className="text-xs text-slate-400 uppercase">Server Uptime SLA</div>
          <div className="text-3xl font-black text-white">99.99%</div>
          <div className="text-xs text-emerald-400 font-semibold">Zero downtime recorded</div>
        </div>
      </div>
    </div>
  );
}
