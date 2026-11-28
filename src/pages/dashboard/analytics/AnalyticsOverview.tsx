import React from 'react';
import { useStore } from '../../../context/StoreContext';
import { BarChart3, TrendingUp, Users, ShoppingCart, Calendar, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AnalyticsOverview() {
  const { customers, orders, products, dateFilter, setDateFilter } = useStore();

  const totalRevenue = orders.reduce((acc, o) => acc + (o.status !== 'Cancelled' ? o.totalAmount : 0), 0);
  const totalCompletedOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Shipped' || o.status === 'Processing').length;

  return (
    <div className="space-y-8">
      {/* Header & Date Filters */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Business Analytics</span>
          <h1 className="text-2xl font-black text-white">Analytics Overview</h1>
          <p className="text-xs text-slate-400">Aggregated real-time metrics across your online store and customer base.</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
          {['today', '7days', '30days', '90days'].map((f) => (
            <button
              key={f}
              onClick={() => setDateFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                dateFilter === f ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              {f === 'today' ? 'Today' : f === '7days' ? 'Last 7 Days' : f === '30days' ? 'Last 30 Days' : 'Last 90 Days'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="text-xs text-slate-400 uppercase">Actual Gross Revenue</div>
          <div className="text-3xl font-black text-white">₹{totalRevenue.toLocaleString('en-IN')}</div>
          <div className="text-xs text-emerald-400 font-semibold">Verified completed orders</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="text-xs text-slate-400 uppercase">Completed Orders</div>
          <div className="text-3xl font-black text-white">{totalCompletedOrders}</div>
          <div className="text-xs text-purple-400 font-semibold">Active fulfillment</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="text-xs text-slate-400 uppercase">Registered Customers</div>
          <div className="text-3xl font-black text-white">{customers.length}</div>
          <div className="text-xs text-emerald-400 font-semibold">Verified database records</div>
        </div>
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="text-xs text-slate-400 uppercase">Products Catalog</div>
          <div className="text-3xl font-black text-white">{products.length}</div>
          <div className="text-xs text-purple-400 font-semibold">Active inventory items</div>
        </div>
      </div>

      {/* Quick Links to Analytics Pages */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
        <h3 className="text-base font-bold text-white">Explore Detailed Analytics Sections</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: 'Customer Analytics', path: '/dashboard/analytics/customer', desc: 'Detailed breakdown of registered buyers and demographics.' },
            { title: 'Customer Engagement', path: '/dashboard/analytics/engagement', desc: 'Track page views, add-to-cart rates, and user sessions.' },
            { title: 'Website Traffic', path: '/dashboard/analytics/traffic', desc: 'Traffic sources, device breakdown, and unique visitors.' },
            { title: 'Product Performance', path: '/dashboard/analytics/products', desc: 'Most viewed, purchased, and low-engagement products.' },
            { title: 'Sales & Revenue', path: '/dashboard/analytics/sales', desc: 'Actual gross/net sales, average order value, and trends.' },
            { title: 'Conversion & Retention', path: '/dashboard/analytics/conversion', desc: 'Funnel analytics, repeat buyers, and customer retention.' },
          ].map((item, idx) => (
            <Link key={idx} to={item.path} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-purple-500/50 transition-all group space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">{item.title}</h4>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
