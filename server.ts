import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import multer from "multer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

import { getDb, saveDb } from "./server/db.js";
import { v4 as uuidv4 } from "uuid";
import { executeRconCommand } from "./server/minecraft.js";
import { createTicket } from "./server/discord.js";
import nacl from "tweetnacl";


function validateEnv() {
  console.log('--- Environment Configuration ---');
      console.log('---------------------------------');
}
validateEnv();

const app = express();
const PORT = 3000;

app.use(cors());

app.use(express.json({
  limit: '50mb',
  verify: (req: any, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));


// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Support both local disk and memory (for S3)
const storage = process.env.S3_BUCKET ? multer.memoryStorage() : multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, uuidv4() + ext);
  }
});
const upload = multer({ storage: storage });

const s3Client = (process.env.AWS_REGION && process.env.S3_BUCKET) ? new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
}) : null;


// Serve uploaded files statically
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));




// Admin Settings Token
const adminToken = process.env.ADMIN_TOKEN || 'admin-secret-token-123';

// Auth Middleware (very basic for prototype)
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1] === adminToken) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// DATABASE CONNECTION API

// NEW DATABASE API REQUESTED BY PROMPT

app.get('/api/database/config', requireAuth, (req, res) => {
  const db = getDb();
  const ds = db.databaseSettings || {};
  // mask password
  res.json({ ...ds, password: ds.password ? '********' : '', uri: ds.uri ? '********' : '' });
});

