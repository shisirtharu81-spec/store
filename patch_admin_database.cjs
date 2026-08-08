const fs = require('fs');

let content = fs.readFileSync('src/pages/AdminDatabase.tsx', 'utf8');

const additionalState = `
  const [tables, setTables] = useState<string[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ orders: 0, users: 0, tickets: 0, logs: 0 });
  const [activeTab, setActiveTab] = useState<'tables'|'orders'|'logs'>('tables');
`;

content = content.replace("const [dbType, setDbType] = useState('local');", "const [dbType, setDbType] = useState('local');\n" + additionalState);

const loadDataFunc = `
  const loadDatabaseInfo = async () => {
    try {
      const [tRes, oRes, lRes] = await Promise.all([
        api.fetch('/api/database/tables', 'GET', null, token).catch(() => ({ tables: [] })),
        api.fetch('/api/orders', 'GET', null, token).catch(() => []),
        api.fetch('/api/audit-logs', 'GET', null, token).catch(() => [])
      ]);
      setTables(tRes.tables || []);
      setOrders(oRes || []);
      setAuditLogs(lRes || []);
      
      const uniqueUsers = new Set((oRes || []).map((o:any) => o.discordId || o.minecraftUsername).filter(Boolean));
      setStats({
        orders: (oRes || []).length,
        users: uniqueUsers.size,
        tickets: (oRes || []).filter((o:any) => o.ticketStatus).length,
        logs: (lRes || []).length
      });
    } catch (e) {
      console.error(e);
    }
  };
`;

content = content.replace("const fetchConfig = async () => {", loadDataFunc + "\n  const fetchConfig = async () => {");

content = content.replace(
  "setStatus('connected');\n        setDbType(st.type);", 
  "setStatus('connected');\n        setDbType(st.type);\n        await loadDatabaseInfo();"
);

content = content.replace(
  "const data = await api.fetch('/api/admin/database/test', 'POST', config, token);",
  "const data = await api.fetch('/api/database/test', 'POST', config, token);"
);

content = content.replace(
  "const data = await api.fetch('/api/admin/database', 'PUT', config, token);",
  "const data = await api.fetch('/api/database/connect', 'POST', config, token);\n      await loadDatabaseInfo();"
);

content = content.replace(
  "await api.fetch('/api/admin/database/disconnect', 'POST', null, token);",
  "await api.fetch('/api/database/disconnect', 'POST', null, token);"
);

const newUI = `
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
                className={\`flex-1 py-4 font-bold transition-colors \${activeTab === 'tables' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}\`}
              >
                Tables / Collections
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={\`flex-1 py-4 font-bold transition-colors \${activeTab === 'orders' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}\`}
              >
                Saved Orders
              </button>
              <button 
                onClick={() => setActiveTab('logs')}
                className={\`flex-1 py-4 font-bold transition-colors \${activeTab === 'logs' ? 'text-purple-400 border-b-2 border-purple-500 bg-white/5' : 'text-zinc-400 hover:text-white'}\`}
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
                            <td className="py-3 text-green-400">${Number(o.amount || 0).toFixed(2)}</td>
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
                          <div className={\`px-2 py-1 rounded text-xs font-bold \${l.result === 'Success' || l.result === 'SUCCESS' ? 'bg-green-500/10 text-green-400' : 'bg-zinc-800 text-zinc-400'}\`}>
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
`;

content = content.replace(
  /<p className="text-zinc-500 text-xs mt-4">[\s\S]*?<\/p>\n        <\/div>\n      <\/div>/,
  '<p className="text-zinc-500 text-xs mt-4">Note: Credentials are encrypted using AES-256-CBC before being stored in the backend. Passwords are never sent back to the frontend in plain text.</p>\n        </div>\n      </div>\n' + newUI
);


// Replace NO DATABASE CONNECTED text if nothing connected
const dbConnectionHeading = `
      {status === 'disconnected' && (
        <div className="mb-6 bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl font-bold flex items-center gap-3">
          <XCircle className="w-6 h-6" /> NO DATABASE CONNECTED
        </div>
      )}
      <div className="glass-panel p-8 rounded-2xl max-w-3xl border border-white/10 space-y-6">`;
content = content.replace('<div className="glass-panel p-8 rounded-2xl max-w-3xl border border-white/10 space-y-6">', dbConnectionHeading);


fs.writeFileSync('src/pages/AdminDatabase.tsx', content);
