import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { api } from './Admin';
import { Plus, Edit, Trash2, Check, X, Image as ImageIcon } from 'lucide-react';

export function AdminPaymentMethods({ token }: { token: string }) {
  const { paymentMethods, setPaymentMethods } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [uploading, setUploading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let saved;
      if (editingId) {
        saved = await api.fetch(`/api/admin/payment-methods/${editingId}`, 'PUT', formData, token);
        setPaymentMethods(paymentMethods.map(p => p.id === editingId ? saved : p));
      } else {
        saved = await api.fetch(`/api/admin/payment-methods`, 'POST', formData, token);
        setPaymentMethods([...paymentMethods, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e) { alert('Failed'); }
  };

  const handleDelete = async (id: string) => {
    if(!confirm('Delete this payment method?')) return;
    try {
      await api.fetch(`/api/admin/payment-methods/${id}`, 'DELETE', null, token);
      setPaymentMethods(paymentMethods.filter(p => p.id !== id));
    } catch (e) { alert('Failed to delete'); }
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
        setFormData({ ...formData, qrImageUrl: data.url });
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
        <h2 className="text-3xl font-bold text-white">Payment Methods</h2>
        <button onClick={() => { setEditingId(''); setFormData({ enabled: true, displayOrder: 1, country: 'IN', currency: 'INR', type: 'qr' }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Add Method</button>
      </div>

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder="Method Name (e.g. UPI QR)" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" required />
            <select value={formData.country || 'IN'} onChange={e => setFormData({...formData, country: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full">
              <option value="IN">India (IN)</option>
              <option value="NP">Nepal (NP)</option>
              <option value="US">Global (US)</option>
            </select>
            <input type="text" placeholder="Currency (e.g. INR)" value={formData.currency || ''} onChange={e => setFormData({...formData, currency: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full" required />
            <select value={formData.type || 'qr'} onChange={e => setFormData({...formData, type: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full">
              <option value="qr">QR Code (Manual)</option>
              <option value="esewa">eSewa</option>
              <option value="fampay">Fampay</option>
            </select>
            <input type="text" placeholder="Account Identifier (UPI ID, eSewa ID, etc)" value={formData.accountIdentifier || ''} onChange={e => setFormData({...formData, accountIdentifier: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full md:col-span-2" />
            <textarea placeholder="Payment Instructions" value={formData.instructions || ''} onChange={e => setFormData({...formData, instructions: e.target.value})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-full md:col-span-2" rows={3}></textarea>
            
            {['qr', 'fampay', 'esewa'].includes(formData.type) && (
               <div className="md:col-span-2 space-y-2">
                 <label className="text-zinc-400 text-sm">QR Image Upload</label>
                 <div className="flex items-center gap-4">
                   {formData.qrImageUrl && <img src={formData.qrImageUrl} className="w-16 h-16 rounded bg-white p-1 object-contain" />}
                   <label className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded cursor-pointer flex items-center gap-2">
                     <ImageIcon className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload QR'}
                     <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} disabled={uploading} />
                   </label>
                 </div>
               </div>
            )}
            
            <div className="flex items-center gap-2">
               <input type="number" placeholder="Display Order" value={formData.displayOrder || 1} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="bg-black/40 border border-white/10 rounded px-4 py-2 text-white w-32" />
               <label className="flex items-center gap-2 text-white cursor-pointer ml-4">
                 <input type="checkbox" checked={formData.enabled !== false} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="rounded text-purple-600 focus:ring-purple-500 bg-black/40 border-white/10" />
                 Enabled
               </label>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-white hover:bg-white/5 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded">Save</button>
          </div>
        </form>
      )}

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Region</th>
                <th className="p-4">Type</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paymentMethods.sort((a,b) => a.displayOrder - b.displayOrder).map(p => (
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 text-white font-bold">{p.name}</td>
                  <td className="p-4">{p.country} ({p.currency})</td>
                  <td className="p-4 uppercase text-xs">{p.type}</td>
                  <td className="p-4 text-center">
                    {p.enabled ? <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs font-bold">ACTIVE</span> : <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">DISABLED</span>}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(p.id); setFormData(p); }} className="text-blue-400 hover:text-blue-300"><Edit className="w-4 h-4"/></button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300"><Trash2 className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
              {paymentMethods.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No payment methods configured.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