app.post('/api/database/test', requireAuth, async (req, res) => {
  const { encrypt, decrypt } = await import('./server/crypto.js');
  const { connectToDatabase } = await import('./server/dbConnection.js');
  let { type, host, port, database, username, password, ssl, uri } = req.body;
  const db = getDb();
  const ds = db.databaseSettings || {};
  if (password === '********') password = decrypt(ds.password);
  if (uri === '********') uri = decrypt(ds.uri);

  try {
    const success = await connectToDatabase({ type, host, port, database, username, password, ssl, uri });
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
    const success = await connectToDatabase(config);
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
// ----------------------------------------------------

// API ROUTES
// ----------------------------------------------------

// Auth Middleware (very basic for prototype)


app.get('/api/auditLogs', requireAuth, async (req, res) => {
  const { getAuditLogsDbList } = await import('./server/dbConnection.js');
  const logs = await getAuditLogsDbList();
  res.json(logs);
});

const logAudit = (action, target, result) => {
  const db = getDb();
  if (!db.auditLogs) db.auditLogs = [];
  db.auditLogs.unshift({
    id: uuidv4(),
    actor: 'admin',
    action,
    target,
    result,
    timestamp: new Date().toISOString()
  });
  // Keep only last 100 logs
  if (db.auditLogs.length > 100) db.auditLogs = db.auditLogs.slice(0, 100);
  saveDb(db);
};

// Login Route
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const db = getDb();
  const user = db.users.find(u => u.username === username && u.password === password);
  if (user) {
    res.json({ token: 'admin-token-123', user: { id: user.id, username: user.username, role: user.role } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

app.post('/api/admin/change-password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const db = getDb();
  // Assume admin is the first user or 'admin'
  const userIndex = db.users.findIndex(u => u.username === 'admin');
  if (userIndex === -1) return res.status(404).json({ error: 'Admin user not found' });
  
  if (db.users[userIndex].password !== currentPassword) {
    return res.status(400).json({ error: 'Incorrect current password' });
  }
  
  db.users[userIndex].password = newPassword;
  saveDb(db);
  logAudit('Change Password', 'admin', 'Success');
  res.json({ success: true });
});

// Categories API
app.get('/api/categories', (req, res) => {
  const db = getDb();
  res.json(db.categories);
});

app.post('/api/categories', requireAuth, (req, res) => {
  logAudit('Create', 'categories', 'Success');
  const db = getDb();
  const newCat = { ...req.body, id: uuidv4() };
  db.categories.push(newCat);
  saveDb(db);
  res.json(newCat);
});

app.put('/api/categories/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'categories ' + req.params.id, 'Success');
  const db = getDb();
  const index = db.categories.findIndex(c => c.id === req.params.id);
  if (index !== -1) {
    db.categories[index] = { ...db.categories[index], ...req.body };
    saveDb(db);
    res.json(db.categories[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/categories/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'categories ' + req.params.id, 'Success');
  const db = getDb();
  db.categories = db.categories.filter(c => c.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.post('/api/categories/:id/reassign', requireAuth, (req, res) => {
  logAudit('Edit', 'categories products reassign ' + req.params.id, 'Success');
  const db = getDb();
  if (db.products) {
    db.products.forEach(p => {
      if (p.categoryId === req.params.id) {
        p.categoryId = req.body.newCategoryId;
      }
    });
    saveDb(db);
  }
  res.json({ success: true });
});

// Servers API
app.get('/api/servers', (req, res) => {
  const db = getDb();
  res.json(db.servers || []);
});

app.post('/api/servers', requireAuth, (req, res) => {
  logAudit('Create', 'servers', 'Success');
  const db = getDb();
  const newServer = { ...req.body, id: uuidv4() };
  if (!db.servers) db.servers = [];
  db.servers.push(newServer);
  saveDb(db);
  res.json(newServer);
});

app.put('/api/servers/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'servers ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.servers) db.servers = [];
  const index = db.servers.findIndex(s => s.id === req.params.id);
  if (index !== -1) {
    db.servers[index] = { ...db.servers[index], ...req.body };
    saveDb(db);
    res.json(db.servers[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/servers/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'servers ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.servers) db.servers = [];
  // Validate that no products or orders use this server before deleting
  const hasProducts = db.products.some(p => p.serverId === req.params.id);
  const hasOrders = (db.payments || []).some(o => o.serverId === req.params.id);
  if (hasProducts || hasOrders) {
    return res.status(400).json({ error: 'Cannot delete server with existing products or orders.' });
  }
  db.servers = db.servers.filter(s => s.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.get('/api/servers/:id/test', requireAuth, async (req, res) => {
  const db = getDb();
  const server = (db.servers || []).find(s => s.id === req.params.id);
  if (!server) return res.status(404).json({ error: 'Not found' });
  const { testMinecraftConnection } = await import('./server/minecraft.js');
  const result = await testMinecraftConnection(server.host, server.port);
  res.json(result);
});

// Products API
app.get('/api/products', (req, res) => {
  const db = getDb();
  res.json(db.products);
});

app.post('/api/products', requireAuth, (req, res) => {
  logAudit('Create', 'products', 'Success');
  const db = getDb();
  const newProduct = { ...req.body, id: uuidv4() };
  db.products.push(newProduct);
  saveDb(db);
  res.json(newProduct);
});

app.put('/api/products/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'products ' + req.params.id, 'Success');
  const db = getDb();
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index !== -1) {
    db.products[index] = { ...db.products[index], ...req.body };
    saveDb(db);
    res.json(db.products[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/products/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'products ' + req.params.id, 'Success');
  const db = getDb();
  db.products = db.products.filter(p => p.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Upload API

app.post('/api/upload', requireAuth, upload.single('image'), async (req, res) => {
  if (req.file) {
    const validMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Invalid file format. Only JPG, PNG, WEBP, and GIF allowed.' });
    }
    if (req.file.size > 10 * 1024 * 1024) { // 10MB limit
      return res.status(400).json({ error: 'File size too large (max 10MB).' });
    }

    try {
      const ext = path.extname(req.file.originalname);
      const filename = uuidv4() + ext;

      if (process.env.S3_BUCKET && s3Client && req.file.buffer) {
        await s3Client.send(new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: `uploads/${filename}`,
          Body: req.file.buffer,
          ContentType: req.file.mimetype,
        }));
        
        const s3Url = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/uploads/${filename}`;
        return res.json({ url: s3Url });
      } else {
        // Fallback to local storage (if memory storage isn't used, file is already on disk)
        if (req.file.buffer) {
           fs.writeFileSync(path.join(uploadDir, filename), req.file.buffer);
           return res.json({ url: `/uploads/${filename}` });
        }
        res.json({ url: `/uploads/${req.file.filename}` });
      }
    } catch (e) {
      console.error("Upload error:", e);
      return res.status(500).json({ error: 'Storage failure' });
    }
  } else {
    res.status(400).json({ error: 'No file selected' });
  }
});

app.post('/api/upload/model', requireAuth, upload.single('model'), (req, res) => {
  if (req.file) {
    res.json({ url: `/uploads/${req.file.filename}` });
  } else {
    res.status(400).json({ error: 'Upload failed' });
  }
});

// Settings API
app.get('/api/settings', (req, res) => {
  const db = getDb();
  res.json({
    ...db.settings,
    ...db.siteSettings
  });
});

app.put('/api/settings', requireAuth, (req, res) => {
  logAudit('Edit', 'Settings/Branding', 'Success');
  const db = getDb();
  
  // Settings
  const settingsFields = ['serverIp', 'logoUrl', 'backgroundUrl', 'paymentQrUrl'];
  let settingsUpdated = false;
  settingsFields.forEach(f => {
    if (req.body[f] !== undefined) {
      db.settings[f] = req.body[f];
      settingsUpdated = true;
    }
  });

  // SiteSettings
  const siteFields = ['websiteName', 'browserTitle', 'faviconUrl', 'discordUrl', 'footerText', 'maintenanceMode', 'maintenanceMessage', 'maintenanceEndTime'];
  let siteUpdated = false;
  siteFields.forEach(f => {
    if (req.body[f] !== undefined) {
      db.siteSettings[f] = req.body[f];
      siteUpdated = true;
    }
  });

  if (settingsUpdated || siteUpdated) {
    saveDb(db);
  }
  res.json({ ...db.settings, ...db.siteSettings });
});


// Server status ping API
// ----------------------------------------------------
// INTEGRATIONS API
// ----------------------------------------------------

app.get('/api/integrations/discord', requireAuth, (req, res) => {
  const db = getDb();
  const ds = db.discordSettings || {};
  res.json({ ...ds, botToken: ds.botToken ? '********' : '' });
});

app.put('/api/integrations/discord', requireAuth, (req, res) => {
  logAudit('Edit', 'Discord Settings', 'Success');
  const db = getDb();
  const newSettings = { ...req.body };
  if (newSettings.botToken === '********') {
    delete newSettings.botToken; // Don't overwrite with asterisks
  }
  
  if (newSettings.guildId && !/^\d{17,20}$/.test(newSettings.guildId)) {
    return res.status(400).json({ error: 'The Guild ID must be a valid Discord Snowflake (17-20 digits), not an invite URL.' });
  }
  if (newSettings.ticketCategoryId && !/^\d{17,20}$/.test(newSettings.ticketCategoryId)) {
    return res.status(400).json({ error: 'The Ticket Category ID must be a valid Discord Snowflake.' });
  }

  db.discordSettings = { ...(db.discordSettings || {}), ...newSettings };
  saveDb(db);
  const ds = db.discordSettings || {};
  res.json({ ...ds, botToken: ds.botToken ? '********' : '' });
});

app.post('/api/discord/interactions', async (req: any, res) => {
  try {
    const db = getDb();
    const ds = db.discordSettings;
    const signature = req.get('X-Signature-Ed25519');
    const timestamp = req.get('X-Signature-Timestamp');

    if (!signature || !timestamp || !ds?.publicKey) {
      return res.status(401).end('invalid request signature');
    }

    const isVerified = nacl.sign.detached.verify(
      Buffer.from(timestamp + req.rawBody.toString('utf8')),
      Buffer.from(signature, 'hex'),
      Buffer.from(ds.publicKey, 'hex')
    );

    if (!isVerified) {
      return res.status(401).end('invalid request signature');
    }

    const interaction = JSON.parse(req.rawBody.toString('utf8'));

    // PING
    if (interaction.type === 1) {
      return res.json({ type: 1 });
    }

    // BUTTON CLICK
    if (interaction.type === 3) {
      const customId = interaction.data.custom_id;
      
      if (customId.startsWith('accept_order_')) {
        const orderId = customId.split('accept_order_')[1];
        const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
        const order = await getOrderDb(orderId);
        
        if (!order) {
          return res.json({
            type: 4, // MESSAGE
            data: { content: 'Order not found.', flags: 64 }
          });
        }
        
        if (order.status === 'PAYMENT_ACCEPTED' || order.status === 'DELIVERED') {
          return res.json({
            type: 4,
            data: { content: '⚠️ This payment has already been processed.', flags: 64 }
          });
        }

        // DEFER UPDATE MESSAGE IMMEDIATELY TO PREVENT TIMEOUT
        res.json({ type: 6 });

        // PROCESS ASYNC
        (async () => {
          try {
            const staffUsername = interaction.member?.user?.username || 'Staff';
            const staffId = interaction.member?.user?.id || 'Unknown';
            
            const oldStatus = order.status;
            await updateOrderDb(orderId, { status: 'PAYMENT_ACCEPTED', acceptedBy: staffUsername });
            await logAudit('PAYMENT_ACCEPTED', orderId, staffId, staffUsername, oldStatus, 'PAYMENT_ACCEPTED', 'Payment accepted via Discord button');

            const { handlePaymentSuccess } = await import('./server/orders.js');
            await handlePaymentSuccess(order.id, 'DISCORD_APPROVAL');
            
            // PATCH original message
            await fetch(`https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}/messages/@original`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                content: `✅ Payment accepted by ${staffUsername}.`,
                components: []
              })
            });
          } catch (e: any) {
            console.error('Acceptance error', e);
            await fetch(`https://discord.com/api/v10/webhooks/${interaction.application_id}/${interaction.token}/messages/@original`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                content: '❌ Failed to process acceptance: ' + e.message,
                components: [] 
              })
            });
          }
        })();
        return;
      }
      
      if (customId.startsWith('reject_order_')) {
        const orderId = customId.split('reject_order_')[1];
        const { getOrderDb } = await import('./server/dbConnection.js');
        const order = await getOrderDb(orderId);
        if (!order) return res.json({ type: 4, data: { content: 'Order not found.', flags: 64 } });
        if (order.status === 'PAYMENT_ACCEPTED' || order.status === 'DELIVERED' || order.status === 'PAYMENT_REJECTED') {
           return res.json({
             type: 4,
             data: { content: '⚠️ This payment has already been processed.', flags: 64 }
           });
        }
        // Show modal to ask for reason
        return res.json({
          type: 9, // MODAL
          data: {
            title: 'Reject Order',
            custom_id: `reject_modal_${orderId}`,
            components: [{
              type: 1, // ActionRow
              components: [{
                type: 4, // TextInput
                custom_id: 'reason',
                label: 'Rejection Reason (Optional)',
                style: 2, // Paragraph
                required: false,
                max_length: 500
              }]
            }]
          }
        });
      }
    }

    // MODAL SUBMIT
    if (interaction.type === 5) {
      const customId = interaction.data.custom_id;
      if (customId.startsWith('reject_modal_')) {
        const orderId = customId.split('reject_modal_')[1];
        const reasonRow = interaction.data.components?.find((c:any) => c.type === 1)?.components?.find((c:any) => c.custom_id === 'reason');
        const reason = reasonRow?.value || 'No reason provided';
        
        const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
        const order = await getOrderDb(orderId);
        
        if (order) {
          if (order.status === 'PAYMENT_ACCEPTED' || order.status === 'DELIVERED' || order.status === 'PAYMENT_REJECTED') {
             return res.json({
               type: 4,
               data: { content: '⚠️ This payment has already been processed.', flags: 64 }
             });
          }
          const staffUsername = interaction.member?.user?.username || 'Staff';
          const staffId = interaction.member?.user?.id || 'Unknown';
          const oldStatus = order.status;
          
          await updateOrderDb(orderId, {
            status: 'PAYMENT_REJECTED',
            rejectionReason: reason,
            rejectedBy: staffUsername
          });
          
          await logAudit('PAYMENT_REJECTED', orderId, staffId, staffUsername, oldStatus, 'PAYMENT_REJECTED', `Payment rejected. Reason: ${reason}`);
          
          return res.json({
            type: 7, // UPDATE_MESSAGE
            data: {
              content: `❌ Payment rejected by ${staffUsername}.\nReason: ${reason}`,
              components: [] // Remove buttons
            }
          });
        } else {
          return res.json({
            type: 4,
            data: { content: 'Order not found.', flags: 64 }
          });
        }
      }
    }

    return res.status(400).end('Unknown interaction');
  } catch (error: any) {
    console.error('Discord Interaction Error:', error);
    return res.status(500).end('Internal Server Error');
  }
});

app.post('/api/integrations/discord/test', requireAuth, async (req, res) => {
  try {
    const db = getDb();
    const ds = db.discordSettings;
    if (!ds || !ds.enabled || !ds.botToken) {
      return res.status(400).json({ error: 'Discord integration is not configured or enabled.' });
    }
    
    if (!ds.guildId || !/^\d{17,20}$/.test(ds.guildId)) {
      return res.status(400).json({ error: 'The configured Discord Server ID is invalid.' });
    }
    
    const response = await fetch(`https://discord.com/api/v10/users/@me`, {
      headers: { Authorization: `Bot ${ds.botToken}` }
    });
    
    if (!response.ok) {
      if (response.status === 401) return res.status(400).json({ error: 'The Discord bot token is invalid.' });
      return res.status(400).json({ error: `Discord API Error: ${response.statusText}` });
    }
    
    const botUser = await response.json();
    
    const guildRes = await fetch(`https://discord.com/api/v10/guilds/${ds.guildId}`, {
      headers: { Authorization: `Bot ${ds.botToken}` }
    });
    
    if (!guildRes.ok) {
      if (guildRes.status === 403 || guildRes.status === 404) {
        return res.status(400).json({ error: 'The bot is not a member of this Discord server.' });
      }
      return res.status(400).json({ error: `The configured Discord Server ID could not be found.` });
    }
    
    const guild = await guildRes.json();
    
    if (ds.ticketCategoryId) {
       const channelRes = await fetch(`https://discord.com/api/v10/channels/${ds.ticketCategoryId}`, {
         headers: { Authorization: `Bot ${ds.botToken}` }
       });
       if (!channelRes.ok) {
         return res.status(400).json({ error: 'The ticket category ID is invalid or inaccessible.' });
       }
    }
    
    res.json({ success: true, message: `Connected to ${guild.name} as ${botUser.username}` });
  } catch(e: any) {
     res.status(500).json({ error: `Discord API unavailable.` });
  }
});

app.get('/api/integrations/minecraft', requireAuth, (req, res) => {
  const db = getDb();
  const ms = db.minecraftSettings || {};
  res.json({ ...ms, rconPassword: ms.rconPassword ? '********' : '' });
});

app.put('/api/integrations/minecraft', requireAuth, (req, res) => {
  logAudit('Edit', 'Minecraft Settings', 'Success');
  const db = getDb();
  const newMs = { ...req.body };
  if (newMs.rconPassword === '********') {
    delete newMs.rconPassword;
  }
  db.minecraftSettings = { ...(db.minecraftSettings || {}), ...newMs };
  saveDb(db);
  const ms = db.minecraftSettings || {};
  res.json({ ...ms, rconPassword: ms.rconPassword ? '********' : '' });
});

app.post('/api/integrations/minecraft/test', requireAuth, async (req, res) => {
  const db = getDb();
  const ms = db.minecraftSettings;
  if (!ms || !ms.enabled || !ms.rconHost) {
    return res.status(400).json({ error: 'Minecraft integration is not configured or enabled.' });
  }
  
  try {
    const response = await fetch(`https://api.mcsrvstat.us/3/${ms.rconHost}`);
    const data = await response.json();
    if (data.online) {
      res.json({ success: true, players: data.players, version: data.version, motd: data.motd });
    } else {
      res.json({ success: false, error: 'Server offline or unreachable.' });
    }
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message || 'Connection failed' });
  }
});

// Update standard minecraft status to use configuration if enabled
app.get('/api/server/status', async (req, res) => {
  const db = getDb();
  const ms = db.minecraftSettings;
  const ip = (ms && ms.enabled && ms.serverAddress) ? ms.serverAddress : db.settings?.serverIp || 'play.hypixel.net';
  
  try {
    const response = await fetch(`https://api.mcsrvstat.us/3/${ip}`);
    const data = await response.json();
    
    if (data.online) {
      res.json({
        online: true,
        players: data.players.online,
        max: data.players.max,
        motd: data.motd?.clean?.join(' ') || '',
        version: (ms && ms.enabled && ms.serverVersion) ? ms.serverVersion : data.version
      });
    } else {
      res.json({ online: false, players: 0, max: 0, motd: '', version: 'Unknown' });
    }
  } catch (error) {
    res.json({ online: false, players: 0, max: 0, motd: '', version: 'Unknown' });
  }
});


app.get('/api/staff', (req, res) => {
  const db = getDb();
  res.json(db.staff || []);
});
app.post('/api/staff', requireAuth, (req, res) => {
  logAudit('Create', 'staff', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.staff) db.staff = [];
  db.staff.push(newItem);
  saveDb(db);
  res.json(newItem);
});
app.put('/api/staff/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'staff ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.staff) db.staff = [];
  const index = db.staff.findIndex(i => i.id === req.params.id);
  if (index !== -1) {
    db.staff[index] = { ...db.staff[index], ...req.body };
    saveDb(db);
    res.json(db.staff[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
app.delete('/api/staff/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'staff ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.staff) db.staff = [];
  db.staff = db.staff.filter(i => i.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.get('/api/voteSites', (req, res) => {
  const db = getDb();
  res.json(db.voteSites || []);
});
app.post('/api/voteSites', requireAuth, (req, res) => {
  logAudit('Create', 'voteSites', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.voteSites) db.voteSites = [];
  db.voteSites.push(newItem);
  saveDb(db);
  res.json(newItem);
});
app.put('/api/voteSites/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'voteSites ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.voteSites) db.voteSites = [];
  const index = db.voteSites.findIndex(i => i.id === req.params.id);
  if (index !== -1) {
    db.voteSites[index] = { ...db.voteSites[index], ...req.body };
    saveDb(db);
    res.json(db.voteSites[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
app.delete('/api/voteSites/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'voteSites ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.voteSites) db.voteSites = [];
  db.voteSites = db.voteSites.filter(i => i.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.get('/api/rules', (req, res) => {
  const db = getDb();
  res.json(db.rules || []);
});
app.post('/api/rules', requireAuth, (req, res) => {
  logAudit('Create', 'rules', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.rules) db.rules = [];
  db.rules.push(newItem);
  saveDb(db);
  res.json(newItem);
});
app.put('/api/rules/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'rules ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.rules) db.rules = [];
  const index = db.rules.findIndex(i => i.id === req.params.id);
  if (index !== -1) {
    db.rules[index] = { ...db.rules[index], ...req.body };
    saveDb(db);
    res.json(db.rules[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
app.delete('/api/rules/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'rules ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.rules) db.rules = [];
  db.rules = db.rules.filter(i => i.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.get('/api/ruleCategories', (req, res) => {
  const db = getDb();
  res.json(db.ruleCategories || []);
});
app.post('/api/ruleCategories', requireAuth, (req, res) => {
  logAudit('Create', 'ruleCategories', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.ruleCategories) db.ruleCategories = [];
  db.ruleCategories.push(newItem);
  saveDb(db);
  res.json(newItem);
});
app.put('/api/ruleCategories/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'ruleCategories ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.ruleCategories) db.ruleCategories = [];
  const index = db.ruleCategories.findIndex(i => i.id === req.params.id);
  if (index !== -1) {
    db.ruleCategories[index] = { ...db.ruleCategories[index], ...req.body };
    saveDb(db);
    res.json(db.ruleCategories[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
app.delete('/api/ruleCategories/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'ruleCategories ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.ruleCategories) db.ruleCategories = [];
  db.ruleCategories = db.ruleCategories.filter(i => i.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.get('/api/faqs', (req, res) => {
  const db = getDb();
  res.json(db.faqs || []);
});
app.post('/api/faqs', requireAuth, (req, res) => {
  logAudit('Create', 'faqs', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.faqs) db.faqs = [];
  db.faqs.push(newItem);
  saveDb(db);
  res.json(newItem);
});
app.put('/api/faqs/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'faqs ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.faqs) db.faqs = [];
  const index = db.faqs.findIndex(i => i.id === req.params.id);
  if (index !== -1) {
    db.faqs[index] = { ...db.faqs[index], ...req.body };
    saveDb(db);
    res.json(db.faqs[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
app.delete('/api/faqs/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'faqs ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.faqs) db.faqs = [];
  db.faqs = db.faqs.filter(i => i.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});



app.get('/api/orders/:id', (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } });
  }
  // Sanitize internal notes or sensitive data if any
  const publicOrder = {
    ...order,
    internalNotes: undefined
  };
  res.json(publicOrder);
});

app.get('/api/admin/orders', requireAuth, async (req, res) => {
  const { getOrdersDbList } = await import('./server/dbConnection.js');
  const orders = await getOrdersDbList();
  res.json(orders);
});

app.get('/api/admin/stats', requireAuth, (req, res) => {
  const db = getDb();
  const orders = db.orders || [];
  
  const totalRevenue = orders
    .filter((o: any) => o.status === 'DELIVERED' || o.status === 'PAYMENT_ACCEPTED')
    .reduce((sum: number, o: any) => sum + (o.amount || 0), 0);
    
  const pendingOrders = orders.filter((o: any) => o.status === 'PAYMENT_SUBMITTED').length;
  const failedDeliveries = orders.filter((o: any) => o.status === 'DELIVERY_FAILED').length;
  
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  res.json({
    totalRevenue,
    pendingOrders,
    failedDeliveries,
    totalOrders: orders.length,
    recentOrders
  });
});

app.get('/api/admin/orders/:id', requireAuth, (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.get('/api/admin/webhooks', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.webhookLogs || []);
});

app.post('/api/admin/orders/:id/note', requireAuth, (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.internalNotes = req.body.note;
  saveDb(db);
  res.json({ success: true });
});

app.post('/api/admin/orders/:id/retry-minecraft', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  const serverConfig = db.servers?.find((s) => s.id === order.serverId);
  if (!serverConfig || !serverConfig.enabled) return res.status(400).json({ error: 'Minecraft server not configured' });
  
  let allCommandsSuccess = true;
  if (order.minecraftCommands && order.minecraftCommands.length > 0) {
    for (const cmdTemplate of order.minecraftCommands) {
      const command = cmdTemplate
        .replace('{username}', order.minecraftUsername || '')
        .replace('{uuid}', order.minecraftUuid || '')
        .replace('{orderId}', order.id)
        .replace('{productId}', order.productId);
      
      const rconRes = await executeRconCommand(serverConfig.host, serverConfig.port, serverConfig.rconPassword || '', command);
      if (!rconRes.success) {
        allCommandsSuccess = false;
        console.error('Minecraft retry failed:', rconRes.error);
      }
    }
  }
  
  order.fulfillmentStatus = allCommandsSuccess ? 'SUCCESS' : 'FAILED';
  if (order.status === 'PAID' && allCommandsSuccess) order.status = 'FULFILLED';
  saveDb(db);
  logAudit('Retry Fulfillment', `Order ${order.id}`, allCommandsSuccess ? 'Success' : 'Failed');
  res.json({ success: allCommandsSuccess, status: order.fulfillmentStatus });
});

app.post('/api/admin/orders/:id/retry-discord', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const ds = db.discordSettings;
  if (!ds || !ds.enabled || !ds.botToken) return res.status(400).json({ error: 'Discord not configured' });
  
  if (order.discord_ticket_channel_id) {
    return res.status(400).json({ error: 'Ticket already exists for this order' });
  }

  try {
    const ticketId = await createTicket(`ticket-${(order.minecraftUsername || order.customerName).substring(0, 10)}-${order.id.substring(0, 4)}`, {
      title: 'VOLEXMC Purchase Ticket (Retry)',
      fields: [
        { name: 'Order ID', value: order.id, inline: true },
        { name: 'Product', value: order.productName || 'Unknown', inline: true },
        { name: 'Customer', value: order.customerName, inline: true }
      ]
    });
    
    order.discord_ticket_channel_id = ticketId;
    order.discord_ticket_created_at = new Date().toISOString();
    order.discord_ticket_status = 'OPEN';
    
    // Backwards compatibility
    order.discordTicketId = ticketId;
    order.ticketStatus = 'OPEN';
    saveDb(db);
    logAudit('Retry Discord', `Order ${order.id}`, 'Success');
    res.json({ success: true, ticketId });
  } catch (e: any) {
    logAudit('Retry Discord', `Order ${order.id}`, 'Failed');
    res.status(500).json({ error: e.message || 'Failed to create ticket' });
  }
});

app.post('/api/admin/orders/:id/close-ticket', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.ticketStatus = 'CLOSED';
  saveDb(db);
  logAudit('Close Ticket', `Order ${order.id}`, 'Success');
  res.json({ success: true });
});

app.post('/api/admin/orders/:id/reopen-ticket', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.ticketStatus = 'OPEN';
  saveDb(db);
  logAudit('Reopen Ticket', `Order ${order.id}`, 'Success');
  res.json({ success: true });
});

app.post('/api/admin/orders/:id/refund', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  order.status = 'REFUNDED';
  saveDb(db);
  logAudit('Refund (Manual)', `Order ${order.id}`, 'Success');
  return res.json({ success: true });
});

app.get('/api/payment-methods', (req, res) => {
  const db = getDb();
  res.json((db.paymentMethods || []).filter((p: any) => p.enabled).sort((a: any, b: any) => a.displayOrder - b.displayOrder));
});

// Coupons API
app.get('/api/admin/coupons', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.coupons || []);
});

app.post('/api/admin/coupons', requireAuth, (req, res) => {
  const db = getDb();
  const coupon = {
    ...req.body,
    id: uuidv4(),
    createdAt: new Date().toISOString()
  };
  if (!db.coupons) db.coupons = [];
  db.coupons.push(coupon);
  saveDb(db);
  res.json(coupon);
});

app.put('/api/admin/coupons/:id', requireAuth, (req, res) => {
  const db = getDb();
  if (!db.coupons) db.coupons = [];
  const index = db.coupons.findIndex((c: any) => c.id === req.params.id);
  if (index !== -1) {
    db.coupons[index] = { ...db.coupons[index], ...req.body, updatedAt: new Date().toISOString() };
    saveDb(db);
    res.json(db.coupons[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/admin/coupons/:id', requireAuth, (req, res) => {
  const db = getDb();
  if (!db.coupons) db.coupons = [];
  db.coupons = db.coupons.filter((c: any) => c.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

// Announcements API
app.get('/api/announcements', (req, res) => {
  const db = getDb();
  res.json((db.announcements || []).filter((a: any) => a.enabled));
});

app.get('/api/admin/announcements', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.announcements || []);
});

app.post('/api/admin/announcements', requireAuth, (req, res) => {
  const db = getDb();
  const announcement = {
    ...req.body,
    id: uuidv4(),
    createdAt: new Date().toISOString()
  };
  if (!db.announcements) db.announcements = [];
  db.announcements.push(announcement);
  saveDb(db);
  res.json(announcement);
});

app.put('/api/admin/announcements/:id', requireAuth, (req, res) => {
  const db = getDb();
  if (!db.announcements) db.announcements = [];
  const index = db.announcements.findIndex((a: any) => a.id === req.params.id);
  if (index !== -1) {
    db.announcements[index] = { ...db.announcements[index], ...req.body, updatedAt: new Date().toISOString() };
    saveDb(db);
    res.json(db.announcements[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/admin/announcements/:id', requireAuth, (req, res) => {
  const db = getDb();
  if (!db.announcements) db.announcements = [];
  db.announcements = db.announcements.filter((a: any) => a.id !== req.params.id);
  saveDb(db);
  res.json({ success: true });
});

app.post('/api/coupons/validate', (req, res) => {
  const db = getDb();
  const { code } = req.body;
  const coupon = (db.coupons || []).find((c: any) => c.code.toLowerCase() === code.toLowerCase() && c.enabled);
  
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or inactive coupon code' });
  }

  res.json({
    id: coupon.id,
    code: coupon.code,
    type: coupon.type, // 'PERCENTAGE' or 'FIXED'
    value: coupon.value
  });
});

app.get('/api/admin/payment-methods', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.paymentMethods || []);
});

app.post('/api/admin/payment-methods', requireAuth, (req, res) => {
  logAudit('Create', 'payment-method', 'Success');
  const db = getDb();
  const newItem = { ...req.body, id: uuidv4() };
  if (!db.paymentMethods) db.paymentMethods = [];
  db.paymentMethods.push(newItem);
  saveDb(db);
  res.json(newItem);
});

app.put('/api/admin/payment-methods/:id', requireAuth, (req, res) => {
  logAudit('Edit', 'payment-method ' + req.params.id, 'Success');
  const db = getDb();
  if (!db.paymentMethods) db.paymentMethods = [];
  const index = db.paymentMethods.findIndex((i: any) => i.id === req.params.id);
  if (index !== -1) {
    db.paymentMethods[index] = { ...db.paymentMethods[index], ...req.body };
    saveDb(db);
    res.json(db.paymentMethods[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/admin/payment-methods/:id', requireAuth, (req, res) => {
  logAudit('Delete', 'payment-method ' + req.params.id, 'Success');
  const db = getDb();
  if (db.paymentMethods) {
    db.paymentMethods = db.paymentMethods.filter((i: any) => i.id !== req.params.id);
    saveDb(db);
  }
  res.json({ success: true });
});

app.post('/api/checkout/manual', async (req, res) => {
  try {
    const db = getDb();
    const { productId, minecraftUsername, discordId, country, methodId, couponCode } = req.body;
    
    const product = db.products?.find((p: any) => p.id === productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    const serverConfig = db.servers?.find((s: any) => s.id === product.serverId);
    if (!serverConfig || !serverConfig.enabled) return res.status(400).json({ error: 'Minecraft server is not available' });

    const method = db.paymentMethods?.find((p: any) => p.id === methodId);
    if (!method || !method.enabled) return res.status(400).json({ error: 'Payment method is not available' });

    let discountAmount = 0;
    if (couponCode) {
      const coupon = (db.coupons || []).find((c: any) => c.code.toLowerCase() === couponCode.toLowerCase() && c.enabled);
      if (coupon) {
        if (coupon.type === 'PERCENTAGE') {
          discountAmount = (product.salePrice || product.price) * (coupon.value / 100);
        } else {
          discountAmount = coupon.value;
        }
      }
    }

    const orderId = uuidv4();
    const orderNumber = 'VOLEX-ORD-' + Math.random().toString(36).substr(2, 6).toUpperCase();
    if (!db.orders) db.orders = [];
    
    // Verify currency matches method
    const currency = method.currency;
    
    // Get rate
    const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, NPR: 133.4 };
    const rate = rates[currency] || 1;
    let basePrice = product.salePrice || product.price;
    let discountedPrice = Math.max(0, basePrice - discountAmount);
    const finalAmount = parseFloat((discountedPrice * rate).toFixed(2));

    const order = {
      id: orderId,
      orderNumber,
      productId,
      categoryId: product.categoryId,
      productName: product.name,
      serverId: product.serverId,
      minecraftCommands: product.minecraftCommands || [],
      customerName: minecraftUsername || 'Unknown',
      minecraftUsername,
      discordId,
      country,
      amount: finalAmount,
      currency,
      status: 'PENDING_PAYMENT',
      paymentMethod: method.name,
      paymentMethodId: method.id,
      paymentReference: orderNumber,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    db.orders.push(order);
    saveDb(db);
    
    res.json({ success: true, order, method });
  } catch (error: any) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/checkout/:id/submit-payment', async (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { paymentReference, paymentScreenshot } = req.body || {};
    const order = db.orders?.find((o: any) => o.id === id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    if (order.status !== 'PENDING_PAYMENT') {
      return res.status(400).json({ error: 'Order is not in pending state' });
    }

    order.status = 'PAYMENT_SUBMITTED';
    if (paymentReference) order.customerPaymentReference = paymentReference;
    if (paymentScreenshot) order.paymentScreenshot = paymentScreenshot;
    order.updatedAt = new Date().toISOString();
    saveDb(db);
    
    (async () => {
      try {
        const serverName = db.servers?.find((s: any) => s.id === order.serverId)?.name || 'Unknown';
        const ticketId = await createTicket(`order-${order.orderNumber}`, {
          title: 'VOLEXMC ORDER',
          fields: [
            { name: 'Order ID', value: order.orderNumber, inline: true },
            { name: 'Minecraft Username', value: order.minecraftUsername || order.customerName, inline: true },
            { name: 'Server', value: serverName, inline: true },
            { name: 'Product', value: order.productName || 'Unknown', inline: true },
            { name: 'Payment Method', value: order.paymentMethod || 'Unknown', inline: true },
            { name: 'Amount', value: `${order.currency} ${order.amount}`, inline: true },
            { name: 'Payment Status', value: order.status, inline: true },
            { name: 'Payment Ref', value: order.customerPaymentReference || 'None', inline: true }
          ],
          image: order.paymentScreenshot
        }, [
          {
            type: 1,
            components: [
              {
                type: 2,
                style: 3, // Success
                label: 'ACCEPT PAYMENT',
                custom_id: `accept_order_${order.id}`
              },
              {
                type: 2,
                style: 4, // Danger
                label: 'REJECT PAYMENT',
                custom_id: `reject_order_${order.id}`
              }
            ]
          }
        ]);
        
        const { updateOrderDb } = await import('./server/dbConnection.js');
        await updateOrderDb(order.id, {
          discordTicketId: ticketId,
          discord_ticket_channel_id: ticketId,
          discord_ticket_created_at: new Date().toISOString()
        });
      } catch (e) {
        console.error('Failed to create ticket', e);
      }
    })();

    res.json({ success: true, order });
  } catch (error: any) {
    console.error('Checkout submit error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/admin/orders/:id/approve', requireAuth, async (req, res) => {
  const { handlePaymentSuccess } = await import('./server/orders.js');
  const { getOrderDb, logAudit } = await import('./server/dbConnection.js');
  
  const order = await getOrderDb(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  try {
    await logAudit('PAYMENT_ACCEPTED', order.id, 'admin', 'Admin UI', order.status, 'PAYMENT_ACCEPTED', 'Manual approval');
    await handlePaymentSuccess(order.id, 'MANUAL_APPROVAL');
  } catch (e) {
    console.error('Failed to trigger post-payment workflow', e);
  }

  const updatedOrder = await getOrderDb(req.params.id);
  res.json({ success: true, order: updatedOrder });
});

app.post('/api/admin/orders/:id/reject', requireAuth, async (req, res) => {
  const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
  const order = await getOrderDb(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  await logAudit('PAYMENT_REJECTED', order.id, 'admin', 'Admin UI', order.status, 'FAILED', 'Manual rejection');
  await updateOrderDb(order.id, { status: 'FAILED' });
  
  const updatedOrder = await getOrderDb(req.params.id);
  res.json({ success: true, order: updatedOrder });
});





// ----------------------------------------------------
// VITE MIDDLEWARE
// ----------------------------------------------------
async function startServer() {
  const { connectToDatabase } = await import('./server/dbConnection.js');
  const { getDb } = await import('./server/db.js');
  const db = getDb();
  if (db.databaseSettings) {
    console.log('Connecting to database...');
    await connectToDatabase(db.databaseSettings);
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
