import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';
import { api } from './Admin';
import { cn } from '../lib/utils';

export function AdminCoupons({ token }: { token: string }) {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const res = await api.fetch('/api/admin/coupons', 'GET', null, token);
      setCoupons(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let saved;
      if (editingId) {
        saved = await api.fetch(`/api/admin/coupons/${editingId}`, 'PUT', formData, token);
        setCoupons(coupons.map(c => c.id === editingId ? saved : c));
      } else {
        saved = await api.fetch(`/api/admin/coupons`, 'POST', formData, token);
        setCoupons([...coupons, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e: any) { alert('Failed: ' + e.message); }
  };

  const handleDelete = async (id: string) => {
    if(!confirm('Delete this coupon?')) return;
    try {
      await api.fetch(`/api/admin/coupons/${id}`, 'DELETE', null, token);
      setCoupons(coupons.filter(c => c.id !== id));
    } catch (e) { alert('Failed to delete'); }
  };
  
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Tag className="w-8 h-8 text-purple-500" />
          Discount Coupons
        </h2>
        <button onClick={() => { setEditingId(''); setFormData({ enabled: true, type: 'PERCENTAGE', value: 10 }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Add Coupon</button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
               <label className="block text-zinc-400 text-sm mb-1">Coupon Code</label>
               <input type="text" placeholder="e.g. SUMMER2026" value={formData.code || ''} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full uppercase" required />
            </div>
            
            <div>
               <label className="block text-zinc-400 text-sm mb-1">Discount Type</label>
               <select value={formData.type || 'PERCENTAGE'} onChange={e => setFormData({...formData, type: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full">
                 <option value="PERCENTAGE">Percentage (%)</option>
                 <option value="FIXED">Fixed Amount</option>
               </select>
            </div>

            <div>
               <label className="block text-zinc-400 text-sm mb-1">Discount Value</label>
               <input type="number" step="0.01" min="0.01" placeholder="e.g. 10" value={formData.value || ''} onChange={e => setFormData({...formData, value: parseFloat(e.target.value)})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" required />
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
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">Save Coupon</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Type</th>
                <th className="p-4">Value</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map(c => (
                <tr key={c.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 text-white font-bold tracking-wider">{c.code}</td>
                  <td className="p-4 text-sm">{c.type === 'PERCENTAGE' ? 'Percentage' : 'Fixed Amount'}</td>
                  <td className="p-4 text-purple-400 font-bold">
                    {c.type === 'PERCENTAGE' ? `${c.value}%` : `$${c.value}`}
                  </td>
                  <td className="p-4 text-center">
                    {c.enabled ? <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">ACTIVE</span> : <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">DISABLED</span>}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(c.id); setFormData(c); }} className="text-blue-400 hover:text-blue-300 p-2 bg-white/5 rounded hover:bg-white/10"><Edit className="w-4 h-4"/></button>
                    <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-red-300 p-2 bg-white/5 rounded hover:bg-white/10"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No discount coupons configured.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
