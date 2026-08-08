import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { ImageIcon, Activity, CreditCard, RefreshCw, TerminalSquare } from 'lucide-react';
import { api } from './Admin';
import { AdminPaymentMethods } from './AdminPaymentMethods';

export function AdminPayment({ token }: { token: string }) {
  const [activeTab, setActiveTab] = useState<'methods' | 'transactions' | 'webhooks'>('methods');

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Payment Management</h2>
      
      <div className="flex gap-4 mb-8 overflow-x-auto pb-2">
        <button 
          onClick={() => setActiveTab('methods')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 font-medium whitespace-nowrap transition-colors ${activeTab === 'methods' ? 'bg-purple-600 text-white' : 'bg-black/40 text-zinc-400 hover:text-white hover:bg-white/5'}`}
        >
          <CreditCard className="w-4 h-4" /> Payment Methods
        </button>
        <button 
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 font-medium whitespace-nowrap transition-colors ${activeTab === 'transactions' ? 'bg-purple-600 text-white' : 'bg-black/40 text-zinc-400 hover:text-white hover:bg-white/5'}`}
        >
          <Activity className="w-4 h-4" /> Transactions
        </button>
        <button 
          onClick={() => setActiveTab('webhooks')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 font-medium whitespace-nowrap transition-colors ${activeTab === 'webhooks' ? 'bg-purple-600 text-white' : 'bg-black/40 text-zinc-400 hover:text-white hover:bg-white/5'}`}
        >
          <TerminalSquare className="w-4 h-4" /> Webhook Logs
        </button>
      </div>

      {activeTab === 'methods' && <AdminPaymentMethods token={token} />}
      {activeTab === 'transactions' && <TransactionsTab token={token} />}
      {activeTab === 'webhooks' && <WebhooksTab token={token} />}
    </div>
  );
}

function PaymentSettingsTab({ token }: { token: string }) {
  const { settings, setSettings } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Invalid file format. Only JPG, PNG and WEBP allowed.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    setLoading(true);
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.url) {
        setLocalSettings(s => ({ ...s, paymentQrUrl: data.url }));
      }
    } catch (e: any) {
      alert('Upload failed: ' + (e.message || e));
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      const updated = await api.fetch('/api/settings', 'PUT', localSettings, token);
      setSettings(updated);
      alert('Payment QR settings saved!');
    } catch (e) {
      alert('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-8 rounded-2xl max-w-2xl border border-white/10 space-y-6">
      <div>
        <label className="block text-zinc-400 text-sm font-bold mb-2">Payment QR Code</label>
        <div className="flex flex-col gap-4">
          {localSettings.paymentQrUrl ? (
            <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={localSettings.paymentQrUrl} alt="QR Preview" className="h-64 w-64 object-contain bg-black/40 rounded border border-white/10 p-4" />
          ) : (
            <div className="h-64 w-64 border-2 border-dashed border-white/20 rounded-xl flex items-center justify-center text-zinc-500">
              No QR uploaded
            </div>
          )}
          <div className="flex gap-4 items-center">
            <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl flex items-center transition-colors">
              <ImageIcon className="w-5 h-5 mr-2" /> Upload QR Code
              <input type="file" accept="image/jpeg, image/png, image/webp" className="hidden" onChange={handleUpload} disabled={loading} />
            </label>
            {localSettings.paymentQrUrl && (
              <button 
                className="bg-red-500/20 text-red-400 hover:bg-red-500/40 px-4 py-2 rounded-xl transition-colors"
                onClick={() => setLocalSettings(s => ({ ...s, paymentQrUrl: '' }))}
                disabled={loading}
              >
                Remove QR
              </button>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={saveSettings}
        disabled={loading}
        className="mt-6 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-[0_0_15px_rgba(168,85,247,0.3)]"
      >
        {loading ? 'Saving...' : 'Save QR Settings'}
      </button>
    </div>
  );
}


function TransactionsTab({ token }: { token: string }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const { servers } = useStore();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.fetch('/api/admin/orders', 'GET', null, token);
      setOrders(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [token]);

  const handleApprove = async (id: string) => {
    if (!confirm('Approve this payment?')) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/approve`, 'POST', null, token);
      fetchOrders();
    } catch (e) {
      alert('Failed to approve');
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm('Reject this payment?')) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/reject`, 'POST', null, token);
      fetchOrders();
    } catch (e) {
      alert('Failed to reject');
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'ALL') return true;
    return o.status === filter;
  });

  return (
    <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
      <div className="p-4 flex justify-between items-center border-b border-white/10">
        <h3 className="font-bold text-white">Payment Transactions</h3>
        <div className="flex items-center gap-4">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="bg-black/40 border border-white/10 text-white rounded-xl px-4 py-2 focus:outline-none focus:border-purple-500">
            <option value="ALL">All Status</option>
            <option value="PENDING_PAYMENT">Pending</option>
            <option value="PAYMENT_SUBMITTED">Submitted / Verifying</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
            <option value="EXPIRED">Expired</option>
          </select>
          <button onClick={fetchOrders} className="text-zinc-400 hover:text-white"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-zinc-300">
          <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
            <tr>
              <th className="p-4">Order / Ref</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Server</th>
              <th className="p-4">Product</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Method</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="p-8 text-center text-zinc-400">Loading...</td></tr>
            ) : filteredOrders.length === 0 ? (
              <tr><td colSpan={8} className="p-8 text-center text-zinc-400">No transactions found</td></tr>
            ) : (
              filteredOrders.map(o => (
                <tr key={o.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 font-mono text-xs">
                    <div>{o.orderNumber || o.id.substring(0,8)}</div>
                    {o.customerPaymentReference && <div className="text-purple-400 mt-1">Ref: {o.customerPaymentReference}</div>}
                  </td>
                  <td className="p-4">
                    <div className="text-white font-bold">{o.minecraftUsername || o.customerName}</div>
                  </td>
                  <td className="p-4 text-sm">{servers?.find(s => s.id === o.serverId)?.name || 'Unknown'}</td>
                  <td className="p-4 text-sm">{o.productName}</td>
                  <td className="p-4 text-purple-400 font-bold">{o.currency} {o.amount}</td>
                  <td className="p-4 text-sm">{o.paymentMethod || 'Manual'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      o.status === 'PAID' ? 'bg-green-500/20 text-green-400' : 
                      o.status === 'PAYMENT_SUBMITTED' ? 'bg-blue-500/20 text-blue-400' :
                      o.status === 'FAILED' || o.status === 'EXPIRED' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {o.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 flex gap-2">
                    {o.status === 'PAYMENT_SUBMITTED' && (
                      <>
                        <button onClick={() => handleApprove(o.id)} className="px-3 py-1 bg-green-500/20 hover:bg-green-500/40 text-green-400 rounded text-xs font-bold transition-colors">Approve</button>
                        <button onClick={() => handleReject(o.id)} className="px-3 py-1 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded text-xs font-bold transition-colors">Reject</button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function WebhooksTab({ token }: { token: string }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.fetch('/api/admin/webhooks', 'GET', null, token);
      setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [token]);

  return (
    <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
      <div className="p-4 flex justify-between items-center border-b border-white/10">
        <h3 className="font-bold text-white">Webhook Logs</h3>
        <button onClick={fetchLogs} className="text-zinc-400 hover:text-white"><RefreshCw className="w-4 h-4" /></button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-zinc-300">
          <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
            <tr>
              <th className="p-4">Event ID</th>
              <th className="p-4">Type</th>
              <th className="p-4">Order ID</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-8 text-center text-zinc-400">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} className="p-8 text-center text-zinc-400">No webhook logs found.</td></tr>
            ) : (
              logs.map(l => (
                <tr key={l.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-4 font-mono text-xs">{l.eventId}</td>
                  <td className="p-4 text-sm">{l.eventType}</td>
                  <td className="p-4 font-mono text-xs">{l.orderId}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                        l.status === 'SUCCESS' ? 'bg-green-500/20 text-green-400' : 
                        l.status === 'DUPLICATE' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {l.status}
                    </span>
                    {l.error && <div className="text-red-400 text-xs mt-1">{l.error}</div>}
                  </td>
                  <td className="p-4 text-sm">{new Date(l.receivedAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
