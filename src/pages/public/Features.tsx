import React from 'react';
import { Link } from 'react-router-dom';
import { Store, Layers, ShoppingCart, Users, Sparkles, ShieldCheck, BarChart3, Megaphone, Cpu, ArrowRight, Check } from 'lucide-react';

export default function Features() {
  const featureList = [
    {
      title: 'Online Storefront & Custom Domain',
      description: 'Launch a lightning-fast, mobile-optimized online store with your own custom domain name. Fully integrated with instant UPI payments and automated email order updates.',
      icon: Store,
      badge: 'Public Website'
    },
    {
      title: 'Advanced Product Catalog & Variants',
      description: 'Easily manage thousands of products with size, color variants, SKU generation, barcode scanning, and multi-category organization.',
      icon: Layers,
      badge: 'Inventory'
    },
    {
      title: 'Real-Time Inventory Stock Tracking',
      description: 'Never run out of stock with automated low-inventory alerts, warehouse location tracking, and supplier reorder reminders.',
      icon: BarChart3,
      badge: 'Stock Control'
    },
    {
      title: 'Seamless Order Management & Dispatch',
      description: 'Process orders from placement to delivery. Integrated with major courier partners for automatic shipping label generation and tracking.',
      icon: ShoppingCart,
      badge: 'Fulfillment'
    },
    {
      title: 'Customer CRM & Loyalty Tiers',
      description: 'Maintain detailed customer profiles, track purchase history, segment buyers into Gold/Silver/Bronze tiers, and run targeted email offers.',
      icon: Users,
      badge: 'CRM'
    },
    {
      title: 'AI Business Assistant & Copywriter',
      description: 'Ask AI business questions, generate compelling product descriptions in seconds, and get smart pricing recommendations.',
      icon: Sparkles,
      badge: 'AI Powered'
    },
    {
      title: 'Marketing Campaigns & Promotions',
      description: 'Create discount coupons, festive flash sales, and send automated email promotional campaigns to boost customer repeat orders.',
      icon: Megaphone,
      badge: 'Growth'
    },
    {
      title: 'Secure GST Invoicing & Financial Reports',
      description: 'Generate professional GST-compliant tax invoices, profit & loss statements, and daily sales summaries with a single click.',
      icon: ShieldCheck,
      badge: 'Billing'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 px-3.5 py-1.5 rounded-full border border-purple-500/30">Platform Features</span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight">Everything You Need to Scale Your Business</h1>
        <p className="text-slate-400 text-lg leading-relaxed">
          Designed specifically for Indian merchants. Explore our robust suite of business tools built for speed, simplicity, and maximum profitability.
        </p>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        {featureList.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="p-8 rounded-3xl bg-gradient-to-br from-slate-900/90 to-[#050B14] border border-slate-800 hover:border-purple-500/40 transition-all flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-purple-300 bg-purple-950/60 px-3 py-1 rounded-full border border-purple-500/30">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
              </div>
              <div className="pt-6 mt-6 border-t border-slate-800 flex items-center gap-2 text-xs text-purple-400 font-semibold">
                <Check className="w-4 h-4 text-emerald-400" /> Fully included in all Growth plans
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="p-12 rounded-3xl bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 text-center space-y-6 border border-purple-500/40 shadow-2xl">
        <h2 className="text-3xl sm:text-4xl font-black text-white">Experience VYAPAARX Live Today</h2>
        <p className="text-slate-200 text-base max-w-xl mx-auto">Step inside the fully interactive business dashboard and super admin control panels.</p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/dashboard" className="bg-white text-purple-950 px-8 py-3.5 rounded-xl font-bold text-sm shadow-xl hover:bg-purple-50 transition-colors">
            Explore Business Dashboard
          </Link>
          <Link to="/register" className="bg-purple-950 text-white px-8 py-3.5 rounded-xl font-bold text-sm border border-purple-400/40 hover:bg-purple-900 transition-colors">
            Start Free Trial
          </Link>
        </div>
      </div>
    </div>
  );
}
