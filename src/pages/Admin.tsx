import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { LayoutDashboard, ShoppingBag, FolderTree, Settings as SettingsIcon, LogOut, Plus, Edit, Trash2, Image as ImageIcon, Users, FileText, HelpCircle, ThumbsUp, QrCode, ShoppingCart, MessageSquare, Server, Puzzle, History, CreditCard, Tag, Megaphone } from 'lucide-react';
import { cn } from '../lib/utils';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AdminHomepage } from './AdminHomepage';
import { AdminPayment } from './AdminPayment';
import { AdminGenericCrud } from './AdminGenericCrud';
import { AdminVoteSites } from './AdminVoteSites';
import { AdminStaff } from './AdminStaff';
import { AdminIntegrations } from './AdminIntegrations';
import { AdminAuditLogs } from './AdminAuditLogs';
import { AdminOrders, AdminOrderDetail } from './AdminOrders';
import { AdminMinecraft } from './AdminMinecraft';
import { AdminDiscord } from './AdminDiscord';
import { AdminTickets } from './AdminTickets';
import { AdminPaymentMethods } from './AdminPaymentMethods';
import { AdminCategories } from './AdminCategories';
import { AdminRules } from './AdminRules';
import { AdminCoupons } from './AdminCoupons';
import { AdminAnnouncements } from './AdminAnnouncements';
import { AdminDatabase } from './AdminDatabase';

export const api = {
  fetch: async (url: string, method = 'GET', body: any = null, token?: string) => {
    const headers: any = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const opts: any = { method, headers };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(url, opts);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }
};

const SIDEBAR_NAV = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Products', path: '/admin/products', icon: ShoppingBag },
  { name: 'Categories', path: '/admin/categories', icon: FolderTree },
  { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { name: 'Branding', path: '/admin/branding', icon: ImageIcon },
  { name: 'Homepage', path: '/admin/homepage', icon: ImageIcon },
  { name: 'Announcements', path: '/admin/announcements', icon: Megaphone },
  { name: 'Staff', path: '/admin/staff', icon: Users },
  { name: 'Vote Sites', path: '/admin/vote', icon: ThumbsUp },
  { name: 'Rules', path: '/admin/rules', icon: FileText },
  { name: 'Support/FAQ', path: '/admin/support', icon: HelpCircle },
  { name: 'Payment/QR', path: '/admin/payment', icon: CreditCard },
  { name: 'Coupons', path: '/admin/coupons', icon: Tag },
  { name: 'Discord', path: '/admin/discord', icon: MessageSquare },
  { name: 'Tickets', path: '/admin/tickets', icon: FileText },
  { name: 'Servers', path: '/admin/minecraft', icon: Server },
  { name: 'Integrations', path: '/admin/integrations', icon: Puzzle },
  { name: 'Audit Logs', path: '/admin/audit', icon: History },
  { name: 'Database', path: '/admin/database', icon: Server },
  { name: 'Settings', path: '/admin/settings', icon: SettingsIcon },
];

