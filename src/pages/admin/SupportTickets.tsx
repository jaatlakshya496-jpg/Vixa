import React, { useState, useEffect, useCallback } from 'react';
import { Headphones, CheckCircle2, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminEnquiryTicket {
  id: string;
  eventType: string;
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Read' | 'Replied';
  createdAt: string;
}

export default function SupportTickets() {
  const { user, authFetch } = useAuth();
  const [tickets, setTickets] = useState<AdminEnquiryTicket[]>([]);
  const [loading, setLoading] = useState(false);

  const loadEnquiries = useCallback(async () => {
    if (!user) {
      setTickets([]);
      return;
    }
    try {
      setLoading(true);
      const res = await authFetch('/api/enquiries');
      if (res.ok) {
        setTickets(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [user, authFetch]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const resolveTicket = async (id: string) => {
    if (!user) return;
    const res = await authFetch(`/api/enquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Replied' }),
    });
    if (res.ok) {
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: 'Replied' } : t))
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Merchant Assistance</span>
          <h1 className="text-2xl font-black text-white">Support Tickets & Enquiries</h1>
          <p className="text-xs text-slate-400">Live enquiries and activity notifications routed to jaatlakshya496@gmail.com.</p>
        </div>
      </div>

      {loading ? (
        <div className="p-10 rounded-3xl bg-slate-900/90 border border-indigo-500/20 text-center text-xs text-slate-400">
          Loading support enquiries...
        </div>
      ) : tickets.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900/90 border border-indigo-500/20 text-center space-y-3 shadow-xl">
          <Headphones className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-white">No enquiries or support tickets yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {user
              ? 'Submitted contact enquiries and store alerts routed to jaatlakshya496@gmail.com will appear here.'
              : 'Sign in with Google on the Merchant Dashboard to view live enquiries routed to jaatlakshya496@gmail.com.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map(t => (
            <div key={t.id} className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-indigo-300">{t.id}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    t.status === 'Replied' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {t.status}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-xs text-slate-300">{t.eventType.replace(/_/g, ' ')}</span>
                </div>
                <h3 className="text-base font-bold text-white">{t.subject}</h3>
                <p className="text-xs text-slate-300">{t.message}</p>
                <div className="text-xs text-slate-400 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-indigo-400" />
                  <span>From <strong className="text-white">{t.senderName}</strong> ({t.senderEmail || 'system'}) &rarr; {t.recipientEmail}</span>
                </div>
              </div>

              <div>
                {t.status !== 'Replied' ? (
                  <button onClick={() => resolveTicket(t.id)} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Mark Replied
                  </button>
                ) : (
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Replied
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
