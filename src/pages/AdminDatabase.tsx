import React, { useState, useEffect } from 'react';
import { Database, Server, Settings, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { api } from './Admin';

export function AdminDatabase({ token }: { token: string }) {
  const [config, setConfig] = useState({
    type: 'local',
    host: 'localhost',
    port: '5432',
    database: '',
    username: '',
    password: '',
    ssl: false,
    uri: ''
  });
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'testing'>('disconnected');
  const [msg, setMsg] = useState('');
  const [dbType, setDbType] = useState('local');

  const [tables, setTables] = useState<string[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ orders: 0, users: 0, tickets: 0, logs: 0 });
  const [activeTab, setActiveTab] = useState<'tables'|'orders'|'logs'>('tables');


  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const data = await api.fetch('/api/database/config', 'GET', null, token);
      if (data && Object.keys(data).length > 0 && data.type) {
        setConfig({
          type: data.type || 'local',
          host: data.host || '',
          port: data.port || '',
          database: data.database || '',
          username: data.username || '',
          password: data.password || '', // This will come as '********'
          ssl: data.ssl || false,
          uri: data.uri || '' // '********'
        });
      }
      
      const st = await api.fetch('/api/database/status', 'GET', null, token);
      if (st.type && st.type !== 'local') {
        setStatus('connected');
        setDbType(st.type);
      } else {
        setStatus('disconnected');
        setDbType('local');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTest = async () => {
    setStatus('testing');
    setMsg('');
    try {
      const res = await api.fetch('/api/database/test', 'POST', config, token);
      if (res.success) {
        setMsg('Connection successful!');
        setStatus('disconnected'); // Doesn't mean actually disconnected, but test success
      }
    } catch (e: any) {
      setMsg(e.message || 'Connection failed.');
      setStatus('disconnected');
    }
  };

  const handleSave = async () => {
    setStatus('testing');
    setMsg('');
    try {
      const res = await api.fetch('/api/database/connect', 'POST', config, token);
      if (res.success) {
        setStatus('connected');
        setDbType(res.status);
        setMsg('Database saved and connected!');
        fetchConfig(); // refresh to get masked password
      }
    } catch (e: any) {
      setStatus('disconnected');
      setMsg(e.message || 'Failed to save configuration.');
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect the database? Data will be saved locally in JSON instead.')) return;
    try {
      await api.fetch('/api/database/disconnect', 'POST', null, token);
      setStatus('disconnected');
      setDbType('local');
      setConfig({ ...config, type: 'local', host: '', port: '', database: '', username: '', password: '', uri: '', ssl: false });
      setMsg('Database disconnected.');
    } catch (e) {
      setMsg('Failed to disconnect.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
          <Database className="text-purple-500" /> Database Connection
        </h2>
        <div className="flex items-center gap-2">
          {status === 'connected' ? <CheckCircle className="text-green-500" /> : status === 'testing' ? <RefreshCw className="text-yellow-500 animate-spin" /> : <XCircle className="text-red-500" />}
          <span className="text-white font-medium">Status: {status === 'connected' ? 'Connected' : status === 'testing' ? 'Testing...' : 'Disconnected'}</span>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded mb-6 ${msg.includes('success') ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}>
          {msg}
        </div>
      )}

      <div className="glass-panel p-8 rounded-2xl max-w-3xl border border-white/10 space-y-6">
        <div>
          <label className="block text-zinc-400 text-sm mb-2">Database Type</label>
          <select 
            value={config.type} 
            onChange={(e) => setConfig({ ...config, type: e.target.value })}
            className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500"
          >
            <option value="local">Local JSON (Default)</option>
            <option value="postgresql">PostgreSQL</option>
            <option value="mysql">MySQL</option>
            <option value="mongodb">MongoDB</option>
          </select>
        </div>

        {config.type !== 'local' && (
          <>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Host</label>
                <input 
                  type="text" 
                  value={config.host} 
                  onChange={(e) => setConfig({ ...config, host: e.target.value })}
                  placeholder="localhost or remote IP"
                  className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
                />
              </div>
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Port</label>
                <input 
                  type="text" 
                  value={config.port} 
                  onChange={(e) => setConfig({ ...config, port: e.target.value })}
                  placeholder={config.type === 'postgresql' ? '5432' : config.type === 'mysql' ? '3306' : '27017'}
                  className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Database Name</label>
                <input 
                  type="text" 
                  value={config.database} 
                  onChange={(e) => setConfig({ ...config, database: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
                />
              </div>
              <div>
                <label className="block text-zinc-400 text-sm mb-2">SSL</label>
                <div className="flex items-center gap-3 pt-3">
                  <input 
                    type="checkbox" 
                    checked={config.ssl} 
                    onChange={(e) => setConfig({ ...config, ssl: e.target.checked })}
                    className="w-5 h-5 accent-purple-600 rounded cursor-pointer" 
                  />
                  <span className="text-zinc-300 font-bold">Enable SSL</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Username</label>
                <input 
                  type="text" 
                  value={config.username} 
                  onChange={(e) => setConfig({ ...config, username: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
                />
              </div>
              <div>
                <label className="block text-zinc-400 text-sm mb-2">Password</label>
                <input 
                  type="password" 
                  value={config.password} 
                  onChange={(e) => setConfig({ ...config, password: e.target.value })}
                  placeholder="Enter database password"
                  className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <label className="block text-zinc-400 text-sm mb-2">Connection String / URI (Optional - overrides fields above)</label>
              <input 
                type="password" 
                value={config.uri} 
                onChange={(e) => setConfig({ ...config, uri: e.target.value })}
                placeholder="postgresql://user:pass@host:port/db"
                className="w-full bg-black/40 border border-white/10 rounded px-4 py-3 text-white focus:outline-none focus:border-purple-500" 
              />
            </div>
            
            <div className="flex gap-4 pt-6">
              <button 
                onClick={handleTest}
                disabled={status === 'testing'}
                className="flex-1 px-8 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                Test Connection
              </button>
              <button 
                onClick={handleSave}
                disabled={status === 'testing'}
                className="flex-1 px-8 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                Save & Connect
              </button>
            </div>
          </>
        )}
        
        {config.type !== 'local' && status === 'connected' && (
          <div className="pt-4">
            <button 
              onClick={handleDisconnect}
              className="w-full px-8 py-3 bg-red-600/20 text-red-500 hover:bg-red-600/40 border border-red-500/50 rounded-xl font-bold transition-colors"
            >
              Disconnect Database
            </button>
          </div>
        )}
      </div>
      
      <div className="mt-8 glass-panel p-6 rounded-2xl border border-white/10 max-w-3xl">
        <h3 className="text-xl font-bold text-white mb-4">Current Connection Info</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-zinc-500">Database Type:</span> <span className="text-white uppercase font-bold">{dbType}</span></div>
          <div><span className="text-zinc-500">Connection Status:</span> <span className={status === 'connected' ? "text-green-400" : "text-zinc-400"}>{status === 'connected' ? 'Connected' : 'Local File Storage'}</span></div>
        </div>
        <p className="text-zinc-500 text-xs mt-4">
          Note: Credentials are encrypted using AES-256-CBC before being stored in the backend. Passwords are never sent back to the frontend in plain text.
        </p>
      </div>

      {status === 'connected' && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-4 gap-4">
            <div className="glass-panel p-6 rounded-xl border border-white/10 text-center">
              <div className="text-3xl font-bold text-white mb-2">{stats.orders}</div>
              <div className="text-sm text-zinc-400 font-medium">Total Orders</div>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-white/10 text-center">
              <div className="text-3xl font-bold text-white mb-2">{stats.users}</div>
              <div className="text-sm text-zinc-400 font-medium">Total Users</div>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-white/10 text-center">
              <div className="text-3xl font-bold text-white mb-2">{stats.tickets}</div>
              <div className="text-sm text-zinc-400 font-medium">Total Tickets</div>
            </div>
            <div className="glass-panel p-6 rounded-xl border border-white/10 text-center">
              <div className="text-3xl font-bold text-white mb-2">{stats.logs}</div>
              <div className="text-sm text-zinc-400 font-medium">Total Audit Logs</div>
            </div>
          </div>

          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
            <div className="flex border-b border-white/10 bg-black/20">
              <button 
                onClick={() => setActiveTab('tables')}
                className={`flex-1 py-4 font-bold transition-colors ${activeTab === 'tables' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}`}
              >
                Tables / Collections
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`flex-1 py-4 font-bold transition-colors ${activeTab === 'orders' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}`}
              >
                Saved Orders
              </button>
              <button 
                onClick={() => setActiveTab('logs')}
                className={`flex-1 py-4 font-bold transition-colors ${activeTab === 'logs' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}`}
              >
                Audit Logs
              </button>
            </div>

            <div className="p-6 min-h-[300px] max-h-[500px] overflow-y-auto custom-scrollbar">
              {activeTab === 'tables' && (
                <div>
                  {tables.length === 0 ? (
                    <div className="text-center text-zinc-500 py-8">No tables or collections found.</div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {tables.map(t => (
                        <div key={t} className="bg-black/40 border border-white/5 p-4 rounded-xl text-white font-mono text-sm flex items-center gap-3">
                          <Database className="w-4 h-4 text-purple-400" /> {t}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  {orders.length === 0 ? (
                    <div className="text-center text-zinc-500 py-8">No orders found in the database.</div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="text-zinc-500 text-sm border-b border-white/10">
                          <th className="pb-3 font-medium">ID</th>
                          <th className="pb-3 font-medium">Customer</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium">Amount</th>
                          <th className="pb-3 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map(o => (
                          <tr key={o.id || o._id} className="border-b border-white/5 text-sm">
                            <td className="py-3 text-white font-mono">{String(o.id || o._id).slice(0, 8)}...</td>
                            <td className="py-3 text-zinc-300">{o.discordUsername || o.minecraftUsername || 'Unknown'}</td>
                            <td className="py-3">
                              <span className="px-2 py-1 bg-white/5 rounded text-xs font-bold text-white">
                                {o.status || 'UNKNOWN'}
                              </span>
                            </td>
                            <td className="py-3 text-green-400">$\{Number(o.amount || 0).toFixed(2)}</td>
                            <td className="py-3 text-zinc-400">{new Date(o.createdAt || o.created_at).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {activeTab === 'logs' && (
                <div>
                  {auditLogs.length === 0 ? (
                    <div className="text-center text-zinc-500 py-8">No audit logs found.</div>
                  ) : (
                    <div className="space-y-3">
                      {auditLogs.map((l, i) => (
                        <div key={i} className="bg-black/40 border border-white/5 p-4 rounded-xl text-sm flex items-start gap-4">
                          <div className="text-zinc-500 min-w-[140px]">{new Date(l.timestamp).toLocaleString()}</div>
                          <div className="flex-1">
                            <span className="text-white font-bold">{l.actor}</span>
                            <span className="text-zinc-400 mx-2">{l.action}</span>
                            <span className="text-purple-400">{l.target}</span>
                          </div>
                          <div className={`px-2 py-1 rounded text-xs font-bold ${l.result === 'Success' || l.result === 'SUCCESS' ? 'bg-green-500/10 text-green-400' : 'bg-zinc-800 text-zinc-400'}`}>
                            {l.result}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
