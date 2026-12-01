import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Sparkles, ArrowRight, ShieldCheck, Zap, Store, BarChart3,
  Users, Layers, ShoppingCart, CheckCircle, Globe, Cpu,
  Copy, Check, Send, Bot, Package, Clock, Palette, ExternalLink,
  Bell, Plus, UserPlus, X, CheckCircle2
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { isOwnerEmail } from '../../lib/owner';
import ImageUploadField from '../../components/ImageUploadField';
import MediaPreview from '../../components/MediaPreview';
import { Order, Product } from '../../types';

type DemoTab = 'overview' | 'store' | 'orders' | 'ai';

const VALID_TABS: DemoTab[] = ['overview', 'store', 'orders', 'ai'];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, signInWithGoogle, authFetch } = useAuth();
  const { content } = useSiteContent();
  const { activeStore, products, orders, customers, updateOrderStatus, addProduct, refreshAll } = useStore();
  const isOwner = isOwnerEmail(user?.email);

  const homeContent = content.home;

  const rawTab = searchParams.get('demo') as DemoTab | null;
  const activeTab: DemoTab = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'overview';

  const handleSelectTab = (tab: DemoTab) => {
    setSearchParams(tab === 'overview' ? {} : { demo: tab });
  };

  // Interactive states for Hero Notification Bar & Live Demo Dashboard tabs
  const [heroNotifOpen, setHeroNotifOpen] = useState(false);
  const [highlights, setHighlights] = useState<{
    productsCount: number;
    profilesCount: number;
    recentUpdates: Array<{ id: string; label: string; source: string; timestamp: string }>;
  }>({ productsCount: 0, profilesCount: 0, recentUpdates: [] });
  const [publicProducts, setPublicProducts] = useState<Product[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    price: 499,
    stock: 20,
    category: 'Apparel & Fashion',
    image: '',
    uploaderName: '',
    uploaderEmail: '',
  });
  const [uploadingProduct, setUploadingProduct] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const [rangeFilter, setRangeFilter] = useState<'all' | '7days'>('all');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [storeAccent, setStoreAccent] = useState<'purple' | 'indigo' | 'emerald' | 'amber'>('purple');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | Order['status']>('All');
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<Array<{ sender: 'ai' | 'user'; text: string }>>([
    {
      sender: 'ai',
      text: 'Namaste! I am VYAPAARX AI powered by Groq. Ask me anything—store pricing, marketing ideas, Hindi/Hinglish product copy, or any general question!',
    },
  ]);
  const [aiLoading, setAiLoading] = useState(false);

  const loadPublicData = useCallback(async () => {
    try {
      const [hRes, pRes] = await Promise.all([
        fetch('/api/public/highlights'),
        fetch('/api/customer-portal/products'),
      ]);
      if (hRes.ok) {
        const hJson = await hRes.json();
        setHighlights(hJson);
      }
      if (pRes.ok) {
        const pJson = await pRes.json();
        setPublicProducts(Array.isArray(pJson) ? pJson : []);
      }
    } catch {
      // Non-blocking public highlight fetch
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  const displayedProducts = products.length > 0 ? products : publicProducts;

  const storeName = activeStore?.businessName || 'VYAPAARX Merchant Store';
  const storeSlug = activeStore?.storeSlug || 'vyapaarx-merchant-store';
  const storeUrl = `https://vyapaarx.shop/${storeSlug}`;

  const demoOverviewMetrics = useMemo(() => {
    const now = Date.now();
    const filteredOrders = orders.filter((o) => {
      if (rangeFilter === '7days') {
        const ts = Date.parse(o.date);
        return Number.isFinite(ts) && now - ts <= 7 * 24 * 60 * 60 * 1000;
      }
      return true;
    });

    const paidOrders = filteredOrders.filter(
      (o) => o.status !== 'Cancelled' && o.paymentStatus !== 'Pending'
    );
    const totalSales = paidOrders.reduce((acc, o) => acc + Number(o.totalAmount || 0), 0);

    const byDate = new Map<string, number>();
    for (const o of paidOrders) {
      const key = String(o.date || '').slice(0, 10) || 'Today';
      byDate.set(key, (byDate.get(key) || 0) + Number(o.totalAmount || 0));
    }
    const series = Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);

    return {
      totalSales,
      ordersCount: filteredOrders.length,
      customersCount: customers.length,
      series,
      maxBar: Math.max(1, ...series.map(([, v]) => v)),
    };
  }, [orders, customers.length, rangeFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const handleCopyStoreUrl = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleSendAiPrompt = async (promptText?: string) => {
    const prompt = (promptText ?? aiInput).trim();
    if (!prompt || aiLoading) return;
    if (!promptText) setAiInput('');

    const priorHistory = aiMessages.slice(-10);
    setAiMessages((prev) => [...prev, { sender: 'user', text: prompt }]);
    setAiLoading(true);

    try {
      const res = user
        ? await authFetch('/api/ai/assist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storeId: activeStore?.id, prompt, history: priorHistory }),
          })
        : await fetch('/api/ai/public-assist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, history: priorHistory }),
          });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'AI service unavailable');
      setAiMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || 'Focus on clear product titles and fast order fulfillment.',
        },
      ]);
    } catch (err) {
      setAiMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            err instanceof Error
              ? err.message
              : 'Unable to reach the AI assistant right now. Try opening the full AI Business Assistant page.',
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDemoProductUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingProduct) return;
    setUploadErr(null);
    setUploadMsg(null);
    setUploadingProduct(true);
    try {
      if (user) {
        await addProduct({
          name: uploadForm.name.trim(),
          sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
          category: uploadForm.category,
          price: Number(uploadForm.price),
          stock: Number(uploadForm.stock),
          status: Number(uploadForm.stock) > 10 ? 'In Stock' : 'Low Stock',
          image: uploadForm.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
        });
        await refreshAll();
      } else {
        const res = await fetch('/api/customer-portal/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...uploadForm,
            storeSlug,
          }),
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(payload.error || 'Could not upload product.');
      }

      setUploadMsg(`"${uploadForm.name.trim()}" published to your storefront!`);
      setUploadForm({
        name: '',
        price: 499,
        stock: 20,
        category: 'Apparel & Fashion',
        image: '',
        uploaderName: '',
        uploaderEmail: '',
      });
      await loadPublicData();
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Unable to publish product.');
    } finally {
      setUploadingProduct(false);
    }
  };

  const accentClasses: Record<typeof storeAccent, string> = {
    purple: 'from-purple-950/70 to-indigo-950/60 border-purple-500/30',
    indigo: 'from-indigo-950/70 to-blue-950/60 border-indigo-500/30',
    emerald: 'from-emerald-950/70 to-teal-950/60 border-emerald-500/30',
    amber: 'from-amber-950/70 to-orange-950/60 border-amber-500/30',
  };

  const demoNavItems: Array<{
    id: DemoTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    route: string;
  }> = [
    { id: 'overview', label: 'Overview Dashboard', icon: BarChart3, route: '/dashboard' },
    { id: 'store', label: 'My Online Store', icon: Store, route: '/dashboard/store' },
    { id: 'orders', label: 'Orders Management', icon: ShoppingCart, route: '/dashboard/orders' },
    { id: 'ai', label: 'AI Business Assistant', icon: Cpu, route: '/dashboard/ai-assistant' },
  ];

  const activeNavConfig = demoNavItems.find((item) => item.id === activeTab) || demoNavItems[0];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 overflow-hidden">
        {/* Glow gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-purple-600/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[250px] bg-indigo-600/15 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="relative inline-block mb-6">
            <button
              type="button"
              onClick={() => setHeroNotifOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-950/70 hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 text-xs font-semibold shadow-lg shadow-purple-900/30 transition-all cursor-pointer"
            >
              <Bell className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>
                Live Store Alerts: {highlights.productsCount} Products • {highlights.profilesCount} Customer Profiles
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                Active
              </span>
            </button>

            {heroNotifOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-purple-500/40 shadow-2xl p-4 text-left space-y-3 z-50">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Live Storefront Notifications
                  </div>
                  <button
                    type="button"
                    onClick={() => setHeroNotifOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {highlights.recentUpdates.length === 0 ? (
                  <p className="text-xs text-slate-400 py-2">
                    Customer activity & product uploads will appear here in real time.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {highlights.recentUpdates.map((upd) => (
                      <div key={upd.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <div className="text-slate-200 font-medium capitalize">{upd.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {new Date(upd.timestamp).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <Link
                    to="/login?mode=create-profile"
                    onClick={() => setHeroNotifOpen(false)}
                    className="py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-semibold text-center flex items-center justify-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Create Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroNotifOpen(false);
                      handleSelectTab('store');
                      setShowUploadModal(true);
                    }}
                    className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-200 border border-purple-500/30 text-[11px] font-semibold flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Upload Product
                  </button>
                </div>
              </div>
            )}
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-5xl mx-auto leading-[1.1] mb-6">
            {homeContent.titleTop || 'Smart Business.'}
            {(homeContent.titleHighlight || homeContent.titleTop) && (
              <>
                <br />
                <span className="bg-gradient-to-r from-purple-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  {homeContent.titleHighlight || homeContent.titleTop}
                </span>
              </>
            )}
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal mb-10 leading-relaxed">
            {homeContent.subtitle || 'Launch your online store in 60 seconds, manage inventory, process UPI/card orders, analyze customer CRM, and leverage AI business assistants—all in one place.'}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link to={homeContent.primaryCtaHref || '/register'} className="w-full sm:w-auto bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-500 hover:to-indigo-500 text-white px-8 py-4 rounded-2xl font-bold text-base shadow-xl shadow-purple-600/30 transition-all flex items-center justify-center gap-3 group">
              {homeContent.primaryCtaLabel || 'Start Free Trial'} <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to={homeContent.secondaryCtaHref || '/login?mode=create-profile'} className="w-full sm:w-auto bg-slate-900/80 hover:bg-slate-800 text-purple-200 border border-purple-500/40 px-8 py-4 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-3">
              <UserPlus className="w-5 h-5 text-purple-400" /> {homeContent.secondaryCtaLabel || 'Create a New Profile'}
            </Link>
          </div>

          {homeContent.heroImage && (
            <div className="max-w-4xl mx-auto rounded-3xl overflow-hidden border border-purple-400/25 shadow-2xl shadow-purple-950/50 bg-slate-950">
              <MediaPreview src={homeContent.heroImage} alt={homeContent.titleTop || 'VYAPAARX hero'} className="w-full h-auto max-h-[420px] object-cover" />
            </div>
          )}

          {/* Interactive Live Demo Dashboard Preview Window */}
          <div
            id="live-demo-dashboard"
            className="relative max-w-6xl mx-auto rounded-3xl p-3 bg-gradient-to-b from-purple-500/30 via-slate-800/50 to-slate-900/90 border border-purple-500/30 shadow-2xl shadow-purple-950/80"
          >
            <div className="bg-[#03060b] rounded-2xl overflow-hidden border border-slate-800 text-left">
              {/* Window Header */}
              <div className="bg-slate-900/90 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                  <span className="ml-3 text-xs text-slate-400 font-mono">
                    https://app.vyapaarx.in{activeNavConfig.route}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    to={activeNavConfig.route}
                    className="text-xs font-semibold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
                  >
                    Open Full Page <ExternalLink className="w-3 h-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setHeroNotifOpen((prev) => !prev)}
                    className="flex items-center gap-2 text-xs text-purple-200 bg-purple-950/60 hover:bg-purple-900/70 px-3 py-1 rounded-lg border border-purple-500/40 transition-colors cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> Live Alerts ({highlights.recentUpdates.length})
                  </button>
                </div>
              </div>

              {/* Window Body */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 bg-gradient-to-br from-[#050B14] to-[#03060b]">
                {/* Left Sidebar Navigation (Interactive Buttons + URL Sync) */}
                <div className="md:col-span-1 space-y-2 md:border-r border-slate-800/80 md:pr-4 flex flex-col justify-between">
                  <div className="space-y-2" role="tablist" aria-label="Live Demo Dashboard Navigation">
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      Navigation
                    </div>
                    {demoNavItems.map((item) => {
                      const Icon = item.icon;
                      const isSelected = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handleSelectTab(item.id)}
                          className={`w-full text-left p-2.5 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-purple-600 text-white font-semibold shadow-md shadow-purple-600/30'
                              : 'bg-slate-900 text-slate-300 font-medium hover:bg-slate-800 hover:text-white border border-transparent hover:border-slate-700'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-purple-400'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-800/80 space-y-2">
                    <Link
                      to="/login?mode=create-profile"
                      className="w-full block text-center py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-semibold transition-all"
                    >
                      Create a New Profile
                    </Link>
                    {!user ? (
                      <button
                        type="button"
                        onClick={signInWithGoogle}
                        className="w-full py-2 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 text-[11px] font-semibold transition-all"
                      >
                        Sign in to Sync Live DB
                      </button>
                    ) : (
                      <Link
                        to="/dashboard"
                        className="w-full block text-center py-2 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold hover:bg-emerald-500/20 transition-all"
                      >
                        Synced: {storeName}
                      </Link>
                    )}
                  </div>
                </div>

                {/* Right Content Panel */}
                <div className="md:col-span-3 space-y-6">
                  {activeTab === 'overview' && (
                    <div className="space-y-6 animate-fadeIn">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                          <div className="text-xs text-slate-400 mb-1">Total Sales</div>
                          <div className="text-2xl font-black text-white">
                            ₹{demoOverviewMetrics.totalSales.toLocaleString('en-IN')}
                          </div>
                          <div className="text-xs text-emerald-400 mt-1 font-semibold">
                            {demoOverviewMetrics.totalSales > 0
                              ? 'Verified database revenue'
                              : user
                              ? 'No paid orders yet'
                              : 'Sign in for live store data'}
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                          <div className="text-xs text-slate-400 mb-1">Active Orders</div>
                          <div className="text-2xl font-black text-white">
                            {demoOverviewMetrics.ordersCount}
                          </div>
                          <div className="text-xs text-purple-400 mt-1 font-semibold">
                            {demoOverviewMetrics.ordersCount > 0
                              ? 'Live order fulfillment'
                              : 'No orders recorded yet'}
                          </div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                          <div className="text-xs text-slate-400 mb-1">Customer CRM</div>
                          <div className="text-2xl font-black text-white">
                            {demoOverviewMetrics.customersCount}
                          </div>
                          <div className="text-xs text-emerald-400 mt-1 font-semibold">
                            {demoOverviewMetrics.customersCount > 0
                              ? 'Registered buyers'
                              : 'Awaiting registered buyers'}
                          </div>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                          <div className="text-sm font-bold text-white">Revenue Growth Trend</div>
                          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
                            <button
                              type="button"
                              onClick={() => setRangeFilter('all')}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-colors ${
                                rangeFilter === 'all'
                                  ? 'bg-purple-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              All Time
                            </button>
                            <button
                              type="button"
                              onClick={() => setRangeFilter('7days')}
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md transition-colors ${
                                rangeFilter === '7days'
                                  ? 'bg-purple-600 text-white'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              Last 7 Days
                            </button>
                          </div>
                        </div>

                        {demoOverviewMetrics.series.length === 0 ? (
                          <div className="h-36 flex flex-col items-center justify-center text-center space-y-2 bg-slate-950/60 rounded-xl border border-slate-800/80 px-4">
                            <BarChart3 className="w-7 h-7 text-slate-600" />
                            <p className="text-xs font-semibold text-slate-300">
                              No verified revenue trend yet
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {user
                                ? 'Record or receive your first paid order to see real-time revenue bars.'
                                : 'Sign in with Google or open the Business Dashboard to connect your real store.'}
                            </p>
                          </div>
                        ) : (
                          <div className="h-36 flex items-end justify-between gap-3 pt-4 px-2">
                            {demoOverviewMetrics.series.map(([date, val]) => (
                              <div key={date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                                <div
                                  className="w-full max-w-[44px] bg-gradient-to-t from-purple-600 to-indigo-500 rounded-t-lg transition-all hover:opacity-100 opacity-90 shadow-lg shadow-purple-600/30"
                                  style={{
                                    height: `${Math.max(12, Math.round((val / demoOverviewMetrics.maxBar) * 100))}%`,
                                  }}
                                  title={`${date}: ₹${val.toLocaleString('en-IN')}`}
                                ></div>
                                <span className="text-[10px] text-slate-400">{date.slice(5)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'store' && (
                    <div className="space-y-5 animate-fadeIn">
                      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] text-slate-400">Public Storefront Link</div>
                          <div className="text-xs sm:text-sm font-mono font-bold text-purple-300 truncate">
                            {storeUrl}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={handleCopyStoreUrl}
                            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-1.5"
                          >
                            {copiedUrl ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copy Link
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowUploadModal((prev) => !prev)}
                            className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" /> Upload Product (Pic / Video)
                          </button>
                        </div>
                      </div>

                      {showUploadModal && (
                        <form
                          onSubmit={handleDemoProductUpload}
                          className="p-4 rounded-2xl bg-slate-900/95 border border-purple-500/40 space-y-3 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <Plus className="w-4 h-4 text-purple-400" /> Upload Product (Photo or Video)
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowUploadModal(false)}
                              className="text-slate-400 hover:text-white"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          {uploadErr && (
                            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300">
                              {uploadErr}
                            </div>
                          )}
                          {uploadMsg && (
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> {uploadMsg}
                            </div>
                          )}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <input
                              type="text"
                              required
                              placeholder="Product Name"
                              value={uploadForm.name}
                              onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                            />
                            <input
                              type="number"
                              min={1}
                              required
                              placeholder="Price (₹)"
                              value={uploadForm.price}
                              onChange={(e) => setUploadForm({ ...uploadForm, price: Number(e.target.value) })}
                              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                            />
                            <select
                              value={uploadForm.category}
                              onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                            >
                              <option>Apparel & Fashion</option>
                              <option>Home & Living</option>
                              <option>Gourmet & Foods</option>
                              <option>Footwear</option>
                              <option>Beauty & Wellness</option>
                              <option>Digital Products</option>
                            </select>
                          </div>
                          {!user && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <input
                                type="text"
                                placeholder="Your Name"
                                value={uploadForm.uploaderName}
                                onChange={(e) => setUploadForm({ ...uploadForm, uploaderName: e.target.value })}
                                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                              />
                              <input
                                type="email"
                                placeholder="Your Email"
                                value={uploadForm.uploaderEmail}
                                onChange={(e) => setUploadForm({ ...uploadForm, uploaderEmail: e.target.value })}
                                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                              />
                            </div>
                          )}
                          <ImageUploadField
                            label="Product Media (Photo or Video)"
                            value={uploadForm.image}
                            onChange={(url) => setUploadForm({ ...uploadForm, image: url })}
                            compact
                          />
                          <button
                            type="submit"
                            disabled={uploadingProduct}
                            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold disabled:opacity-50"
                          >
                            {uploadingProduct ? 'Publishing...' : 'Publish Product'}
                          </button>
                        </form>
                      )}

                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-purple-400" /> Storefront Theme Accent
                        </span>
                        <div className="flex items-center gap-2">
                          {(['purple', 'indigo', 'emerald', 'amber'] as const).map((color) => (
                            <button
                              key={color}
                              type="button"
                              aria-label={`Select ${color} theme`}
                              onClick={() => setStoreAccent(color)}
                              className={`w-6 h-6 rounded-full transition-transform ${
                                color === 'purple'
                                  ? 'bg-purple-600'
                                  : color === 'indigo'
                                  ? 'bg-indigo-600'
                                  : color === 'emerald'
                                  ? 'bg-emerald-600'
                                  : 'bg-amber-600'
                              } ${storeAccent === color ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'}`}
                            />
                          ))}
                        </div>
                      </div>

                      <div className={`p-5 rounded-2xl bg-gradient-to-r border ${accentClasses[storeAccent]} space-y-4`}>
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-base font-black text-white">{storeName}</h4>
                            <p className="text-xs text-slate-300">
                              {displayedProducts.length} published product{displayedProducts.length === 1 ? '' : 's'}
                            </p>
                          </div>
                          <Link
                            to="/dashboard/products"
                            className="text-xs font-semibold text-purple-300 hover:text-white flex items-center gap-1"
                          >
                            Manage Catalog <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>

                        {displayedProducts.length === 0 ? (
                          <div className="p-6 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1.5">
                            <Package className="w-7 h-7 text-slate-500 mx-auto" />
                            <p className="text-xs font-semibold text-slate-200">No products in catalog yet</p>
                            <p className="text-[11px] text-slate-400">
                              Click "Upload Product (Pic)" above to add a product with its photo directly to this storefront.
                            </p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {displayedProducts.slice(0, 6).map((p) => (
                              <div key={p.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                                {p.image && (
                                  <MediaPreview
                                    src={p.image}
                                    alt={p.name}
                                    className="w-full h-24 object-cover rounded-lg border border-slate-800"
                                  />
                                )}
                                <div className="text-xs font-bold text-white truncate">{p.name}</div>
                                <div className="text-[11px] text-slate-400">{p.category}</div>
                                <div className="text-xs font-semibold text-purple-300">
                                  ₹{p.price.toLocaleString('en-IN')}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'orders' && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(['All', 'Processing', 'Shipped', 'Delivered'] as const).map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => setOrderStatusFilter(status)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                orderStatusFilter === status
                                  ? 'bg-purple-600 text-white shadow'
                                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                              }`}
                            >
                              {status}
                            </button>
                          ))}
                        </div>
                        <Link
                          to="/dashboard/orders"
                          className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
                        >
                          Open Orders Page <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      {filteredOrders.length === 0 ? (
                        <div className="p-8 rounded-2xl bg-slate-900/70 border border-slate-800 text-center space-y-2">
                          <Clock className="w-8 h-8 text-slate-500 mx-auto" />
                          <p className="text-sm font-bold text-white">
                            {orderStatusFilter === 'All'
                              ? 'No orders yet'
                              : `No ${orderStatusFilter.toLowerCase()} orders`}
                          </p>
                          <p className="text-xs text-slate-400 max-w-md mx-auto">
                            {user
                              ? 'Genuine customer orders will appear here as soon as they are placed or recorded.'
                              : 'Sign in with Google or open Orders Management to view and manage your real orders.'}
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-800 text-slate-400 uppercase">
                                <th className="py-2.5 px-3">Order</th>
                                <th className="py-2.5 px-3">Customer</th>
                                <th className="py-2.5 px-3">Total</th>
                                <th className="py-2.5 px-3">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/60 text-slate-200">
                              {filteredOrders.slice(0, 4).map((ord) => (
                                <tr key={ord.id}>
                                  <td className="py-2.5 px-3 font-mono text-purple-300">{ord.orderNumber}</td>
                                  <td className="py-2.5 px-3 font-medium">{ord.customerName}</td>
                                  <td className="py-2.5 px-3 font-bold">₹{ord.totalAmount.toLocaleString('en-IN')}</td>
                                  <td className="py-2.5 px-3">
                                    <select
                                      value={ord.status}
                                      onChange={(e) =>
                                        updateOrderStatus(ord.id, e.target.value as Order['status'])
                                      }
                                      className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200"
                                    >
                                      <option value="Processing">Processing</option>
                                      <option value="Shipped">Shipped</option>
                                      <option value="Delivered">Delivered</option>
                                      <option value="Cancelled">Cancelled</option>
                                    </select>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'ai' && (
                    <div className="space-y-4 animate-fadeIn">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {[
                            'Namaste! Kaise ho aap?',
                            'Website me kahan kya button hai?',
                            'Product photo/video upload kaise karein?',
                            'Super Admin button kahan hai?',
                            'Sales badhane ke tips batao',
                          ].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleSendAiPrompt(preset)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-purple-300 transition-colors"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <Link
                          to="/dashboard/ai-assistant"
                          className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
                        >
                          Full AI Workspace <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                        <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
                          {aiMessages.map((msg, i) => (
                            <div
                              key={i}
                              className={`flex items-start gap-2 ${
                                msg.sender === 'user' ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              {msg.sender === 'ai' && (
                                <div className="w-6 h-6 rounded-lg bg-purple-600 flex items-center justify-center flex-shrink-0">
                                  <Bot className="w-3.5 h-3.5 text-white" />
                                </div>
                              )}
                              <div
                                className={`px-3 py-2 rounded-xl text-xs max-w-md whitespace-pre-wrap leading-relaxed ${
                                  msg.sender === 'ai'
                                    ? 'bg-slate-950 border border-slate-800 text-slate-200'
                                    : 'bg-purple-600 text-white'
                                }`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          ))}
                          {aiLoading && (
                            <div className="text-xs text-purple-400 animate-pulse">
                              AI Business Assistant is thinking...
                            </div>
                          )}
                        </div>

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendAiPrompt();
                          }}
                          className="flex items-center gap-2 pt-2 border-t border-slate-800"
                        >
                          <input
                            type="text"
                            value={aiInput}
                            onChange={(e) => setAiInput(e.target.value)}
                            placeholder="Ask AI Business Assistant..."
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                          />
                          <button
                            type="submit"
                            disabled={aiLoading}
                            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                          >
                            Send <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 border-y border-slate-800/80 text-center grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="text-3xl font-black text-white">25,000+</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Active MSME Stores</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">₹450 Cr+</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Processed GMV</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">99.98%</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Platform Uptime</div>
          </div>
          <div>
            <div className="text-3xl font-black text-white">4.9 / 5</div>
            <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Merchant Rating</div>
          </div>
        </div>
      </section>

      {/* Three Pillars Section matching reference image structure */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Complete Platform. <span className="text-purple-400">End-to-End Business Solution.</span>
          </h2>
          <p className="text-slate-400 text-base">From your public storefront to powerful business dashboards and super admin control — everything in one unified SaaS ecosystem.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Public Website */}
          <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900/90 to-[#050B14] border border-slate-800 hover:border-purple-500/40 transition-all shadow-xl group">
            <div className="w-12 h-12 rounded-2xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">1. Public Website & Store</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Stunning mobile-responsive online store, high-converting product pages, secure checkout, and instant email order updates (jaatlakshya496@gmail.com).
            </p>
            <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> Custom Store Domain</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> UPI & QR Code Checkout</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> Automated GST Invoicing</li>
            </ul>
            <Link to="/features" className="text-xs font-semibold text-purple-400 flex items-center gap-1.5 hover:text-purple-300">
              Explore public features <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Business Dashboard */}
          <div className="p-8 rounded-3xl bg-gradient-to-b from-purple-950/40 via-slate-900/90 to-[#050B14] border border-purple-500/40 shadow-2xl shadow-purple-950/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-purple-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-widest">Most Popular</div>
            <div className="w-12 h-12 rounded-2xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 mb-6">
              <Store className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">2. Business Dashboard</h3>
            <p className="text-slate-300 text-sm mb-6 leading-relaxed">
              Complete merchant command center to track sales, manage inventory stock, fulfill orders, analyze customer CRM and run AI marketing campaigns.
            </p>
            <ul className="space-y-2.5 text-xs text-slate-200 mb-6">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> Real-time Inventory Alerts</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> AI Product Description Writer</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-purple-400" /> Customer Segmentation & CRM</li>
            </ul>
            <Link to="/dashboard" className="text-xs font-semibold text-purple-300 flex items-center gap-1.5 hover:text-white">
              Open Merchant Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Owner-only Super Admin Panel OR Customer Profile Access */}
          {isOwner ? (
            <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900/90 to-[#050B14] border border-slate-800 hover:border-indigo-500/40 transition-all shadow-xl group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">3. Owner Super Admin Panel</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Private platform control center visible only to you to monitor every customer activity, photo upload, enquiry, and registered store.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Live Customer Activity Feed</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Subscription & Revenue Analytics</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Enquiry & Ticket Inbox</li>
              </ul>
              <Link to="/admin" className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5 hover:text-indigo-300">
                Access Owner Admin Panel <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="p-8 rounded-3xl bg-gradient-to-b from-slate-900/90 to-[#050B14] border border-slate-800 hover:border-indigo-500/40 transition-all shadow-xl group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <UserPlus className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">3. Customer Profile & Upload</h3>
              <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                Create a customer profile in seconds, upload product photos directly to the storefront catalog, and track order updates seamlessly.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-300 mb-6">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Instant Customer Profile Creation</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Direct Product Picture Upload</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-indigo-400" /> Automated Email Confirmations</li>
              </ul>
              <Link to="/login?mode=create-profile" className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5 hover:text-indigo-300">
                Create a New Profile <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Feature Grid / Key Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/50 border border-purple-500/30 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-2">Comprehensive Toolkit</div>
            <h2 className="text-2xl sm:text-4xl font-black text-white">Everything Your Business Needs to Scale</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Online Storefront', desc: 'Instant mobile store with custom domain & theme.', icon: Store, to: '/dashboard/store' },
              { title: 'Products & Catalog', desc: 'Manage variants, barcodes, and pricing effortlessly.', icon: Layers, to: '/dashboard/products' },
              { title: 'Inventory Control', desc: 'Low stock alerts and automated warehouse tracking.', icon: BarChart3, to: '/dashboard/inventory' },
              { title: 'Order Management', desc: 'Track dispatch, delivery status, and returns.', icon: ShoppingCart, to: '/dashboard/orders' },
              { title: 'Customer CRM', desc: 'Build buyer profiles and loyalty reward tiers.', icon: Users, to: '/dashboard/customers' },
              { title: 'AI Assistant', desc: 'Smart AI business tips and automated copywriter.', icon: Sparkles, to: '/dashboard/ai-assistant' },
              { title: 'Marketing Campaigns', desc: 'Email promotions (jaatlakshya496@gmail.com) and social media tools.', icon: Zap, to: '/dashboard/marketing' },
              { title: 'Secure Subscriptions', desc: 'Flexible billing plans with instant GST invoicing.', icon: ShieldCheck, to: '/dashboard/billing' },
            ].map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={idx}
                  to={feat.to}
                  className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 transition-all group block"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-4 group-hover:bg-purple-600 group-hover:text-white transition-all">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-2">{feat.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-purple-900 rounded-3xl p-10 sm:p-16 border border-purple-500/40 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/20 via-transparent to-transparent"></div>
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">Ready to Transform Your Business?</h2>
            <p className="text-slate-300 text-base sm:text-lg">Join thousands of successful Indian business owners scaling with VYAPAARX today. No credit card required.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link to="/register" className="w-full sm:w-auto bg-white text-purple-950 font-bold px-8 py-4 rounded-2xl text-base shadow-xl hover:bg-purple-50 transition-all">
                Get Started Free in 60s
              </Link>
              <Link to="/contact" className="w-full sm:w-auto bg-purple-950/80 hover:bg-purple-900 text-white border border-purple-400/40 font-bold px-8 py-4 rounded-2xl text-base transition-all">
                Talk to Sales Expert
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
