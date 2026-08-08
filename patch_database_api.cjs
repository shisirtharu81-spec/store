const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const newRoutes = `
// NEW DATABASE API REQUESTED BY PROMPT
app.post('/api/database/test', requireAuth, async (req, res) => {
  const { encrypt, decrypt } = await import('./server/crypto.js');
  const { connectToDatabase } = await import('./server/dbConnection.js');
  let { type, host, port, database, username, password, ssl, uri } = req.body;
  const db = getDb();
  const ds = db.databaseSettings || {};
  if (password === '********') password = decrypt(ds.password);
  if (uri === '********') uri = decrypt(ds.uri);

  try {
    const success = await connectToDatabase({ type, host, port, database, username, password, ssl, uri }, true);
    if (success) {
      res.json({ success: true, message: 'Connection successful!' });
    } else {
      res.status(400).json({ error: 'Connection failed.' });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Connection failed' });
  }
});

app.post('/api/database/connect', requireAuth, async (req, res) => {
  const { encrypt, decrypt } = await import('./server/crypto.js');
  const { connectToDatabase, currentDbType } = await import('./server/dbConnection.js');
  const db = getDb();
  let ds = db.databaseSettings || {};
  let { type, host, port, database, username, password, ssl, uri } = req.body;

  if (password === '********') password = decrypt(ds.password);
  if (uri === '********') uri = decrypt(ds.uri);

  try {
    if (type === 'local') {
      delete db.databaseSettings;
      saveDb(db);
      await connectToDatabase(null);
      return res.json({ success: true, message: 'Reverted to local JSON storage.' });
    }

    const config = { type, host, port, database, username, password, ssl, uri };
    const success = await connectToDatabase(config, false);
    if (success) {
      const encryptedPassword = password ? encrypt(password) : '';
      const encryptedUri = uri ? encrypt(uri) : '';
      db.databaseSettings = { ...config, password: encryptedPassword, uri: encryptedUri };
      saveDb(db);
      res.json({ success: true, message: 'Connected and saved successfully!' });
    } else {
      res.status(400).json({ error: 'Connection failed. Settings not saved.' });
    }
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Connection failed' });
  }
});

app.post('/api/database/disconnect', requireAuth, async (req, res) => {
  const { connectToDatabase } = await import('./server/dbConnection.js');
  const db = getDb();
  delete db.databaseSettings;
  saveDb(db);
  await connectToDatabase(null); // Disconnects
  res.json({ success: true });
});

app.get('/api/database/status', requireAuth, async (req, res) => {
  const { currentDbType } = await import('./server/dbConnection.js');
  res.json({ type: currentDbType });
});

app.get('/api/database/tables', requireAuth, async (req, res) => {
  const { currentDbType, pgPool, mysqlPool, mongoDb } = await import('./server/dbConnection.js');
  try {
    let tables: string[] = [];
    if (currentDbType === 'postgresql' && pgPool) {
      const result = await pgPool.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname != 'pg_catalog' AND schemaname != 'information_schema';");
      tables = result.rows.map((row: any) => row.tablename);
    } else if (currentDbType === 'mysql' && mysqlPool) {
      const [rows]: any = await mysqlPool.query("SHOW TABLES;");
      tables = rows.map((row: any) => Object.values(row)[0]);
    } else if (currentDbType === 'mongodb' && mongoDb) {
      const collections = await mongoDb.listCollections().toArray();
      tables = collections.map((col: any) => col.name);
    }
    res.json({ tables });
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to fetch tables' });
  }
});

app.get('/api/orders', requireAuth, async (req, res) => {
  const { getOrdersDbList } = await import('./server/dbConnection.js');
  try {
    const orders = await getOrdersDbList();
    res.json(orders || []);
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to fetch orders' });
  }
});

app.get('/api/audit-logs', requireAuth, async (req, res) => {
  const { getAuditLogsDbList } = await import('./server/dbConnection.js');
  try {
    const logs = await getAuditLogsDbList();
    res.json(logs || []);
  } catch (e: any) {
    res.status(500).json({ error: e.message || 'Failed to fetch audit logs' });
  }
});
`;

content = content.replace("// DATABASE CONNECTION API", "// DATABASE CONNECTION API\n" + newRoutes);
fs.writeFileSync('server.ts', content);
