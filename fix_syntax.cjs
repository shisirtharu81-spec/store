const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');
const lines = content.split('\n');

const startIndex = lines.findIndex(l => l.startsWith("app.get('/api/audit-logs'"));
const endIndex = lines.findIndex(l => l.startsWith("// API ROUTES"));

if (startIndex !== -1 && endIndex !== -1) {
  lines.splice(startIndex, endIndex - startIndex);
}

const newAuditLogs = `
app.get('/api/audit-logs', requireAuth, async (req, res) => {
  const { getAuditLogsDbList } = await import('./server/dbConnection.js');
  try {
    const logs = await getAuditLogsDbList();
    res.json(logs || []);
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to fetch audit logs' });
  }
});
// ----------------------------------------------------
`;

lines.splice(startIndex, 0, newAuditLogs);

fs.writeFileSync('server.ts', lines.join('\n'));
