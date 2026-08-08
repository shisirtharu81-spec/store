import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Megaphone } from 'lucide-react';
import { api } from './Admin';
import { cn } from '../lib/utils';

export function AdminAnnouncements({ token }: { token: string }) {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await api.fetch('/api/admin/announcements', 'GET', null, token);
      setAnnouncements(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let saved;
      if (editingId) {
        saved = await api.fetch(`/api/admin/announcements/${editingId}`, 'PUT', formData, token);
        setAnnouncements(announcements.map(a => a.id === editingId ? saved : a));
      } else {
        saved = await api.fetch(`/api/admin/announcements`, 'POST', formData, token);
        setAnnouncements([...announcements, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e: any) { alert('Failed: ' + e.message); }
  };

  const handleDelete = async (id: string) => {
    if(!confirm('Delete this announcement?')) return;
    try {
      await api.fetch(`/api/admin/announcements/${id}`, 'DELETE', null, token);
      setAnnouncements(announcements.filter(a => a.id !== id));
    } catch (e) { alert('Failed to delete'); }
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Megaphone className="w-8 h-8 text-purple-500" />
          Announcements
        </h2>
        <button onClick={() => { setEditingId(''); setFormData({ enabled: true }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Add Announcement</button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
               <label className="block text-zinc-400 text-sm mb-1">Message</label>
               <input type="text" placeholder="e.g. 50% OFF SUMMER SALE!" value={formData.message || ''} onChange={e => setFormData({...formData, message: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" required />
            </div>
            <div>
               <label className="block text-zinc-400 text-sm mb-1">Link (Optional)</label>
               <input type="text" placeholder="e.g. /store" value={formData.link || ''} onChange={e => setFormData({...formData, link: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" />
            </div>
            <div>
               <label className="block text-zinc-400 text-sm mb-1">Coupon Percentage (Optional)</label>
               <input type="number" placeholder="e.g. 20" value={formData.couponPercentage || ''} onChange={e => setFormData({...formData, couponPercentage: parseInt(e.target.value) || 0})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" />
            </div>

            <div className="flex items-end pb-2">
               <label className="flex items-center gap-2 text-white cursor-pointer ml-1">
                 <input type="checkbox" checked={formData.enabled !== false} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="w-5 h-5 rounded accent-purple-600 bg-black/40 border-white/10" />
                 Enabled
               </label>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-white hover:bg-white/5 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">Save Announcement</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4">Message</th>
                <th className="p-4">Link</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {announcements.map(a => (
                <tr key={a.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 text-white font-bold">{a.message}</td>
                  <td className="p-4 text-sm text-zinc-400">{a.link || '-'}</td>
                  <td className="p-4 text-center">
                    {a.enabled ? <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">ACTIVE</span> : <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">DISABLED</span>}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(a.id); setFormData(a); }} className="text-blue-400 hover:text-blue-300 p-2 bg-white/5 rounded hover:bg-white/10"><Edit className="w-4 h-4"/></button>
                    <button onClick={() => handleDelete(a.id)} className="text-red-400 hover:text-red-300 p-2 bg-white/5 rounded hover:bg-white/10"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
              {announcements.length === 0 && (
                <tr><td colSpan={4} className="p-8 text-center text-zinc-500">No announcements configured.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
