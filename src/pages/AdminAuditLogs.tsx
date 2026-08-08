import React, { useState, useEffect } from 'react';
import { ShieldAlert, Clock } from 'lucide-react';
import { api } from './Admin';

export function AdminAuditLogs({ token }: { token: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const data = await api.fetch('/api/auditLogs', 'GET', null, token);
      if (Array.isArray(data)) setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-zinc-400 p-8 text-center bg-black/20 rounded-2xl border border-white/5 animate-pulse">Loading audit logs...</div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <ShieldAlert className="w-8 h-8 text-purple-500" />
        <h2 className="text-3xl font-bold text-white">Audit Logs</h2>
      </div>

      <div className="glass-panel rounded-2xl overflow-x-auto border border-purple-500/20">
        <table className="w-full text-left text-zinc-300">
          <thead className="bg-black/40 border-b border-white/5 text-sm uppercase">
            <tr>
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">Actor</th>
              <th className="px-6 py-4">Action</th>
              <th className="px-6 py-4">Target</th>
              <th className="px-6 py-4 text-right">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {logs.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                  No audit logs found.
                </td>
              </tr>
            )}
            {logs.map((log: any) => (
              <tr key={log.id} className="hover:bg-white/5 text-sm">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Clock className="w-4 h-4" />
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-purple-400">{log.actor}</td>
                <td className="px-6 py-4 font-bold text-white">{log.action}</td>
                <td className="px-6 py-4 text-zinc-400">{log.target}</td>
                <td className="px-6 py-4 text-right">
                  <span className="px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-bold uppercase">{log.result}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
