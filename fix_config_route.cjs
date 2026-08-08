const fs = require('fs');
let serverContent = fs.readFileSync('server.ts', 'utf8');

const configRoute = `
app.get('/api/database/config', requireAuth, (req, res) => {
  const db = getDb();
  const ds = db.databaseSettings || {};
  // mask password
  res.json({ ...ds, password: ds.password ? '********' : '', uri: ds.uri ? '********' : '' });
});
`;

serverContent = serverContent.replace('// NEW DATABASE API REQUESTED BY PROMPT', '// NEW DATABASE API REQUESTED BY PROMPT\n' + configRoute);
fs.writeFileSync('server.ts', serverContent);

let clientContent = fs.readFileSync('src/pages/AdminDatabase.tsx', 'utf8');
clientContent = clientContent.replace("api.fetch('/api/admin/database', 'GET'", "api.fetch('/api/database/config', 'GET'");
fs.writeFileSync('src/pages/AdminDatabase.tsx', clientContent);
