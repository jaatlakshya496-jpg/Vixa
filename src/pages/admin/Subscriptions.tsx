import React from 'react';
import { CreditCard, CheckCircle2 } from 'lucide-react';

export default function SubscriptionsMgmt() {
  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Monetization Control</span>
          <h1 className="text-2xl font-black text-white">Subscription Management</h1>
          <p className="text-xs text-slate-400">Manage SaaS plans, active subscription counts, and billing statuses.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { name: 'Starter MSME', count: '4,210', rev: '₹25.2 Lakhs/mo', color: 'border-slate-700' },
          { name: 'Growth Business', count: '3,840', rev: '₹57.6 Lakhs/mo', color: 'border-indigo-500 shadow-lg shadow-indigo-500/20' },
          { name: 'Enterprise Scale', count: '870', rev: '₹34.8 Lakhs/mo', color: 'border-purple-500' },
        ].map((plan, idx) => (
          <div key={idx} className={`p-6 rounded-3xl bg-slate-900/90 border-2 ${plan.color} space-y-4`}>
            <h3 className="text-xl font-bold text-white">{plan.name}</h3>
            <div className="text-3xl font-black text-indigo-300">{plan.count} <span className="text-xs font-normal text-slate-400">subscribers</span></div>
            <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <span>Monthly Volume</span>
              <span className="text-white font-bold">{plan.rev}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
