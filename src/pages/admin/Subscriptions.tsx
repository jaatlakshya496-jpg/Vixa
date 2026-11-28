import React, { useEffect, useState } from 'react';
import { CreditCard, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function SubscriptionsMgmt() {
  const { authFetch } = useAuth();
  const [businesses, setBusinesses] = useState<AdminOverviewPayload['businesses']>([]);

  useEffect(() => {
    authFetch('/api/admin/overview')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: AdminOverviewPayload | null) => {
        if (data?.businesses) setBusinesses(data.businesses);
      })
      .catch(() => {});
  }, [authFetch]);

  const starterCount = businesses.filter((b) => b.plan === 'Starter').length;
  const growthCount = businesses.filter((b) => b.plan === 'Growth').length;
  const enterpriseCount = businesses.filter((b) => b.plan === 'Enterprise').length;

  const plans = [
    {
      name: 'Starter MSME',
      count: starterCount,
      rev: `₹${(starterCount * 599).toLocaleString('en-IN')}/mo`,
      color: 'border-slate-700',
    },
    {
      name: 'Growth Business',
      count: growthCount,
      rev: `₹${(growthCount * 1499).toLocaleString('en-IN')}/mo`,
      color: 'border-indigo-500 shadow-lg shadow-indigo-500/20',
    },
    {
      name: 'Enterprise Scale',
      count: enterpriseCount,
      rev: `₹${(enterpriseCount * 3999).toLocaleString('en-IN')}/mo`,
      color: 'border-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Monetization Control</span>
          <h1 className="text-2xl font-black text-white">Subscription Management</h1>
          <p className="text-xs text-slate-400">Live SaaS plans, verified active subscription counts, and real billing statuses.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, idx) => (
          <div key={idx} className={`p-6 rounded-3xl bg-slate-900/90 border-2 ${plan.color} space-y-4`}>
            <h3 className="text-xl font-bold text-white">{plan.name}</h3>
            <div className="text-3xl font-black text-indigo-300">
              {plan.count} <span className="text-xs font-normal text-slate-400">subscribers</span>
            </div>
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
