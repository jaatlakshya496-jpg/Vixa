import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  CheckCircle2,
  Send,
  RefreshCw,
  Database,
  Clock,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useSupabase } from '../../context/SupabaseContext';
import {
  OWNER_EMAIL,
  SUPABASE_ENQUIRIES_SQL,
  syncEnquiryToSupabase,
} from '../../lib/supabaseEnquiries';

interface EnquiryItem {
  id: string;
  storeId: string | null;
  recipientEmail: string;
  eventType: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  metadata: Record<string, unknown>;
  emailStatus: string;
  deliveryProvider: string;
  supabaseSynced: string;
  status: 'Unread' | 'Read' | 'Replied';
  createdAt: string;
}

interface EmailStatusInfo {
  recipientEmail: string;
  smtpConfigured: boolean;
  resendConfigured: boolean;
  supabaseServerConfigured: boolean;
  activeProvider: 'smtp' | 'resend' | 'database-inbox';
  totalEnquiries: number;
  unreadEnquiries: number;
}

export default function EnquiriesInbox() {
  const { authFetch } = useAuth();
  const { activeStore } = useStore();
  const { isConfigured: supabaseClientConfigured } = useSupabase();

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [statusInfo, setStatusInfo] = useState<EmailStatusInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'All' | 'Unread' | 'Read' | 'Replied'>('All');
  const [testingEmail, setTestingEmail] = useState(false);
  const [testBanner, setTestBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showSetupSql, setShowSetupSql] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const storeQuery = activeStore?.id ? `?storeId=${encodeURIComponent(activeStore.id)}` : '';
      const [enqRes, statusRes] = await Promise.all([
        authFetch(`/api/enquiries${storeQuery}`),
        authFetch(`/api/email/status${storeQuery}`),
      ]);

      if (!enqRes.ok) {
        throw new Error('Failed to load enquiries');
      }
      const enqData: EnquiryItem[] = await enqRes.json();
      setEnquiries(enqData);
      if (statusRes.ok) {
        setStatusInfo(await statusRes.json());
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to fetch enquiries');
    } finally {
      setLoading(false);
    }
  }, [authFetch, activeStore?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (id: string, nextStatus: EnquiryItem['status']) => {
    try {
      const res = await authFetch(`/api/enquiries/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update enquiry status');
    }
  };

  const handleSendTest = async () => {
    try {
      setTestingEmail(true);
      setTestBanner(null);
      setErrorMsg(null);

      const syncResult = await syncEnquiryToSupabase({
        id: `enq-test-${Date.now()}`,
        eventType: 'system_test_email',
        senderName: activeStore?.ownerName || 'Lakshya Malik',
        senderEmail: OWNER_EMAIL,
        subject: 'VYAPAARX Live Email & Enquiry Test',
        message: `Live pipeline test triggered for ${OWNER_EMAIL}.`,
        recipientEmail: OWNER_EMAIL,
      });

      const res = await authFetch('/api/enquiries/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId: activeStore?.id,
          clientSupabaseSynced: syncResult.synced,
        }),
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload.error || 'Failed to send test enquiry');
      }

      const created: EnquiryItem = await res.json();
      setTestBanner(
        created.deliveryProvider === 'database-inbox'
          ? `Test alert saved to your Enquiries Inbox for ${OWNER_EMAIL}. Add SMTP_USER/SMTP_PASS or RESEND_API_KEY in Secrets for direct Gmail inbox delivery.`
          : `Test email delivered directly to ${OWNER_EMAIL} via ${created.deliveryProvider.toUpperCase()}!`
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Test enquiry failed');
    } finally {
      setTestingEmail(false);
    }
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_ENQUIRIES_SQL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const filtered = enquiries.filter((item) =>
    filterStatus === 'All' ? true : item.status === filterStatus
  );

  const unreadCount = enquiries.filter((e) => e.status === 'Unread').length;
  const recipient = statusInfo?.recipientEmail || OWNER_EMAIL;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
            Unified Alert & Enquiry Router
          </span>
          <h1 className="text-2xl font-black text-white">Enquiries & Email Inbox</h1>
          <p className="text-xs text-slate-400">
            Every contact enquiry, order, customer registration, and storefront action is routed to{' '}
            <strong className="text-purple-300">{recipient}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={handleSendTest}
            disabled={testingEmail}
            className="bg-purple-600 hover:bg-purple-500 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-lg shadow-purple-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {testingEmail ? 'Sending Test...' : `Test Email to ${recipient}`}
          </button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
          <div className="text-xs text-slate-400 uppercase font-semibold">Owner Email Target</div>
          <div className="text-sm font-bold text-white break-all flex items-center gap-2">
            <Mail className="w-4 h-4 text-purple-400 flex-shrink-0" />
            {recipient}
          </div>
          <div className="text-[11px] text-emerald-400">
            {statusInfo?.smtpConfigured
              ? 'Live Gmail SMTP delivery active'
              : statusInfo?.resendConfigured
                ? 'Live Resend email delivery active'
                : 'Database Inbox active (add SMTP or Resend secret for Gmail inbox push)'}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
          <div className="text-xs text-slate-400 uppercase font-semibold">Supabase Enquiry Sync</div>
          <div className="text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            {supabaseClientConfigured || statusInfo?.supabaseServerConfigured
              ? 'Supabase Connected'
              : 'Ready for Supabase URL'}
          </div>
          <button
            type="button"
            onClick={() => setShowSetupSql((prev) => !prev)}
            className="text-[11px] text-purple-400 hover:text-purple-300 underline"
          >
            {showSetupSql ? 'Hide Supabase Table SQL' : 'View Supabase Table SQL & Setup'}
          </button>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
          <div className="text-xs text-slate-400 uppercase font-semibold">Inbox Summary</div>
          <div className="text-2xl font-black text-white">
            {enquiries.length}{' '}
            <span className="text-xs font-semibold text-purple-300">
              ({unreadCount} unread)
            </span>
          </div>
          <div className="text-[11px] text-slate-400">All website actions captured automatically</div>
        </div>
      </div>

      {testBanner && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{testBanner}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {showSetupSql && (
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white">
                Supabase Table SQL & Email Delivery Secrets
              </h3>
              <p className="text-xs text-slate-400">
                Run this SQL in your Supabase SQL Editor so client enquiries sync directly into Supabase for {OWNER_EMAIL}, and add SMTP_USER + SMTP_PASS (or RESEND_API_KEY) in Secrets for direct Gmail inbox delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopySql}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 flex items-center gap-2 self-start"
            >
              {copiedSql ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied SQL
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Supabase SQL
                </>
              )}
            </button>
          </div>
          <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] text-purple-200 overflow-x-auto font-mono">
            {SUPABASE_ENQUIRIES_SQL}
          </pre>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['All', 'Unread', 'Read', 'Replied'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterStatus(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                filterStatus === tab
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <a
          href={`mailto:${recipient}`}
          className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1.5 font-medium"
        >
          Open {recipient} <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Enquiries Feed */}
      {loading ? (
        <div className="p-12 rounded-3xl bg-slate-900/90 border border-slate-800 text-center text-xs text-slate-400">
          Loading enquiries & activity notifications...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-14 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-3 shadow-xl">
          <Mail className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No enquiries in this view yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Whenever a visitor submits the Contact form, registers as a customer, or places an order, the enquiry will appear here and route to {recipient}.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`p-6 rounded-3xl bg-slate-900/90 border transition-all shadow-xl space-y-3 ${
                item.status === 'Unread' ? 'border-purple-500/40' : 'border-slate-800'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    {item.eventType.replace(/_/g, ' ')}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.status === 'Unread'
                        ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                        : item.status === 'Replied'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">{item.emailStatus}</span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleString('en-IN')}
                  </span>
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item.id, e.target.value as EnquiryItem['status'])
                    }
                    className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Unread">Unread</option>
                    <option value="Read">Read</option>
                    <option value="Replied">Replied</option>
                  </select>
                </div>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{item.subject}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  From <strong className="text-slate-200">{item.senderName}</strong>
                  {item.senderEmail ? ` (${item.senderEmail})` : ''} &rarr;{' '}
                  <span className="text-purple-300">{item.recipientEmail}</span>
                </p>
              </div>

              <p className="text-xs text-slate-300 bg-slate-950/70 border border-slate-800/80 rounded-2xl p-4 whitespace-pre-wrap leading-relaxed">
                {item.message}
              </p>

              {item.senderEmail && (
                <div className="flex items-center justify-end">
                  <a
                    href={`mailto:${encodeURIComponent(item.senderEmail)}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
                    onClick={() => handleStatusChange(item.id, 'Replied')}
                    className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" /> Reply via Email
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
