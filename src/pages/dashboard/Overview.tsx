import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, ShoppingCart, Users, Package, ArrowUpRight,
  RefreshCw, Activity, AlertCircle, Clock, CheckCircle2
} from 'lucide-react';
import { Order } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

interface OverviewStore {
  id: string;
  businessName: string;
  ownerName: string;
  status: string;
}

interface OverviewKpis {
  totalSales: number;
  platformCommission: number;
  netEarnings: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  activeCustomers: number;
  repeatCustomers: number;
  productsCount: number;
  lowStockCount: number;
}

interface RevenuePoint {
  date: string;
  revenue: number;
  orderCount: number;
}

interface ActivityRecord {
  id: string;
  eventType: string;
  identifier: string | null;
  actorName: string | null;
  device: string;
  source: string;
  createdAt: string;
}

interface DashboardOverviewResponse {
  store: OverviewStore | null;
  kpis: OverviewKpis;
  revenueSeries: RevenuePoint[];
  recentOrders: Array<Order & { paymentStatus?: string }>;
  recentActivity: ActivityRecord[];
  fetchedAt: string;
}

export default function DashboardOverview() {
  const { user, token, authFetch } = useAuth();
  const { activeStore } = useStore();
  const [overview, setOverview] = useState<DashboardOverviewResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [liveConnected, setLiveConnected] = useState<boolean>(false);

  const storeQuery = activeStore?.id ? `?storeId=${encodeURIComponent(activeStore.id)}` : '';

  const fetchOverview = useCallback(async () => {
    if (!user || !token) return;
    try {
      setError(null);
      const res = await authFetch(`/api/dashboard/overview${storeQuery}`);
      if (!res.ok) {
        throw new Error('Failed to load real-time store KPIs from database');
      }
      const data: DashboardOverviewResponse = await res.json();
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to database server');
    } finally {
      setLoading(false);
    }
  }, [user, token, authFetch, storeQuery]);

  useEffect(() => {
    if (!user || !token) return;
    fetchOverview();

    const controller = new AbortController();
    let active = true;

    async function subscribeStream() {
      try {
        const response = await authFetch(`/api/dashboard/stream${storeQuery}`, {
          signal: controller.signal,
          headers: { Accept: 'text/event-stream' },
        });
        if (!response.ok || !response.body) {
          setLiveConnected(false);
          return;
        }
        setLiveConnected(true);
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (active) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';
          for (const frame of frames) {
            const dataLine = frame
              .split('\n')
              .find((line) => line.startsWith('data: '));
            if (dataLine) {
              try {
                const parsed: DashboardOverviewResponse = JSON.parse(dataLine.slice(6));
                setOverview(parsed);
                setLoading(false);
                setError(null);
              } catch {
                // Ignore malformed SSE payload
              }
            }
          }
        }
      } catch {
        if (active) setLiveConnected(false);
      }
    }

    subscribeStream();

    return () => {
      active = false;
      controller.abort();
      setLiveConnected(false);
    };
  }, [user, token, authFetch, storeQuery, fetchOverview]);

  const kpis = overview?.kpis ?? {
    totalSales: 0,
    platformCommission: 0,
    netEarnings: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    activeCustomers: 0,
    repeatCustomers: 0,
    productsCount: 0,
    lowStockCount: 0,
  };

  const storeName = overview?.store?.businessName || 'Your Store';
  const ownerFirstName = overview?.store?.ownerName?.split(' ')[0] || 'Merchant';
  const storeStatus = overview?.store?.status || 'Active';
  const revenueSeries = overview?.revenueSeries ?? [];
  const recentOrders = overview?.recentOrders ?? [];
  const recentActivity = overview?.recentActivity ?? [];
  const maxRevenue = Math.max(1, ...revenueSeries.map((r) => r.revenue));

  const formatActivityLabel = (act: ActivityRecord) => {
    switch (act.eventType) {
      case 'customer_registered':
        return `New customer registered: ${act.actorName || 'Buyer'}`;
      case 'purchase_completed':
        return `Order placed (${act.identifier || 'Order'}) by ${act.actorName || 'Customer'}`;
      case 'order_status_updated':
        return `Order status updated (${act.identifier || ''})`;
      default:
        return `${act.eventType.replace(/_/g, ' ')} ${act.identifier ? `(${act.identifier})` : ''}`;
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-900/60 via-indigo-900/40 to-slate-900 border border-purple-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-purple-300 font-medium">
            <span className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
            {loading ? 'Connecting to database...' : `${storeStatus} • ${storeName}`}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {loading ? 'Loading dashboard...' : `Welcome back, ${ownerFirstName}!`}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm">
            Real-time store KPIs computed server-side from verified database records.
            {overview?.fetchedAt && (
              <span className="ml-2 text-slate-400">
                Last synced: {new Date(overview.fetchedAt).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchOverview}
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <Link to="/dashboard/products" className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/35 transition-all">
            + Add New Product
          </Link>
          <Link to="/dashboard/store" className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 px-5 py-2.5 rounded-xl text-xs font-semibold transition-all">
            Preview Store
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center justify-between gap-4">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" /> {error}
          </span>
          <button
            type="button"
            onClick={fetchOverview}
            className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-white font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Server-Computed KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Total Sales</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-white">
            {loading ? '—' : `₹${kpis.totalSales.toLocaleString('en-IN')}`}
          </div>
          <div className="text-xs text-emerald-400 font-semibold">
            {kpis.totalSales > 0
              ? `Net: ₹${kpis.netEarnings.toLocaleString('en-IN')} (after 10% fee)`
              : 'No paid transactions yet'}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Total Orders</span>
            <ShoppingCart className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white">{loading ? '—' : kpis.totalOrders}</div>
          <div className="text-xs text-purple-400 font-semibold">
            {kpis.pendingOrders} pending • {kpis.completedOrders} delivered
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Active Customers</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-3xl font-black text-white">{loading ? '—' : kpis.activeCustomers}</div>
          <div className="text-xs text-emerald-400 font-semibold">
            {kpis.repeatCustomers > 0
              ? `${kpis.repeatCustomers} repeat buyers`
              : 'Registered customer records'}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 shadow-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs uppercase tracking-wider">Products Catalog</span>
            <Package className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-3xl font-black text-white">
            {loading ? '—' : `${kpis.productsCount} Items`}
          </div>
          <div className={`text-xs font-semibold ${kpis.lowStockCount > 0 ? 'text-yellow-400' : 'text-emerald-400'}`}>
            {kpis.lowStockCount > 0
              ? `${kpis.lowStockCount} low stock alert${kpis.lowStockCount > 1 ? 's' : ''}`
              : 'All stock levels healthy'}
          </div>
        </div>
      </div>

      {/* Real-time Revenue Chart & Customer Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daily Revenue Trend from SQLite */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Sales Performance Overview</h3>
              <p className="text-xs text-slate-400">Server-aggregated daily revenue from verified paid orders</p>
            </div>
            <Link to="/dashboard/analytics/sales" className="text-xs font-semibold text-purple-400 hover:underline flex items-center gap-1">
              Sales Analytics <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {revenueSeries.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center p-6 bg-slate-950/60 rounded-2xl border border-slate-800/80 space-y-2">
              <TrendingUp className="w-8 h-8 text-slate-600" />
              <p className="text-sm font-semibold text-slate-300">No revenue data recorded yet</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Revenue bars will populate automatically once genuine paid orders are recorded in the database.
              </p>
            </div>
          ) : (
            <div className="h-56 flex items-end justify-between gap-3 pt-6 px-4 pb-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
              {revenueSeries.map((point) => {
                const heightPct = Math.max(8, Math.round((point.revenue / maxRevenue) * 100));
                return (
                  <div key={point.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] text-purple-300 font-semibold">
                      ₹{point.revenue.toLocaleString('en-IN')}
                    </span>
                    <div
                      className="w-full max-w-[44px] bg-gradient-to-t from-purple-600 via-indigo-600 to-purple-400 rounded-t-lg transition-all shadow-md shadow-purple-600/20"
                      style={{ height: `${heightPct}%` }}
                      title={`${point.date}: ₹${point.revenue.toLocaleString('en-IN')} (${point.orderCount} orders)`}
                    ></div>
                    <span className="text-[10px] text-slate-400">{point.date.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Real-time Customer Activity Feed */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-purple-400" /> Customer Activity
              </span>
              <span className="text-[11px] text-slate-400">Live DB feed</span>
            </div>

            {recentActivity.length === 0 ? (
              <div className="py-10 text-center space-y-2 bg-slate-950/60 rounded-2xl border border-slate-800/80 px-4">
                <Clock className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs font-semibold text-slate-300">No customer activity yet</p>
                <p className="text-[11px] text-slate-400">
                  Real customer registrations and order events will appear here in real time.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                {recentActivity.map((act) => (
                  <div key={act.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-2.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs text-slate-200 font-medium truncate">{formatActivityLabel(act)}</div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(act.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link to="/dashboard/customers" className="w-full bg-purple-600 hover:bg-purple-500 text-white text-center py-3 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all block">
            Manage Customers &rarr;
          </Link>
        </div>
      </div>

      {/* Recent Orders table or Empty State */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Recent Customer Orders</h3>
            <p className="text-xs text-slate-400">Latest store transactions requiring fulfillment</p>
          </div>
          <Link to="/dashboard/orders" className="text-xs font-semibold text-purple-400 hover:underline">
            View All Orders ({kpis.totalOrders}) &rarr;
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-slate-950/60 rounded-2xl border border-slate-800/80">
            <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-white">No orders yet</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Your real customer orders will appear here when they make a purchase on your store.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-purple-300">{ord.orderNumber}</td>
                    <td className="py-3.5 px-4 font-medium text-white">{ord.customerName}</td>
                    <td className="py-3.5 px-4">{ord.itemsCount} items</td>
                    <td className="py-3.5 px-4 font-bold text-white">₹{ord.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">{ord.paymentMethod}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        ord.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        ord.status === 'Shipped' ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' :
                        ord.status === 'Processing' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">{new Date(ord.date).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
