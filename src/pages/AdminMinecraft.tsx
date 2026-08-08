import React, { useState } from 'react';
import { api } from './Admin';
import { Server, Edit, Trash2, Plus, Zap, RefreshCw } from 'lucide-react';
import { useStore, Server as MCServer } from '../store/useStore';

export function AdminMinecraft({ token }: { token: string }) {
  const { servers, setServers } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<MCServer>>({});
  const [statusMap, setStatusMap] = useState<Record<string, any>>({});
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let saved;
      if (editingId) {
        saved = await api.fetch(`/api/servers/${editingId}`, 'PUT', formData, token);
        setServers(servers.map(s => s.id === editingId ? saved : s));
      } else {
        saved = await api.fetch(`/api/servers`, 'POST', formData, token);
        setServers([...servers, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e: any) {
      alert(e.message || 'Failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this server?')) return;
    try {
      await api.fetch(`/api/servers/${id}`, 'DELETE', null, token);
      setServers(servers.filter(s => s.id !== id));
    } catch (e: any) {
      alert(e.message || 'Failed to delete server');
    }
  };

  const handleTest = async (id: string) => {
    setTestingId(id);
    try {
      const data = await api.fetch(`/api/servers/${id}/test`, 'GET', null, token);
      setStatusMap({ ...statusMap, [id]: data });
    } catch (e) {
      setStatusMap({ ...statusMap, [id]: { success: false, error: 'Connection failed' } });
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Server className="w-8 h-8 text-purple-500" /> Minecraft Servers
        </h2>
        <button onClick={() => { setEditingId(''); setFormData({ enabled: true, edition: 'java', port: 25565 }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4"/> Add Server
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Server Name</label>
              <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required placeholder="e.g. Survival" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Slug (URL)</label>
              <input type="text" value={formData.slug || ''} onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required placeholder="e.g. survival" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Host / IP</label>
              <input type="text" value={formData.host || ''} onChange={e => setFormData({...formData, host: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required placeholder="e.g. localhost or play.volexmc.com" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Port</label>
              <input type="number" value={formData.port || ''} onChange={e => setFormData({...formData, port: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">RCON Host</label>
              <input type="text" value={formData.rconHost || ''} onChange={e => setFormData({...formData, rconHost: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" placeholder="e.g. localhost" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">RCON Port</label>
              <input type="number" value={formData.rconPort || ''} onChange={e => setFormData({...formData, rconPort: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">RCON Password</label>
              <input type="password" value={formData.rconPassword || ''} onChange={e => setFormData({...formData, rconPassword: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" placeholder="Leave empty to keep existing" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm mb-1">Edition</label>
              <select value={formData.edition || 'java'} onChange={e => setFormData({...formData, edition: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required>
                <option value="java">Java Edition</option>
                <option value="bedrock">Bedrock Edition</option>
              </select>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <input type="checkbox" id="srv_enabled" checked={formData.enabled || false} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="w-4 h-4 rounded border-white/10" />
            <label htmlFor="srv_enabled" className="text-white">Enabled</label>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-zinc-400 hover:text-white">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl">Save Server</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {servers.map(s => (
          <div key={s.id} className={`glass-panel p-6 rounded-2xl border ${s.enabled ? 'border-purple-500/30' : 'border-white/10 opacity-70'} relative`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  {s.name}
                  {!s.enabled && <span className="text-xs bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">Disabled</span>}
                </h3>
                <div className="text-zinc-400 text-sm font-mono mt-1">/shop/{s.slug}</div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleTest(s.id)} disabled={testingId === s.id} className="text-zinc-400 hover:text-blue-400 p-2 bg-black/20 rounded-lg transition-colors">
                  <RefreshCw className={`w-4 h-4 ${testingId === s.id ? 'animate-spin' : ''}`} />
                </button>
                <button onClick={() => { setEditingId(s.id); setFormData({ ...s, rconPassword: '' }); }} className="text-zinc-400 hover:text-purple-400 p-2 bg-black/20 rounded-lg transition-colors">
                  <Edit className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(s.id)} className="text-zinc-400 hover:text-red-400 p-2 bg-black/20 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 mb-4 bg-black/20 p-4 rounded-xl">
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Host</span>
                <span className="text-zinc-300 font-mono">{s.host}:{s.port}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">RCON</span>
                <span className="text-zinc-300 font-mono">{s.rconHost || s.host}:{s.rconPort || s.port}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-zinc-500">Edition</span>
                <span className="text-zinc-300 capitalize">{s.edition}</span>
              </div>
            </div>

            {statusMap[s.id] && (
              <div className={`p-3 rounded-xl text-sm flex items-center gap-2 ${statusMap[s.id].success ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                <div className={`w-2 h-2 rounded-full ${statusMap[s.id].success ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                {statusMap[s.id].success ? `Online - ${statusMap[s.id].players?.online || 0} Players` : (statusMap[s.id].error || 'Offline')}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
