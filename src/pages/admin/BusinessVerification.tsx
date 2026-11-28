import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { AdminOverviewPayload } from './AdminOverview';

export default function BusinessVerification() {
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

  const handleVerify = async (id: string, verified: boolean) => {
    const status = verified ? 'Active' : 'Suspended';
    const res = await authFetch(`/api/admin/businesses/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setBusinesses((prev) =>
        prev.map((b) => (b.id === id ? { ...b, verified, status } : b))
      );
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">KYC Compliance</span>
          <h1 className="text-2xl font-black text-white">Business Verification</h1>
          <p className="text-xs text-slate-400">Review business accounts and approve or suspend merchant stores.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {businesses.length === 0 ? (
          <div className="p-10 rounded-3xl bg-slate-900/90 border border-indigo-500/20 text-center text-xs text-slate-400">
            No registered merchant accounts found.
          </div>
        ) : (
          businesses.map((b) => (
            <div key={b.id} className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-white">{b.businessName}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    b.verified ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                  }`}>
                    {b.verified ? 'Verified & Approved' : b.status}
                  </span>
                </div>
                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-4">
                  <span>Owner: <strong className="text-white">{b.ownerName}</strong></span>
                  <span>Email: <strong className="text-white">{b.email}</strong></span>
                  <span>City: <strong className="text-white">{b.city}</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!b.verified ? (
                  <>
                    <button onClick={() => handleVerify(b.id, true)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow-md flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Approve Store
                    </button>
                    <button onClick={() => handleVerify(b.id, false)} className="px-4 py-2 bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" /> Suspend
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                      <CheckCircle2 className="w-4 h-4" /> Verified Merchant
                    </span>
                    <button onClick={() => handleVerify(b.id, false)} className="px-3 py-1.5 bg-red-600/15 text-red-400 border border-red-500/30 hover:bg-red-600/25 rounded-lg text-[11px] font-semibold">
                      Suspend
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
