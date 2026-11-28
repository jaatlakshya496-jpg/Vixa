import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

export default function Pricing() {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      name: 'Starter MSME',
      desc: 'Perfect for new local shops and home-based sellers starting online.',
      priceMonthly: 799,
      priceAnnual: 599,
      features: [
        'Up to 100 Products Catalog',
        'Mobile Responsive Online Store',
        'UPI & QR Code Payments',
        'Basic Inventory Tracking',
        'Email Support (jaatlakshya496@gmail.com)',
        '1 Staff Admin Account'
      ],
      popular: false
    },
    {
      name: 'Growth Business',
      desc: 'Ideal for growing retailers and D2C brands wanting advanced tools.',
      priceMonthly: 1999,
      priceAnnual: 1499,
      features: [
        'Unlimited Products Catalog',
        'Custom Domain Integration',
        'AI Business Assistant & Copywriter',
        'Advanced Inventory & Low Stock Alerts',
        'Customer CRM & Loyalty Tiers',
        'Automated GST Invoicing',
        'Priority 24/7 Support',
        '5 Staff Admin Accounts'
      ],
      popular: true
    },
    {
      name: 'Enterprise Scale',
      desc: 'For multi-location wholesalers and high-volume online businesses.',
      priceMonthly: 4999,
      priceAnnual: 3999,
      features: [
        'Everything in Growth Plan',
        'Multi-Warehouse Inventory Control',
        'Dedicated Account Manager',
        'Custom API Integrations & Webhooks',
        'Advanced Revenue Analytics & P&L',
        'Unlimited Staff Admin Accounts',
        'SLA Uptime Guarantee'
      ],
      popular: false
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">Flexible Plans</span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">Transparent Pricing for Every Business</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Choose the right plan to grow your business. Save up to 25% with annual billing.
        </p>

        {/* Toggle */}
        <div className="pt-6 flex items-center justify-center gap-4">
          <span className={`text-sm font-medium ${!annual ? 'text-white' : 'text-slate-400'}`}>Monthly</span>
          <button 
            onClick={() => setAnnual(!annual)}
            className="w-14 h-8 bg-purple-950 border border-purple-500/40 rounded-full p-1 relative transition-all"
          >
            <div className={`w-6 h-6 bg-purple-500 rounded-full transition-transform ${annual ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
          <span className={`text-sm font-medium flex items-center gap-1.5 ${annual ? 'text-white' : 'text-slate-400'}`}>
            Annual <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">Save 25%</span>
          </span>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {plans.map((plan, idx) => (
          <div 
            key={idx} 
            className={`rounded-3xl p-8 flex flex-col justify-between transition-all relative ${
              plan.popular 
                ? 'bg-gradient-to-b from-purple-950/60 via-slate-900 to-[#050B14] border-2 border-purple-500 shadow-2xl shadow-purple-950/80 scale-105' 
                : 'bg-slate-900/80 border border-slate-800'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                Most Popular Choice
              </div>
            )}

            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{plan.desc}</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black text-white">
                  ₹{annual ? plan.priceAnnual : plan.priceMonthly}
                </span>
                <span className="text-xs text-slate-400 font-medium">/ month {annual ? '(billed annually)' : ''}</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800">
                {plan.features.map((feat, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-3 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-slate-800">
              <Link 
                to="/register" 
                className={`w-full py-3.5 rounded-xl font-bold text-sm text-center block transition-all shadow-lg ${
                  plan.popular 
                    ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-600/30' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
              >
                Start 14-Day Free Trial
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
