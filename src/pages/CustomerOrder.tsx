import { useStore } from '../store/useStore';
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Package, MessageSquare, Gamepad2, ArrowLeft } from 'lucide-react';

export function CustomerOrder() {
  const { servers } = useStore();
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`);
        const data = await res.json();
        if (data.error) {
          setError(data.error.message || 'Order not found');
        } else {
          setOrder(data);
        }
      } catch (err) {
        setError('Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 relative z-10">
        <div className="text-white text-xl animate-pulse">Loading order details...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex flex-col items-center justify-center px-4 relative z-10">
        <div className="glass-panel p-8 rounded-2xl text-center max-w-md w-full border border-red-500/30">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Order Not Found</h2>
          <p className="text-zinc-400 mb-6">{error}</p>
          <Link to="/" className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-xl transition-colors inline-block">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const StatusIcon = ({ status, successValue, pendingValue }: { status: string, successValue: string, pendingValue?: string }) => {
    if (status === successValue) return <CheckCircle className="w-5 h-5 text-green-500" />;
    if (pendingValue && status === pendingValue) return <Clock className="w-5 h-5 text-yellow-500" />;
    return <XCircle className="w-5 h-5 text-red-500" />;
  };

  const getStatusColor = (status: string, successValue: string, pendingValue?: string) => {
    if (status === successValue) return 'text-green-400 bg-green-500/10 border-green-500/20';
    if (pendingValue && status === pendingValue) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    return 'text-red-400 bg-red-500/10 border-red-500/20';
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 md:px-8 max-w-4xl mx-auto relative z-10">
      <Link to="/" className="inline-flex items-center text-zinc-400 hover:text-white mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
      </Link>

      <div className="glass-panel p-8 rounded-3xl border border-white/10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-white glow-text mb-2">Order Details</h1>
            <p className="text-zinc-400 font-mono text-sm">ID: {order.id}</p>
          </div>
          <div className={`px-4 py-2 rounded-full border font-bold ${getStatusColor(order.status, 'PAID', 'PENDING')}`}>
            {order.status}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Product</h3>
              <p className="text-white text-xl font-bold">{order.productName || 'Unknown Product'}</p>
              <p className="text-purple-400 text-sm mt-1">{servers.find(s => s.id === order.serverId)?.name || 'Unknown Server'}</p>
            </div>
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Amount</h3>
              <p className="text-purple-400 font-mono text-lg font-bold">{order.currency} {order.amount}</p>
            </div>
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Purchase Date</h3>
              <p className="text-zinc-300">{new Date(order.createdAt).toLocaleString()}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Minecraft Username</h3>
              <p className="text-white flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-purple-400" />
                {order.minecraftUsername || 'Not provided'}
              </p>
            </div>
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Discord Account</h3>
              <p className="text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-400" />
                {order.discordId || 'Not provided'}
              </p>
            </div>
            <div>
              <h3 className="text-zinc-500 font-semibold mb-1 text-sm uppercase">Payment ID</h3>
              <p className="text-zinc-400 font-mono text-sm break-all">{order.paymentId || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8">
          <h2 className="text-2xl font-bold text-white mb-6">Fulfillment Status</h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-black/40 rounded-2xl p-6 border border-white/5 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <StatusIcon status={order.status} successValue="PAID" pendingValue="PENDING" />
              </div>
              <h4 className="text-zinc-300 font-semibold mb-2">Payment</h4>
              <span className={`text-sm font-bold ${getStatusColor(order.status, 'PAID', 'PENDING')} px-3 py-1 rounded-full border`}>
                {order.status}
              </span>
            </div>

            <div className="bg-black/40 rounded-2xl p-6 border border-white/5 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <StatusIcon status={order.fulfillmentStatus || 'PENDING'} successValue="SUCCESS" pendingValue="PENDING" />
              </div>
              <h4 className="text-zinc-300 font-semibold mb-2">Minecraft Delivery</h4>
              <span className={`text-sm font-bold ${getStatusColor(order.fulfillmentStatus || 'PENDING', 'SUCCESS', 'PENDING')} px-3 py-1 rounded-full border`}>
                {order.fulfillmentStatus || 'PENDING'}
              </span>
            </div>

            <div className="bg-black/40 rounded-2xl p-6 border border-white/5 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <StatusIcon status={order.ticketStatus || 'NOT_CREATED'} successValue="OPEN" pendingValue="PENDING" />
              </div>
              <h4 className="text-zinc-300 font-semibold mb-2">Discord Ticket</h4>
              <span className={`text-sm font-bold ${getStatusColor(order.ticketStatus || 'NOT_CREATED', 'OPEN', 'PENDING')} px-3 py-1 rounded-full border`}>
                {order.ticketStatus || 'NOT_CREATED'}
              </span>
            </div>

            <div className="bg-black/40 rounded-2xl p-6 border border-white/5 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Package className="w-5 h-5 text-purple-400" />
              </div>
              <h4 className="text-zinc-300 font-semibold mb-2">Overall</h4>
              <span className={`text-sm font-bold ${getStatusColor(order.status === 'PAID' && order.fulfillmentStatus === 'SUCCESS' ? 'COMPLETED' : 'PENDING', 'COMPLETED', 'PENDING')} px-3 py-1 rounded-full border`}>
                {order.status === 'PAID' && order.fulfillmentStatus === 'SUCCESS' ? 'COMPLETED' : 'PENDING'}
              </span>
            </div>

          </div>
          
          {order.status === 'PAID' && order.fulfillmentStatus !== 'SUCCESS' && (
            <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
              <p className="text-yellow-200 text-sm flex items-center gap-2">
                <Clock className="w-4 h-4" /> 
                Your payment was received but some items are still pending fulfillment. They will be delivered automatically when the server is available.
              </p>
            </div>
          )}
          {order.ticketStatus === 'CREATION_FAILED' && (
            <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <p className="text-red-200 text-sm flex items-center gap-2">
                <XCircle className="w-4 h-4" /> 
                We failed to automatically create a Discord ticket for this order. An admin has been notified.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
