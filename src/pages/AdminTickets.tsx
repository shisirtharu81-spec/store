import React, { useState, useEffect } from 'react';
import { api } from './Admin';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AdminTickets({ token }: { token: string }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await api.fetch('/api/admin/orders', 'GET', null, token);
      // We'll show all orders that have a payment submitted or tickets created
      setOrders(data.filter((o: any) => o.status === 'PAYMENT_SUBMITTED' || o.discordTicketId || o.ticketStatus || o.status === 'PAYMENT_REJECTED' || o.status === 'DELIVERED' || o.status === 'DELIVERY_PENDING'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [token]);

  const handleAction = async (id: string, action: string) => {
    if (!confirm(`Are you sure you want to ${action.replace('-', ' ')}?`)) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/${action}`, 'POST', null, token);
      alert('Action successful');
      fetchTickets();
    } catch (e: any) {
      alert(`Action failed: ${e.message}`);
    }
  };
  
  const handleApprove = async (id: string) => {
    if (!confirm('Approve this payment and start delivery?')) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/approve`, 'POST', null, token);
      fetchTickets();
    } catch (e) {
      alert('Failed to approve');
    }
  };
  
  const handleReject = async (id: string) => {
    if (!confirm('Reject this payment?')) return;
    try {
      await api.fetch(`/api/admin/orders/${id}/reject`, 'POST', null, token);
      fetchTickets();
    } catch (e) {
      alert('Failed to reject');
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'ALL') return true;
    if (filter === 'PENDING') return o.status === 'PAYMENT_SUBMITTED' || o.status === 'PENDING_PAYMENT';
    if (filter === 'ACCEPTED') return o.status === 'PAYMENT_ACCEPTED' || o.status === 'DELIVERY_PENDING';
    if (filter === 'REJECTED') return o.status === 'PAYMENT_REJECTED';
    if (filter === 'DELIVERED') return o.status === 'DELIVERED';
    if (filter === 'FAILED') return o.status === 'FAILED' || o.status === 'DELIVERY_FAILED';
    return o.status === filter;
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Ticket Management</h2>
        <div className="flex items-center gap-4">
          <select value={filter} onChange={e => setFilter(e.target.value)} className="bg-black/40 border border-white/10 text-white rounded-xl px-4 py-2 focus:outline-none focus:border-purple-500">
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending Verification</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
            <option value="DELIVERED">Delivered</option>
            <option value="FAILED">Failed</option>
          </select>
          <button onClick={fetchTickets} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl flex items-center gap-2 transition-colors">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>
      
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-zinc-300">
            <thead className="bg-black/40 uppercase text-xs font-bold border-b border-white/10">
              <tr>
                <th className="p-4">Order / Discord</th>
                <th className="p-4">MC Username</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status / Accept State</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-zinc-400">Loading tickets...</td></tr>
              ) : filteredOrders.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-zinc-400">No tickets found.</td></tr>
              ) : (
                filteredOrders.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(o => (
                  <tr key={o.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-mono text-xs">
                      <div><Link to={`/admin/orders/${o.id}`} className="text-purple-400 hover:underline">{o.orderNumber || o.id.substring(0, 8)}</Link></div>
                      {o.discordTicketId && <div className="text-blue-400 mt-1">Ticket: {o.discordTicketId}</div>}
                    </td>
                    <td className="p-4 font-bold text-white">{o.minecraftUsername || o.customerName}</td>
                    <td className="p-4 text-sm">
                      <div className="font-bold text-green-400">{o.currency} {o.amount}</div>
                      <div className="text-xs text-zinc-500">{o.paymentMethod}</div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${
                        o.status.includes('ACCEPTED') || o.status === 'DELIVERED' || o.status === 'DELIVERY_PENDING' ? 'bg-green-500/20 text-green-400' :
                        o.status.includes('REJECTED') || o.status.includes('FAILED') ? 'bg-red-500/20 text-red-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {o.status.replace('_', ' ')}
                      </span>
                      {o.rejectedBy && <div className="text-xs text-red-400 mt-1">Rejected by: {o.rejectedBy}</div>}
                    </td>
                    <td className="p-4 text-xs text-zinc-500">{new Date(o.createdAt).toLocaleString()}</td>
                    <td className="p-4 text-right flex flex-col items-end gap-2">
                      {o.status === 'PAYMENT_SUBMITTED' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(o.id)} className="px-3 py-1 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded text-xs font-bold">Accept</button>
                          <button onClick={() => handleReject(o.id)} className="px-3 py-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded text-xs font-bold">Reject</button>
                        </div>
                      )}
                      {(!o.discordTicketId || o.ticketStatus === 'FAILED') && (
                        <button onClick={() => handleAction(o.id, 'retry-discord')} className="text-blue-400 hover:text-blue-300 font-medium text-xs flex items-center gap-1">
                           Retry Ticket
                        </button>
                      )}
                      {o.status === "DELIVERY_FAILED" && (
                        <button onClick={() => handleApprove(o.id)} className="px-3 py-1 bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 rounded text-xs font-bold mt-2 w-full">Retry Delivery</button>
                      )}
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
