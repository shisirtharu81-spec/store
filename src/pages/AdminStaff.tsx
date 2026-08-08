import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import { api } from './Admin';

export function AdminStaff({ token }: { token: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const data = await api.fetch('/api/staff');
      if (Array.isArray(data)) setItems(data.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)));
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setFormData({ ...formData, avatarUrl: data.url });
      } else {
        alert('Upload failed: ' + (data.error || 'Unknown error'));
      }
    } catch (e: any) { 
      alert('Upload failed: ' + (e.message || e)); 
    } finally { 
      setUploading(false); 
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) await api.fetch(`/api/staff/${editingId}`, 'PUT', formData, token);
      else await api.fetch('/api/staff', 'POST', formData, token);
      setEditingId(null); setFormData({}); fetchItems();
    } catch (err) { alert('Failed to save'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await api.fetch(`/api/staff/${id}`, 'DELETE', null, token);
      fetchItems();
    } catch (e) { alert('Failed to delete'); }
  };

  if (loading) return <div className="text-zinc-400 p-8 text-center bg-black/20 rounded-2xl border border-white/5 animate-pulse">Loading data...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Staff Members</h2>
        <button onClick={() => { setEditingId(''); setFormData({ enabled: true, displayOrder: items.length + 1 }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold"><Plus className="w-5 h-5"/> Add Staff</button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Name *</label>
              <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" required />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Role *</label>
              <input type="text" value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" required />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Discord Username</label>
              <input type="text" value={formData.discordUsername || ''} onChange={e => setFormData({...formData, discordUsername: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Discord Profile URL</label>
              <input type="url" value={formData.discordProfileUrl || ''} onChange={e => setFormData({...formData, discordProfileUrl: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Display Order</label>
              <input type="number" value={formData.displayOrder || ''} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-zinc-400 text-sm font-bold mb-2">Avatar / Image</label>
              <div className="flex gap-4 items-center">
                {formData.avatarUrl && <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={formData.avatarUrl} alt="Preview" className="h-16 w-16 rounded object-cover border border-white/10" />}
                <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl flex items-center text-white transition-colors">
                  <ImageIcon className="w-4 h-4 mr-2" /> {uploading ? 'Uploading...' : 'Upload Avatar'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
              </div>
            </div>
            <div className="md:col-span-2 flex items-center gap-3">
              <input type="checkbox" id="enabled" checked={formData.enabled !== false} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="w-5 h-5 rounded border-white/10 bg-black/40 text-purple-600 focus:ring-purple-500 cursor-pointer" />
              <label htmlFor="enabled" className="text-white font-bold cursor-pointer">Enabled</label>
            </div>
          </div>
          <div className="flex justify-end gap-4 mt-6">
            <button type="button" onClick={() => setEditingId(null)} className="text-zinc-400 hover:text-white px-4 py-2 font-bold">Cancel</button>
            <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-xl font-bold">Save</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl overflow-x-auto border border-purple-500/20">
        <table className="w-full text-left text-zinc-300">
          <thead className="bg-black/40 border-b border-white/5 text-sm uppercase">
            <tr>
              <th className="px-6 py-4">Staff Member</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Order</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                  No records found. Click 'Add' to create one.
                </td>
              </tr>
            )}
            {items.map(item => (
              <tr key={item.id} className="hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {item.avatarUrl ? <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={item.avatarUrl} className="w-10 h-10 rounded-lg object-cover" alt="" /> : <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-xl">👤</div>}
                    <div className="font-bold text-white">{item.name}</div>
                  </div>
                </td>
                <td className="px-6 py-4"><span className="bg-purple-500/20 text-purple-300 px-2 py-1 rounded font-bold text-xs uppercase">{item.role}</span></td>
                <td className="px-6 py-4">{item.displayOrder}</td>
                <td className="px-6 py-4">{item.enabled !== false ? <span className="text-green-400 font-bold">Enabled</span> : <span className="text-red-400 font-bold">Disabled</span>}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => { setEditingId(item.id); setFormData(item); }} className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg"><Edit className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
