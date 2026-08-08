const fs = require('fs');

let content = fs.readFileSync('server/dbConnection.ts', 'utf8');
const oldDbConnection = `export const getOrdersDbList = async () => {`;
const newDbConnection = `export const getAuditLogsDbList = async () => {
  let dbLogs = [];
  if (currentDbType === 'postgresql') {
    const res = await pgPool!.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100');
    dbLogs = res.rows;
  } else if (currentDbType === 'mysql') {
    const [rows]: any = await mysqlPool!.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100');
    dbLogs = rows;
  } else if (currentDbType === 'mongodb') {
    dbLogs = await mongoDb.collection('audit_logs').find().sort({ created_at: -1 }).limit(100).toArray();
  }
  
  // Transform DB logs to match AdminAuditLogs frontend
  const mappedLogs = dbLogs.map(l => ({
    id: l.id || l._id,
    timestamp: l.created_at || l.createdAt,
    actor: l.staff_discord_username || 'System',
    action: l.action,
    target: l.order_id ? \`Order \${l.order_id}\` : 'Unknown',
    result: l.new_status || 'SUCCESS',
    details: l.details
  }));

  // Append local JSON logs as fallback
  const localLogs = getDb().auditLogs || [];
  return [...mappedLogs, ...localLogs].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getOrdersDbList = async () => {`;
content = content.replace(oldDbConnection, newDbConnection);
fs.writeFileSync('server/dbConnection.ts', content);

let serverContent = fs.readFileSync('server.ts', 'utf8');
const oldAuditRoute = `app.get('/api/auditLogs', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.auditLogs || []);
});`;
const newAuditRoute = `app.get('/api/auditLogs', requireAuth, async (req, res) => {
  const { getAuditLogsDbList } = await import('./server/dbConnection.js');
  const logs = await getAuditLogsDbList();
  res.json(logs);
});`;
serverContent = serverContent.replace(oldAuditRoute, newAuditRoute);
fs.writeFileSync('server.ts', serverContent);
