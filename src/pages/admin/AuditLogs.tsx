import React, { useEffect, useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import MediaPreview from '../../components/MediaPreview';
import type { AdminOverviewPayload } from './AdminOverview';

export default function AuditLogs() {
  const { authFetch } = useAuth();
  const [logs, setLogs] = useState<AdminOverviewPayload['customerActivity']>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const data: AdminOverviewPayload = await res.json();
        setLogs(data.customerActivity || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      l.actorName.toLowerCase().includes(q) ||
      l.actorEmail.toLowerCase().includes(q) ||
      l.detail.toLowerCase().includes(q) ||
      l.type.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Owner Activity Monitor</span>
          <h1 className="text-2xl font-black text-white">Customer & Platform Activity Logs</h1>
          <p className="text-xs text-slate-400">Live audit trail of profile signups, photo uploads, product listings, orders, and enquiries.</p>
        </div>
        <button
          type="button"
          onClick={loadLogs}
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/20 flex items-center justify-between gap-4 shadow-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by customer name, email, or action..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-400">
          Events: <span className="text-white font-bold">{filtered.length}</span>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">
            No matching activity events recorded yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Customer / Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details & Photo</th>
                <th className="py-3 px-4">Store</th>
                <th className="py-3 px-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-white text-xs sm:text-sm">{log.actorName}</div>
                    {log.actorEmail && <div className="text-[11px] font-mono text-indigo-300">{log.actorEmail}</div>}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium text-indigo-300 uppercase">
                    {log.type.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3.5 px-4 text-xs max-w-md">
                    <div className="flex items-center gap-2.5">
                      {log.imageUrl && (
                        <MediaPreview
                          src={log.imageUrl}
                          alt="Asset"
                          controls={false}
                          autoPlayPreview
                          className="w-9 h-9 rounded-lg object-cover border border-slate-700 flex-shrink-0"
                        />
                      )}
                      <span className="text-slate-200">{log.detail}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-300">{log.storeName}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
