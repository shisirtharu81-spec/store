const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const apiRoutes = `
// DATABASE CONNECTION API
app.get('/api/admin/database', requireAuth, (req, res) => {
  const db = getDb();
  const ds = db.databaseSettings || {};
  // mask password
  res.json({ ...ds, password: ds.password ? '********' : '', uri: ds.uri ? '********' : '' });
});

app.post('/api/admin/database/test', requireAuth, async (req, res) => {
  const { encrypt, decrypt } = await import('./server/crypto.js');
  const { connectToDatabase } = await import('./server/dbConnection.js');
  
  let { type, host, port, database, username, password, ssl, uri } = req.body;
  
  // If masked, use the one from DB
  const db = getDb();
  const ds = db.databaseSettings || {};
  if (password === '********') password = decrypt(ds.password);
  if (uri === '********') uri = decrypt(ds.uri);

  const testConfig = { type, host, port, database, username, password: encrypt(password), ssl, uri: uri ? encrypt(uri) : undefined };
  const success = await connectToDatabase(testConfig);
  
  if (success) {
    res.json({ success: true });
  } else {
    res.status(400).json({ error: 'Connection failed. Check credentials.' });
  }
});

app.put('/api/admin/database', requireAuth, async (req, res) => {
  const { encrypt, decrypt } = await import('./server/crypto.js');
  const { connectToDatabase, currentDbType } = await import('./server/dbConnection.js');
  const db = getDb();
  let ds = db.databaseSettings || {};
  
  let { type, host, port, database, username, password, ssl, uri } = req.body;
  
  if (password === '********') password = decrypt(ds.password);
  if (uri === '********') uri = decrypt(ds.uri);

  const newConfig = { type, host, port, database, username, password: encrypt(password), ssl, uri: uri ? encrypt(uri) : undefined };
  
  const success = await connectToDatabase(newConfig);
  if (success) {
    db.databaseSettings = newConfig;
    saveDb(db);
    res.json({ success: true, status: currentDbType });
  } else {
    res.status(400).json({ error: 'Failed to connect. Configuration not saved.' });
  }
});

app.post('/api/admin/database/disconnect', requireAuth, async (req, res) => {
  const { connectToDatabase } = await import('./server/dbConnection.js');
  const db = getDb();
  delete db.databaseSettings;
  saveDb(db);
  await connectToDatabase(null); // Disconnects
  res.json({ success: true });
});

app.get('/api/admin/database/status', requireAuth, async (req, res) => {
  const { currentDbType } = await import('./server/dbConnection.js');
  res.json({ type: currentDbType });
});
`;

content = content.replace('// ----------------------------------------------------', apiRoutes + '\n// ----------------------------------------------------');
fs.writeFileSync('server.ts', content);
