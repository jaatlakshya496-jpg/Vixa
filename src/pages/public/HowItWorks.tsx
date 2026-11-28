import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Cpu, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function HowItWorks() {
  const steps = [
    {
      step: '01',
      title: 'Register Your Business',
      description: 'Sign up with your email (e.g. jaatlakshya496@gmail.com) or Google account in under 60 seconds. Enter your business name, GSTIN (optional), and category.',
      icon: Store,
    },
    {
      step: '02',
      title: 'Upload Products & Customize Store',
      description: 'Add your product catalog with photos, prices, and inventory stock. Choose from stunning pre-built store themes.',
      icon: Cpu,
    },
    {
      step: '03',
      title: 'Start Selling & Growing',
      description: 'Share your online store link via email and social media. Process UPI/card orders and leverage AI insights to boost revenue.',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">Simple 3-Step Process</span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">How VYAPAARX Works</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Launch and scale your digital store in three simple steps. No technical coding knowledge or website designers required.
        </p>
      </div>

      {/* Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="relative p-8 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#050B14] border border-slate-800 hover:border-purple-500/40 transition-all space-y-6 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Icon className="w-7 h-7" />
                </div>
                <span className="text-4xl font-black text-slate-800">{item.step}</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
              </div>
              <div className="pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" /> Instant setup guarantee
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="p-12 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 text-center space-y-6 border border-purple-500/40 shadow-2xl">
        <h2 className="text-3xl sm:text-4xl font-black text-white">Ready to Build Your Digital Store?</h2>
        <p className="text-slate-200 text-base max-w-xl mx-auto">Join thousands of businesses already growing with VYAPAARX.</p>
        <Link to="/register" className="inline-flex items-center gap-2 bg-white text-purple-950 px-8 py-4 rounded-xl font-bold text-sm shadow-xl hover:bg-purple-50 transition-colors">
          Get Started Free <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