export function Admin() {
  const [token, setToken] = useState(localStorage.getItem('adminToken') || '');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.fetch('/api/auth/login', 'POST', { username, password });
      if (res.token) {
        setToken(res.token);
        localStorage.setItem('adminToken', res.token);
        navigate('/admin/dashboard');
      }
    } catch (err) {
      alert('Login failed');
    }
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  if (!token) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center px-4 relative z-10">
        <form onSubmit={handleLogin} className="glass-panel p-8 rounded-2xl w-full max-w-md border border-purple-500/30">
          <h2 className="text-3xl font-black text-white mb-8 text-center glow-text">ADMIN LOGIN</h2>
          <div className="space-y-4 mb-8">
            <input 
              type="text" 
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
              required
            />
            <input 
              type="password" 
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
              required
            />
          </div>
          <button type="submit" className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 md:px-8 max-w-7xl mx-auto flex gap-8 relative z-10">
      {/* Sidebar */}
      <div className="w-64 shrink-0 glass-panel rounded-3xl p-6 border border-white/10 flex flex-col h-[calc(100vh-160px)] sticky top-28">
        <h2 className="text-xl font-bold text-white mb-8 px-4">Admin Panel</h2>
        <div className="space-y-2 flex-1 overflow-y-auto pr-2">
          {SIDEBAR_NAV.map(item => {
            const Icon = item.icon;
            const active = location.pathname === item.path || (item.path === '/admin' && location.pathname === '/admin/dashboard');
            return (
              <Link 
                key={item.name} 
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm",
                  active ? "bg-purple-600 text-white shadow-lg" : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </div>
        <button 
          onClick={handleLogout}
          className="mt-4 flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors font-medium text-sm"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 md:p-10 glass-panel rounded-3xl border border-white/10 overflow-x-auto min-h-[calc(100vh-160px)]">
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<div className="text-white">Select a menu item</div>} />
            <Route path="dashboard" element={<AdminDashboard token={token} />} />
            <Route path="products" element={<AdminProducts token={token} />} />
            <Route path="categories" element={<AdminCategories token={token} />} />
            <Route path="branding" element={<AdminBranding token={token} />} />
            <Route path="homepage" element={<AdminHomepage token={token} />} />
            <Route path="announcements" element={<AdminAnnouncements token={token} />} />
            <Route path="settings" element={<AdminSettings token={token} />} />
            <Route path="integrations" element={<AdminIntegrations token={token} />} />
            <Route path="audit" element={<AdminAuditLogs token={token} />} />
            <Route path="payment" element={<AdminPayment token={token} />} />
            <Route path="coupons" element={<AdminCoupons token={token} />} />
            <Route path="staff" element={<AdminStaff token={token} />} />
            <Route path="vote" element={<AdminVoteSites token={token} />} />
            <Route path="orders" element={<AdminOrders token={token} />} />
            <Route path="orders/:id" element={<AdminOrderDetail token={token} />} />
            <Route path="discord" element={<AdminDiscord token={token} />} />
            <Route path="tickets" element={<AdminTickets token={token} />} />
            <Route path="minecraft" element={<AdminMinecraft token={token} />} />
            <Route path="rules" element={<AdminRules token={token} />} />
            <Route path="database" element={<AdminDatabase token={token} />} />
            <Route path="support" element={<AdminGenericCrud token={token} title="Support FAQs" endpoint="/api/faqs" fields={[{name:'question',label:'Question',type:'text'}, {name:'answer',label:'Answer',type:'textarea'}]} />} />
          </Routes>
        </ErrorBoundary>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------
// Sub-components
// -----------------------------------------------------------------

function AdminDashboard({ token }: { token: string }) {
  const { products, categories, servers } = useStore();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.fetch('/api/admin/stats', 'GET', null, token).then(setStats).catch(console.error);
  }, [token]);

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel p-6 rounded-2xl border border-white/10 flex items-center gap-6">
          <div className="w-14 h-14 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400">
            <span className="text-2xl font-black">₹</span>
          </div>
          <div>
            <div className="text-3xl font-black text-white">{stats?.totalRevenue ? `₹${stats.totalRevenue.toLocaleString()}` : '0'}</div>
            <div className="text-sm text-zinc-400 font-bold uppercase tracking-wider">Revenue</div>
          </div>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl border border-white/10 flex items-center gap-6">
          <div className="w-14 h-14 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-black text-white">{stats?.totalOrders || '0'}</div>
            <div className="text-sm text-zinc-400 font-bold uppercase tracking-wider">Orders</div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 flex items-center gap-6">
          <div className="w-14 h-14 rounded-xl bg-yellow-500/20 flex items-center justify-center text-yellow-400">
            <RefreshCw className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-black text-white">{stats?.pendingOrders || '0'}</div>
            <div className="text-sm text-zinc-400 font-bold uppercase tracking-wider">Pending Verify</div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 flex items-center gap-6">
          <div className="w-14 h-14 rounded-xl bg-red-500/20 flex items-center justify-center text-red-400">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <div className="text-3xl font-black text-white">{stats?.failedDeliveries || '0'}</div>
            <div className="text-sm text-zinc-400 font-bold uppercase tracking-wider">Failed Delivery</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-xl font-bold text-white mb-6">Recent Orders</h3>
          <div className="space-y-4">
            {stats?.recentOrders?.map((o: any) => (
              <div key={o.id} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
                <div>
                  <div className="text-white font-bold">{o.minecraftUsername || o.customerName}</div>
                  <div className="text-sm text-zinc-400">{o.productName}</div>
                </div>
                <div className="text-right">
                  <div className="text-white font-mono font-bold">{o.currency} {o.amount}</div>
                  <div className={cn(
                    "text-xs font-bold uppercase",
                    o.status === 'DELIVERED' ? 'text-green-400' :
                    o.status.includes('FAILED') || o.status.includes('REJECTED') ? 'text-red-400' : 'text-blue-400'
                  )}>{o.status.replace('_', ' ')}</div>
                </div>
              </div>
            ))}
            {!stats?.recentOrders?.length && <div className="text-zinc-500 text-center py-4">No recent orders</div>}
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-xl font-bold text-white mb-6">System Overview</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-zinc-300">Active Products</span>
              <span className="text-white font-bold">{products.filter(p => p.active).length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-zinc-300">Product Categories</span>
              <span className="text-white font-bold">{categories.length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-zinc-300">Configured Servers</span>
              <span className="text-white font-bold">{servers.length}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/5">
              <span className="text-zinc-300">Active Servers</span>
              <span className="text-white font-bold">{servers.filter(s => s.enabled).length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminProducts({ token }: { token: string }) {
  const { products, setProducts, categories, servers } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!formData.serverId) {
        alert('Server is required');
        return;
      }
      let saved;
      const dataToSave = { ...formData };
      if (typeof dataToSave.minecraftCommands === 'string') {
        dataToSave.minecraftCommands = dataToSave.minecraftCommands.split('\n').filter((c: string) => c.trim() !== '');
      }
      
      if (editingId) {
        saved = await api.fetch(`/api/products/${editingId}`, 'PUT', dataToSave, token);
        setProducts(products.map(p => p.id === editingId ? saved : p));
      } else {
        saved = await api.fetch(`/api/products`, 'POST', dataToSave, token);
        setProducts([...products, saved]);
      }
      setEditingId(null);
      setFormData({});
    } catch (e: any) { alert(e.message || 'Failed'); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setFormData({ ...formData, image: data.url });
      } else {
        alert('Upload failed: ' + (data.error || 'Unknown error'));
      }
    } catch (e: any) { alert('Upload failed: ' + (e.message || e)); } finally { e.target.value = ''; }
  };

  const handleDelete = async (id: string) => {
    if(!confirm('Delete?')) return;
    await api.fetch(`/api/products/${id}`, 'DELETE', null, token);
    setProducts(products.filter(p => p.id !== id));
  };

  const unassignedCount = products.filter(p => !p.serverId).length;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Products</h2>
        <button onClick={() => { setEditingId(''); setFormData({ active: true, price: 0 }); }} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl flex items-center gap-2"><Plus className="w-4 h-4"/> Add Product</button>
      </div>

      {unassignedCount > 0 && (
        <div className="bg-red-500/20 border border-red-500/40 text-red-400 px-6 py-4 rounded-xl mb-8 flex items-center justify-between">
          <div>
            <strong>Warning:</strong> {unassignedCount} product(s) need a Minecraft server assignment.
          </div>
          <button onClick={() => {}} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm">Review Products</button>
        </div>
      )}

      {editingId !== null && (
        <form onSubmit={handleSave} className="glass-panel p-6 rounded-2xl mb-8 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-zinc-400 text-sm mb-1 block">Name</label><input type="text" placeholder="Name" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required /></div>
            <div><label className="text-zinc-400 text-sm mb-1 block">Category</label><select value={formData.categoryId || ''} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required>
              <option value="">Select Category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-zinc-400 text-sm mb-1 block">Price</label><input type="number" step="0.01" placeholder="Price" value={formData.price || 0} onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required /></div>
            <div><label className="text-zinc-400 text-sm mb-1 block">Server *</label><select value={formData.serverId || ''} onChange={e => setFormData({...formData, serverId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" required>
              <option value="">Select Server *</option>
              {servers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select></div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 text-sm mb-1 block">Product Type</label>
              <select value={formData.type || ''} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white">
                <option value="">Select Type</option>
                <option value="Rank">Rank</option>
                <option value="Coins">Coins</option>
                <option value="Keys">Keys</option>
                <option value="Items">Items</option>
                <option value="Commands">Commands</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-1 block">Image</label>
              <div className="flex items-center gap-4">
                {formData.image && <img src={formData.image} alt="Preview" className="h-10 w-10 object-cover rounded border border-white/10" />}
                <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded flex items-center text-white transition-colors text-sm">
                  <ImageIcon className="w-4 h-4 mr-2" /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                </label>
              </div>
            </div>
          </div>
          
          <div><label className="text-zinc-400 text-sm mb-1 block">Description</label><textarea placeholder="Description" value={formData.description || ''} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white h-24" /></div>
          
          <div>
            <label className="block text-zinc-400 text-sm mb-1">Minecraft Commands (One per line)</label>
            <textarea 
              placeholder="say {username} bought product!" 
              value={Array.isArray(formData.minecraftCommands) ? formData.minecraftCommands.join('\n') : (formData.minecraftCommands || '')} 
              onChange={e => setFormData({...formData, minecraftCommands: e.target.value})} 
              className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white font-mono text-sm h-32" 
            />
            <p className="text-xs text-zinc-500 mt-1">Placeholders: {'{username}, {uuid}, {orderId}, {productId}'}</p>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditingId(null)} className="px-4 py-2 text-zinc-400">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-xl">Save</button>
          </div>
        </form>
      )}

      <table className="w-full text-left text-zinc-300">
        <thead className="bg-black/40 uppercase text-sm border-b border-white/10"><tr><th className="p-4">Name</th><th className="p-4">Server</th><th className="p-4">Price</th><th className="p-4">Actions</th></tr></thead>
        <tbody>
          {products.map(p => {
            const server = servers.find(s => s.id === p.serverId);
            return (
            <tr key={p.id} className="border-b border-white/5 hover:bg-white/5">
              <td className="p-4">
                <div className="font-bold text-white">{p.name}</div>
                {!p.serverId && <div className="text-xs text-red-400">Needs Server</div>}
              </td>
              <td className="p-4">
                {server ? (
                  <span className={`px-2 py-1 rounded-md text-xs font-medium bg-black/40 ${server.slug === 'survival' ? 'text-green-400 border border-green-500/20' : 'text-red-400 border border-red-500/20'}`}>
                    {server.name}
                  </span>
                ) : (
                  <span className="text-red-500">Unassigned</span>
                )}
              </td>
              <td className="p-4">${p.price}</td>
              <td className="p-4 space-x-2">
                <button onClick={() => { setEditingId(p.id); setFormData(p); }} className="text-blue-400"><Edit className="w-4 h-4"/></button>
                <button onClick={() => handleDelete(p.id)} className="text-red-400"><Trash2 className="w-4 h-4"/></button>
              </td>
            </tr>
          )})}
        </tbody>
      </table>
    </div>
  );
}
function AdminBranding({ token }: { token: string }) {
  const { siteSettings, setSiteSettings, settings, setSettings } = useStore();
  const [localSite, setLocalSite] = useState(siteSettings);
  const [localSettings2, setLocalSettings2] = useState(settings);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);

  const save = async () => {
    try {
      const updated = await api.fetch('/api/settings', 'PUT', { ...localSite, logoUrl: localSettings2.logoUrl }, token);
      setSiteSettings({ ...siteSettings, ...updated });
      setSettings({ ...settings, logoUrl: updated.logoUrl });
      alert('Branding saved!');
    } catch (e) { alert('Failed to save'); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'favicon') => {
    const file = e.target.files?.[0];
    if (!file) return;
    type === 'logo' ? setUploadingLogo(true) : setUploadingFavicon(true);
    const fd = new FormData();
    fd.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        if (type === 'logo') setLocalSettings2({ ...localSettings2, logoUrl: data.url });
        else setLocalSite({ ...localSite, faviconUrl: data.url });
      } else {
        alert('Upload failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err: any) { alert('Upload failed: ' + (err.message || err)); } 
    finally { 
      type === 'logo' ? setUploadingLogo(false) : setUploadingFavicon(false); 
      e.target.value = '';
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Branding</h2>
      <div className="glass-panel p-8 rounded-2xl max-w-2xl border border-white/10 space-y-6">
        <div><label className="text-zinc-400 text-sm mb-1 block">Website Name</label><input type="text" placeholder="Website Name" value={localSite.websiteName || ''} onChange={e => setLocalSite({...localSite, websiteName: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" /></div>
        <div><label className="text-zinc-400 text-sm mb-1 block">Browser Title</label><input type="text" placeholder="Browser Title" value={localSite.browserTitle || ''} onChange={e => setLocalSite({...localSite, browserTitle: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" /></div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-zinc-400 text-sm mb-1 block">Logo Image</label>
            <div className="flex items-center gap-4">
              {localSettings2.logoUrl && <img src={localSettings2.logoUrl} alt="Logo" className="h-10 w-auto object-contain rounded bg-white/5 border border-white/10 p-1" />}
              <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded flex items-center text-white transition-colors text-sm">
                <ImageIcon className="w-4 h-4 mr-2" /> {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'logo')} disabled={uploadingLogo} />
              </label>
            </div>
          </div>
          <div>
            <label className="text-zinc-400 text-sm mb-1 block">Favicon Image</label>
            <div className="flex items-center gap-4">
              {localSite.faviconUrl && <img src={localSite.faviconUrl} alt="Favicon" className="h-10 w-10 object-contain rounded bg-white/5 border border-white/10 p-1" />}
              <label className="cursor-pointer bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded flex items-center text-white transition-colors text-sm">
                <ImageIcon className="w-4 h-4 mr-2" /> {uploadingFavicon ? 'Uploading...' : 'Upload Favicon'}
                <input type="file" accept="image/*" className="hidden" onChange={e => handleUpload(e, 'favicon')} disabled={uploadingFavicon} />
              </label>
            </div>
          </div>
        </div>

        <button onClick={save} className="px-8 py-3 bg-purple-600 text-white rounded-xl">Save</button>
      </div>
    </div>
  );
}

function AdminSettings({ token }: { token: string }) {
  const { settings, setSettings, siteSettings, setSiteSettings } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [localSite, setLocalSite] = useState(siteSettings);
  
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordStatus, setPasswordStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const save = async () => {
    try {
      const updated = await api.fetch('/api/settings', 'PUT', { ...localSettings, ...localSite }, token);
      setSettings({ ...settings, ...updated });
      setSiteSettings({ ...siteSettings, ...updated });
      alert('Settings saved!');
    } catch (e) { alert('Failed to save'); }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match' });
      return;
    }
    if (passwordForm.newPassword.length < 5) {
      setPasswordStatus({ type: 'error', message: 'Password must be at least 5 characters' });
      return;
    }

    try {
      await api.fetch('/api/admin/change-password', 'POST', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, token);
      
      setPasswordStatus({ type: 'success', message: 'Password changed successfully' });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e: any) {
      setPasswordStatus({ type: 'error', message: e.message || 'Failed to change password' });
    }
  };

  return (
    <div className="space-y-12">
      <div>
        <h2 className="text-3xl font-bold text-white mb-8">General Settings</h2>
        <div className="glass-panel p-8 rounded-2xl max-w-2xl border border-white/10 space-y-6">
          <label className="block text-zinc-400">Server IP</label>
          <input type="text" placeholder="Server IP" value={localSettings.serverIp || ''} onChange={e => setLocalSettings({...localSettings, serverIp: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" />
          
          <label className="block text-zinc-400">Discord URL</label>
          <input type="text" placeholder="Discord URL" value={localSite.discordUrl || ''} onChange={e => setLocalSite({...localSite, discordUrl: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" />
          
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={localSite.maintenanceMode || false} onChange={e => setLocalSite({...localSite, maintenanceMode: e.target.checked})} className="w-5 h-5 accent-purple-600 rounded cursor-pointer" />
            <span className="text-zinc-300 font-bold">Enable Maintenance Mode</span>
          </label>
          {localSite.maintenanceMode && (
            <div className="space-y-4">
              <div>
                <label className="block text-zinc-400 mb-2">Maintenance Message</label>
                <textarea placeholder="We are currently performing maintenance..." value={localSite.maintenanceMessage || ''} onChange={e => setLocalSite({...localSite, maintenanceMessage: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white min-h-[100px]" />
              </div>
              <div>
                <label className="block text-zinc-400 mb-2">Estimated End Time (Optional)</label>
                <input type="datetime-local" value={localSite.maintenanceEndTime || ''} onChange={e => setLocalSite({...localSite, maintenanceEndTime: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded px-4 py-2 text-white" />
              </div>
            </div>
          )}

          <button onClick={save} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-500 transition-colors">Save</button>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-white mb-8">Security</h2>
        <form onSubmit={handlePasswordChange} className="glass-panel p-8 rounded-2xl max-w-2xl border border-white/10 space-y-6">
          <h3 className="text-xl font-bold text-white mb-4">Change Admin Password</h3>
          
          {passwordStatus && (
            <div className={`p-4 rounded-xl border ${passwordStatus.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
              {passwordStatus.message}
            </div>
          )}

          <div>
            <label className="block text-zinc-400 mb-2">Current Password</label>
            <input type="password" value={passwordForm.currentPassword} onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" required />
          </div>
          <div>
            <label className="block text-zinc-400 mb-2">New Password</label>
            <input type="password" value={passwordForm.newPassword} onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" required />
          </div>
          <div>
            <label className="block text-zinc-400 mb-2">Confirm New Password</label>
            <input type="password" value={passwordForm.confirmPassword} onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" required />
          </div>
          <button type="submit" className="px-8 py-3 bg-red-600/80 hover:bg-red-600 text-white rounded-xl font-bold transition-colors">Change Password</button>
        </form>
      </div>
    </div>
  );
}
import { RefreshCw, Activity, AlertCircle } from 'lucide-react';
