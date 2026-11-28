import React, { useState } from 'react';
import { UserCog } from 'lucide-react';
import { initialAdminUsers } from '../../data/mockData';
import { AdminUser } from '../../types';

export default function UserManagement() {
  const [admins] = useState<AdminUser[]>(initialAdminUsers);

  return (
    <div className="space-y-8">
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-indigo-500/20 flex items-center justify-between shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Access Control & Roles</span>
          <h1 className="text-2xl font-black text-white">Admin User Management</h1>
          <p className="text-xs text-slate-400">Manage administrator roles, permissions, and security access levels.</p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/90 border border-indigo-500/20 shadow-xl overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-xs text-slate-400 uppercase tracking-wider">
              <th className="py-3 px-4">Admin Name</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Role Permission</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Last Login</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-sm text-slate-300">
            {admins.map(a => (
              <tr key={a.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-3.5 px-4 font-bold text-white text-xs sm:text-sm">{a.name}</td>
                <td className="py-3.5 px-4 font-mono text-xs text-indigo-300">{a.email}</td>
                <td className="py-3.5 px-4"><span className="px-2.5 py-1 rounded bg-indigo-500/10 text-indigo-300 text-xs font-semibold">{a.role}</span></td>
                <td className="py-3.5 px-4"><span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-400">{a.status}</span></td>
                <td className="py-3.5 px-4 text-xs text-slate-400">{a.lastLogin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
