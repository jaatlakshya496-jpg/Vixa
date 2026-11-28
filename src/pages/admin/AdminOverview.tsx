import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Activity,
  ShoppingBag,
  Mail,
  Package,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import MediaPreview from '../../components/MediaPreview';

export interface AdminOverviewPayload {
  stats: {
    totalUsers: number;
    totalBusinesses: number;
    totalCustomers: number;
    totalProducts: number;
    totalOrders: number;
    totalRevenue: number;
    pendingKycCount: number;
    unreadEnquiries: number;
  };
  users: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    joined: string;
  }>;
  businesses: Array<{
    id: string;
    businessName: string;
    ownerName: string;
    email: string;
    city: string;
    category: string;
    status: 'Active' | 'Pending Verification' | 'Suspended';
    verified: boolean;
    plan: 'Starter' | 'Growth' | 'Enterprise';
    revenue: number;
    ordersCount: number;
    customersCount: number;
    productsCount: number;
  }>;
  customers: Array<{
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    tier: string;
    storeName: string;
    totalOrders: number;
    totalSpent: number;
    createdAt: string;
  }>;
  products: Array<{
    id: string;
    name: string;
    sku: string;
    category: string;
    price: number;
    stock: number;
    status: string;
    image: string;
    storeName: string;
    createdAt: string;
  }>;
  customerActivity: Array<{
    id: string;
    type: string;
    title: string;
    actorName: string;
    actorEmail: string;
    storeName: string;
    detail: string;
    imageUrl?: string;
    source: string;
    timestamp: string;
  }>;
  revenueSeries: Array<{ month: string; revenue: number }>;
  fetchedAt: string;
}

export default function AdminOverview() {
  const { authFetch } = useAuth();
  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await authFetch('/api/admin/overview');
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to load owner telemetry');
      }
      const json: AdminOverviewPayload = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load platform overview.');
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const stats = data?.stats;
  const maxRev = Math.max(1, ...(data?.revenueSeries.map((r) => r.revenue) || [1]));

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-950/80 via-purple-950/60 to-[#03060b] border border-indigo-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-indigo-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Owner-Only Control Center • Live Database
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">Platform Overview & Live Customer Activity</h1>
          <p className="text-slate-300 text-xs sm:text-sm">
            Real-time visibility across every customer profile creation, product photo upload, order, and store enquiry.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Live Feed
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Registered Customers</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">{stats?.totalCustomers ?? 0}</div>
          <div className="text-xs text-indigo-300 font-semibold">
            {stats?.totalUsers ?? 0} platform auth accounts
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Active Businesses</span>
            <Building2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white">{stats?.totalBusinesses ?? 0}</div>
          <div className="text-xs text-purple-300 font-semibold">
            {stats?.totalProducts ?? 0} products listed across stores
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Verified Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">
            ₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-emerald-400 font-semibold">
            From {stats?.totalOrders ?? 0} total orders
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/20 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Unread Enquiries</span>
            <Mail className="w-4 h-4 text-yellow-400" />
          </div>
          <div className="text-3xl font-black text-white">{stats?.unreadEnquiries ?? 0}</div>
          <Link to="/admin/support" className="text-xs text-yellow-400 font-semibold hover:underline inline-block">
            {stats?.pendingKycCount ?? 0} pending KYC • Open Inbox &rarr;
          </Link>
        </div>
      </div>

      {/* Live Customer Activity Monitor */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" /> Live Customer Activity Feed
            </h3>
            <p className="text-xs text-slate-400">
              Real-time stream of what every customer is doing: creating profiles, uploading product photos, placing orders, and sending enquiries.
            </p>
          </div>
          <Link to="/admin/audit-logs" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
            Full Activity Logs <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {!data || data.customerActivity.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#03060b] border border-slate-800 text-center text-xs text-slate-400">
            No customer activity recorded yet. Activity appears automatically whenever a customer creates a profile, uploads a product picture, places an order, or sends an enquiry.
          </div>
        ) : (
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {data.customerActivity.slice(0, 15).map((act) => (
              <div
                key={act.id}
                className="p-4 rounded-2xl bg-[#03060b] border border-slate-800/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {act.imageUrl ? (
                    <MediaPreview
                      src={act.imageUrl}
                      alt={act.actorName}
                      controls={false}
                      autoPlayPreview
                      className="w-11 h-11 rounded-xl object-cover border border-indigo-500/30 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 flex-shrink-0">
                      {act.type.includes('product') ? (
                        <Package className="w-5 h-5" />
                      ) : act.type.includes('order') || act.type.includes('purchase') ? (
                        <ShoppingBag className="w-5 h-5" />
                      ) : (
                        <Users className="w-5 h-5" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-white">{act.actorName}</span>
                      {act.actorEmail && (
                        <span className="text-[11px] font-mono text-indigo-300">{act.actorEmail}</span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-300 uppercase">
                        {act.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-300 break-words">{act.detail}</div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-400 sm:text-right flex-shrink-0">
                  <div>{act.storeName}</div>
                  <div>{new Date(act.timestamp).toLocaleString('en-IN')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customer Profiles & Revenue Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Customer Profiles Directory</h3>
              <p className="text-xs text-slate-400">Latest customers who created profiles across your storefronts</p>
            </div>
            <Link to="/admin/users" className="text-xs font-semibold text-indigo-400 hover:underline">
              All Users &rarr;
            </Link>
          </div>
          {!data || data.customers.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#03060b] border border-slate-800 text-xs text-slate-400 text-center">
              No customer profiles created yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.customers.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[#03060b] border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">{c.name}</div>
                    <div className="text-[11px] text-indigo-300 font-mono truncate">{c.email}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-slate-300">{c.city}</div>
                    <div className="text-[11px] text-emerald-400">
                      {c.totalOrders} orders • ₹{c.totalSpent.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Platform Revenue Trend</h3>
              <p className="text-xs text-slate-400">Real monthly revenue from verified paid orders</p>
            </div>
            <Link to="/admin/revenue" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
              Revenue Details <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!data || data.revenueSeries.length === 0 ? (
            <div className="h-52 flex items-center justify-center rounded-2xl bg-[#03060b] border border-slate-800 text-xs text-slate-400">
              No paid order revenue recorded yet.
            </div>
          ) : (
            <div className="h-52 flex items-end justify-between gap-3 pt-6 px-4 bg-[#03060b] rounded-2xl border border-slate-800">
              {data.revenueSeries.map((pt) => (
                <div key={pt.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full max-w-[48px] bg-gradient-to-t from-indigo-600 to-purple-600 rounded-t-lg shadow-lg shadow-indigo-600/30"
                    style={{ height: `${Math.max(12, Math.round((pt.revenue / maxRev) * 100))}%` }}
                    title={`${pt.month}: ₹${pt.revenue.toLocaleString('en-IN')}`}
                  ></div>
                  <span className="text-[10px] text-slate-400">{pt.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Registered businesses table */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Registered Business Stores</h3>
            <p className="text-xs text-slate-400">Live merchants registered in Cloud SQL</p>
          </div>
          <Link to="/admin/businesses" className="text-xs font-semibold text-indigo-400 hover:underline">
            View All ({data?.businesses.length ?? 0}) &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Business Name</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Products / Customers</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {(data?.businesses || []).map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{b.businessName}</td>
                  <td className="py-3.5 px-4 text-xs">{b.ownerName}</td>
                  <td className="py-3.5 px-4 text-xs text-indigo-300">
                    {b.productsCount} items • {b.customersCount} customers
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      b.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      b.status === 'Pending Verification' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                      'bg-red-500/10 text-red-400 border border-red-500/20'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">₹{b.revenue.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
