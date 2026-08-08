import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { api } from './Admin';

export function AdminGenericCrud({ token, title, endpoint, fields }: { token: string, title: string, endpoint: string, fields: any[] }) {
  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      const data = await api.fetch(endpoint);
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.fetch(`${endpoint}/${editingId}`, 'PUT', formData, token);
      } else {
        await api.fetch(endpoint, 'POST', formData, token);
      }
      setEditingId(null);
      setFormData({});
      fetchItems();
    } catch (err: any) {
      alert(`Failed to save: ${err.message || 'Unknown error'}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await api.fetch(`${endpoint}/${id}`, 'DELETE', null, token);
      fetchItems();
    } catch (err: any) {
      alert(`Failed to delete: ${err.message || 'Unknown error'}`);
    }
  };

  if (loading) return <div className="text-zinc-400 p-8 text-center bg-black/20 rounded-2xl border border-white/5 animate-pulse">Loading data...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">{title}</h2>
        <button 
          onClick={() => { setEditingId(''); setFormData({}); }}
          className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl font-bold transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add New
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <h3 className="text-xl font-bold text-white">{editingId ? 'Edit' : 'Create'}</h3>
          {fields.map(field => (
            <div key={field.name}>
              <label className="block text-zinc-400 text-sm font-bold mb-2">{field.label}</label>
              {field.type === 'textarea' ? (
                <textarea 
                  value={formData[field.name] || ''}
                  onChange={e => setFormData({ ...formData, [field.name]: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white"
                  required={field.required}
                />
              ) : (
                <input 
                  type={field.type}
                  value={formData[field.name] || ''}
                  onChange={e => setFormData({ ...formData, [field.name]: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white"
                  required={field.required}
                />
              )}
            </div>
          ))}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={() => setEditingId(null)} className="text-zinc-400 hover:text-white px-4 py-2">Cancel</button>
            <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-xl font-bold">Save</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl overflow-x-auto border border-purple-500/20">
        <table className="w-full text-left text-zinc-300">
          <thead className="bg-black/40 border-b border-white/5 text-sm uppercase">
            <tr>
              {fields.map(f => <th key={f.name} className="px-6 py-4">{f.label}</th>)}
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
                {fields.map(f => (
                  <td key={f.name} className="px-6 py-4">{item[f.name]}</td>
                ))}
                <td className="px-6 py-4 text-right space-x-2">
                  <button onClick={() => { setEditingId(item.id); setFormData(item); }} className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
