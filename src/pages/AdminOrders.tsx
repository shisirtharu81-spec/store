import React, { useState, useEffect } from 'react';
import { api } from './Admin';
import { Eye, RotateCw, CheckCircle, XCircle, Search, RefreshCw, Undo2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../store/useStore';

export function AdminOrders({ token }: { token: string }) {
  const { servers } = useStore();
  const [serverFilter, setServerFilter] = useState("ALL");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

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

  const filteredOrders = orders.filter(o => {
    if (serverFilter !== 'ALL' && o.serverId !== serverFilter) return false;
    if (filter !== 'ALL' && o.status !== filter && o.fulfillmentStatus !== filter) {
      if (filter === 'FULFILLED' && o.status !== 'FULFILLED') return false;
      if (filter === 'PENDING' && o.status !== 'PENDING') return false;
      if (filter === 'PAID' && o.status !== 'PAID') return false;
      if (filter === 'FAILED' && o.fulfillmentStatus !== 'FAILED') return false;
    }
    if (search) {
      const q = search.toLowerCase();
      return o.orderNumber?.toLowerCase() || o.id?.toLowerCase().includes(q) || 
             o.customerName?.toLowerCase().includes(q) ||
             o.productName?.toLowerCase().includes(q) ||
             o.minecraftUsername?.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Orders</h2>
        <button onClick={fetchOrders} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Search by ID, customer, product..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:border-purple-500"
          />
        </div>
        <select 
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-purple-500"
        >
          <option value="ALL">All Orders</option>
          <option value="PENDING">Payment Pending</option>
          <option value="PAID">Paid</option>
          <option value="FULFILLMENT_PENDING">Fulfillment Pending</option>
          <option value="FULFILLED">Fulfilled</option>
          <option value="FAILED">Failed Fulfillment</option>
        </select>
      </div>

      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4 whitespace-nowrap">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Server</th><th className="p-4">Product</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4">Fulfillment</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-8 text-center text-zinc-400">Loading orders...</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-zinc-400">No orders found.</td></tr>
              ) : (
                filteredOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(o => (
                  <tr key={o.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-mono text-xs">{o.orderNumber || o.id.substring(0, 8)}...</td>
                    <td className="p-4">{o.customerName}</td>
                                        <td className="p-4">
                      {servers.find(s => s.id === o.serverId) ? (
                        <span className={`px-2 py-1 rounded text-xs font-bold ${servers.find(s => s.id === o.serverId)?.slug === 'survival' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                          {servers.find(s => s.id === o.serverId)?.name}
                        </span>
                      ) : <span className="text-zinc-500 text-xs">Unknown</span>}
                    </td>
                    <td className="p-4">{o.productName}</td>
                    <td className="p-4">{o.currency} {o.amount}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        o.status === 'PAID' || o.status === 'FULFILLED' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        o.fulfillmentStatus === 'SUCCESS' ? 'bg-green-500/20 text-green-400' : 
                        o.fulfillmentStatus === 'FAILED' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {o.fulfillmentStatus || 'PENDING'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Link to={`/admin/orders/${o.id}`} className="text-purple-400 hover:text-purple-300 font-medium text-sm flex items-center justify-end gap-1">
                        <Eye className="w-4 h-4" /> View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminOrderDetail({ token }: { token: string }) {
  const { servers } = useStore();
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [internalNote, setInternalNote] = useState('');

  const fetchOrder = async () => {
    try {
      const data = await api.fetch(`/api/admin/orders/${id}`, 'GET', null, token);
      setOrder(data);
      setInternalNote(data.internalNotes || '');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id, token]);

  const saveNote = async () => {
    try {
      await api.fetch(`/api/admin/orders/${id}/note`, 'POST', { note: internalNote }, token);
      alert('Note saved');
      fetchOrder();
    } catch (e) {
      alert('Failed to save note');
    }
  };

  const handleAction = async (action: string) => {
    if (!confirm(`Are you sure you want to ${action.replace('-', ' ')}?`)) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/${action}`, 'POST', null, token);
      alert('Action successful');
      fetchOrder();
    } catch (e: any) {
      alert(`Action failed: ${e.message}`);
    }
  };

  if (loading) return <div className="text-white">Loading order...</div>;
  if (!order) return <div className="text-red-400">Order not found</div>;

  return (
    <div>
      <Link to="/admin/orders" className="text-zinc-400 hover:text-white mb-6 inline-flex items-center gap-2">
        <Undo2 className="w-4 h-4" /> Back to Orders
      </Link>
      
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-1">Order {order.id.substring(0, 8)}</h2>
          <p className="text-zinc-400 font-mono text-sm">{order.id}</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => handleAction('retry-minecraft')} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            Retry Delivery
          </button>
          <button onClick={() => handleAction('retry-discord')} className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            Retry Discord
          </button>
          <button onClick={() => handleAction('refund')} className="bg-red-600/20 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-xl text-sm font-medium transition-colors border border-red-500/20">
            Refund
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">Customer Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-zinc-400">Name</span><span className="text-white">{order.customerName}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Minecraft Username</span><span className="text-white font-mono">{order.minecraftUsername || 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Discord ID</span><span className="text-white font-mono">{order.discordId || 'N/A'}</span></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">Payment Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-zinc-400">Status</span><span className="text-green-400 font-bold">{order.status}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Amount</span><span className="text-white">{order.currency} {order.amount}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Payment ID</span><span className="text-white font-mono">{order.paymentId || 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Payment Ref / UTR</span><span className="text-white font-mono">{order.customerPaymentReference || 'N/A'}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Date</span><span className="text-white">{new Date(order.createdAt).toLocaleString()}</span></div>
          </div>
          {order.paymentScreenshot && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <span className="text-zinc-400 text-sm block mb-2">Payment Screenshot</span>
              <a href={order.paymentScreenshot} target="_blank" rel="noreferrer" className="block w-full max-h-48 overflow-hidden rounded-xl border border-white/10 hover:border-purple-500/50 transition-colors">
                <img src={order.paymentScreenshot} alt="Payment Proof" className="w-full object-cover" />
              </a>
            </div>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-lg font-bold text-white mb-4">Fulfillment Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-zinc-400">Minecraft Status</span><span className={order.fulfillmentStatus === 'SUCCESS' ? 'text-green-400 font-bold' : 'text-yellow-400 font-bold'}>{order.fulfillmentStatus || 'PENDING'}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Discord Ticket</span><span className={order.ticketStatus === 'OPEN' ? 'text-green-400 font-bold' : 'text-zinc-400 font-bold'}>{order.ticketStatus || 'NOT_CREATED'}</span></div>
            <div className="flex justify-between"><span className="text-zinc-400">Ticket ID</span><span className="text-white font-mono">{order.discordTicketId || 'N/A'}</span></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col">
          <h3 className="text-lg font-bold text-white mb-4">Internal Notes</h3>
          <textarea 
            value={internalNote}
            onChange={e => setInternalNote(e.target.value)}
            className="w-full flex-1 bg-black/40 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 resize-none min-h-[100px]"
            placeholder="Add a note about this order..."
          />
          <button onClick={saveNote} className="mt-3 w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-lg font-medium transition-colors">
            Save Note
          </button>
        </div>
      </div>
    </div>
  );
}
