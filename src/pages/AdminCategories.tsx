import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { api } from './Admin';
import { Plus, Edit, Trash2, Image as ImageIcon, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export function AdminCategories({ token }: { token: string }) {
  const { categories, setCategories, products, setProducts, servers } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [uploading, setUploading] = useState(false);
  
  const [deletePrompt, setDeletePrompt] = useState<string | null>(null);
  const [moveToCategory, setMoveToCategory] = useState<string>('');

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setFormData(prev => ({
      ...prev,
      name,
      slug: !prev.id ? generateSlug(name) : prev.slug
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let saved;
      if (editingId) {
        saved = await api.fetch(`/api/categories/${editingId}`, 'PUT', formData, token);
        setCategories(categories.map(c => c.id === editingId ? saved : c));
      } else {
        saved = await api.fetch(`/api/categories`, 'POST', formData, token);
        setCategories([...categories, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e) { alert('Failed'); }
  };

  const requestDelete = (id: string) => {
    const catProducts = products.filter(p => p.categoryId === id);
    if (catProducts.length > 0) {
      setDeletePrompt(id);
    } else {
      executeDelete(id);
    }
  };

  const executeDelete = async (id: string) => {
    if(!confirm('Are you sure you want to delete this category?')) return;
    try {
      await api.fetch(`/api/categories/${id}`, 'DELETE', null, token);
      setCategories(categories.filter(c => c.id !== id));
      setDeletePrompt(null);
    } catch (e) { alert('Failed to delete'); }
  };

  const handleResolveDelete = async () => {
    if (!deletePrompt) return;
    if (!moveToCategory) {
      alert("Please select a category to move products to, or cancel.");
      return;
    }
    
    // In a real app we'd have a bulk update API. Here we just update local state and let the admin save them one by one or assume we have an endpoint.
    // For simplicity, let's just make a bulk update request
    try {
      await api.fetch(`/api/categories/${deletePrompt}/reassign`, 'POST', { newCategoryId: moveToCategory }, token);
      
      // Update local state
      setProducts(products.map(p => p.categoryId === deletePrompt ? { ...p, categoryId: moveToCategory } : p));
      
      await executeDelete(deletePrompt);
    } catch (e) {
      alert("Failed to reassign and delete.");
    }
  };
  
  const handleDisableInstead = async () => {
    if (!deletePrompt) return;
    try {
      const cat = categories.find(c => c.id === deletePrompt);
      if (cat) {
        const saved = await api.fetch(`/api/categories/${deletePrompt}`, 'PUT', { ...cat, active: false }, token);
        setCategories(categories.map(c => c.id === deletePrompt ? saved : c));
      }
      setDeletePrompt(null);
    } catch (e) { alert("Failed to disable."); }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setUploading(true);
    const body = new FormData();
    body.append('image', e.target.files[0]);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setFormData({ ...formData, image: data.url });
      } else {
        alert('Upload failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) {
      alert('Upload failed: ' + (err.message || err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Categories</h2>
        <button onClick={() => { setEditingId(''); setFormData({ active: true, displayOrder: categories.length + 1 }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Add Category</button>
      </div>

      {deletePrompt && (
        <div className="glass-panel p-6 rounded-2xl mb-8 border border-red-500/30">
          <h3 className="text-xl font-bold text-white mb-2">Category Delete Protection</h3>
          <p className="text-zinc-400 mb-4">This category contains {products.filter(p => p.categoryId === deletePrompt).length} products. You cannot delete it without handling the products first.</p>
          
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Option 1: Move products to another category</label>
              <div className="flex gap-2">
                <select value={moveToCategory} onChange={e => setMoveToCategory(e.target.value)} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white flex-1">
                  <option value="">Select Category</option>
                  {categories.filter(c => c.id !== deletePrompt).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button onClick={handleResolveDelete} disabled={!moveToCategory} className="bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white px-4 py-2 rounded font-bold">Move & Delete</button>
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-zinc-400 mb-2">Option 2: Just disable this category instead</label>
              <button onClick={handleDisableInstead} className="bg-zinc-700 hover:bg-zinc-600 text-white px-4 py-2 rounded font-bold">Disable Category</button>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button onClick={() => setDeletePrompt(null)} className="text-zinc-400 hover:text-white">Cancel</button>
          </div>
        </div>
      )}

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4 border border-purple-500/30">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Category Name *</label>
              <input type="text" placeholder="Name" value={formData.name || ''} onChange={handleNameChange} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Slug *</label>
              <input type="text" placeholder="slug" value={formData.slug || ''} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm text-zinc-400 mb-1">Server Assignment</label>
              <select value={formData.serverId || 'all'} onChange={e => setFormData({...formData, serverId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white">
                <option value="all">Global (All Servers)</option>
                {servers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm text-zinc-400 mb-1">Description</label>
              <textarea placeholder="Description" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" rows={2} />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="block text-sm text-zinc-400">Icon / Image</label>
              <div className="flex items-center gap-4">
                {formData.image && <img src={formData.image} className="w-16 h-16 rounded bg-black/40 p-1 object-cover" />}
                <label className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded cursor-pointer flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Image'}
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div>
                <label className="block text-sm text-zinc-400 mb-1">Display Order</label>
                <input type="number" placeholder="1" value={formData.displayOrder || 1} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="w-24 bg-black/40 border border-white/10 rounded px-4 py-2 text-white" />
              </div>
              <div className="mt-6">
                <label className="flex items-center gap-2 text-white cursor-pointer">
                  <input type="checkbox" checked={formData.active !== false} onChange={e => setFormData({...formData, active: e.target.checked})} className="rounded text-purple-600 focus:ring-purple-500 bg-black/40 border-white/10" />
                  Enabled
                </label>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-white/10">
            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-white hover:bg-white/5 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded font-bold">Save Category</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4">Category</th>
                <th className="p-4">Server</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Products</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.sort((a,b) => (a.displayOrder || 0) - (b.displayOrder || 0)).map(c => (
                <tr key={c.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 flex items-center gap-3">
                    {c.image ? <img src={c.image} className="w-8 h-8 rounded object-cover bg-black/40" /> : <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center"><ImageIcon className="w-4 h-4 text-zinc-500" /></div>}
                    <div>
                      <div className="font-bold text-white">{c.name}</div>
                      <div className="text-xs text-zinc-500 line-clamp-1">{c.description}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    {c.serverId && c.serverId !== 'all' ? (
                      <span className="bg-black/40 border border-white/10 px-2 py-1 rounded text-xs font-medium text-white">{servers.find(s => s.id === c.serverId)?.name || c.serverId}</span>
                    ) : (
                      <span className="bg-blue-500/20 text-blue-400 border border-blue-500/20 px-2 py-1 rounded text-xs font-medium">Global</span>
                    )}
                  </td>
                  <td className="p-4 font-mono text-xs">{c.slug || c.id}</td>
                  <td className="p-4">
                    <span className="bg-white/10 px-2 py-1 rounded-full text-xs">{products.filter(p => p.categoryId === c.id).length}</span>
                  </td>
                  <td className="p-4 text-center">
                    {c.active ? <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">ACTIVE</span> : <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">DISABLED</span>}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(c.id); setFormData(c); }} className="text-blue-400 hover:text-blue-300"><Edit className="w-4 h-4"/></button>
                    <button onClick={() => requestDelete(c.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
