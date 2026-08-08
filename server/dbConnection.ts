import { Pool as PgPool } from 'pg';
import mysql from 'mysql2/promise';
import { MongoClient } from 'mongodb';
import { getDb, saveDb } from './db.js';
import { decrypt } from './crypto.js';

export let pgPool: PgPool | null = null;
export let mysqlPool: mysql.Pool | null = null;
export let mongoClient: MongoClient | null = null;
export let mongoDb: any = null;
export let currentDbType: 'postgresql' | 'mysql' | 'mongodb' | 'local' = 'local';

export const connectToDatabase = async (config: any) => {
  // close existing connections
  if (pgPool) { await pgPool.end(); pgPool = null; }
  if (mysqlPool) { await mysqlPool.end(); mysqlPool = null; }
  if (mongoClient) { await mongoClient.close(); mongoClient = null; }
  currentDbType = 'local';
  
  if (!config) return false;

  try {
    const password = decrypt(config.password);
    const uri = config.uri ? decrypt(config.uri) : undefined;
    
    if (config.type === 'postgresql') {
      pgPool = new PgPool({
        host: config.host,
        port: parseInt(config.port) || 5432,
        database: config.database,
        user: config.username,
        password: password,
        ssl: config.ssl ? { rejectUnauthorized: false } : false,
        connectionString: uri || undefined
      });
      await pgPool.query('SELECT 1');
      currentDbType = 'postgresql';
      await runMigrations();
      return true;
    } else if (config.type === 'mysql') {
      mysqlPool = mysql.createPool({
        host: config.host,
        port: parseInt(config.port) || 3306,
        database: config.database,
        user: config.username,
        password: password,
        ssl: config.ssl ? { rejectUnauthorized: false } : undefined,
        uri: uri || undefined
      });
      await mysqlPool.query('SELECT 1');
      currentDbType = 'mysql';
      await runMigrations();
      return true;
    } else if (config.type === 'mongodb') {
      const connUri = uri || `mongodb://${config.username}:${password}@${config.host}:${config.port}/${config.database}${config.ssl ? '?ssl=true' : ''}`;
      mongoClient = new MongoClient(connUri);
      await mongoClient.connect();
      mongoDb = mongoClient.db(config.database);
      await mongoDb.command({ ping: 1 });
      currentDbType = 'mongodb';
      // Mongo doesn't need strict migrations for simple collections, but we'll create collections if needed
      return true;
    }
  } catch (e) {
    console.error('Database connection failed:', e);
    return false;
  }
  return false;
};

const runMigrations = async () => {
  if (currentDbType === 'postgresql') {
    await pgPool!.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(255) PRIMARY KEY,
        order_id VARCHAR(255) UNIQUE,
        minecraft_username VARCHAR(255),
        discord_user_id VARCHAR(255),
        discord_username VARCHAR(255),
        server VARCHAR(255),
        product VARCHAR(255),
        product_id VARCHAR(255),
        amount DECIMAL(10, 2),
        currency VARCHAR(10),
        payment_method VARCHAR(255),
        payment_reference VARCHAR(255),
        payment_status VARCHAR(50),
        order_status VARCHAR(50),
        discord_channel_id VARCHAR(255),
        discord_guild_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        accepted_by VARCHAR(255),
        rejected_by VARCHAR(255),
        processed_at TIMESTAMP,
        data JSONB
      )
    `);
    
    await pgPool!.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        action VARCHAR(255),
        order_id VARCHAR(255),
        staff_discord_id VARCHAR(255),
        staff_discord_username VARCHAR(255),
        old_status VARCHAR(50),
        new_status VARCHAR(50),
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } else if (currentDbType === 'mysql') {
    await mysqlPool!.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id VARCHAR(255) PRIMARY KEY,
        order_id VARCHAR(255) UNIQUE,
        minecraft_username VARCHAR(255),
        discord_user_id VARCHAR(255),
        discord_username VARCHAR(255),
        server VARCHAR(255),
        product VARCHAR(255),
        product_id VARCHAR(255),
        amount DECIMAL(10, 2),
        currency VARCHAR(10),
        payment_method VARCHAR(255),
        payment_reference VARCHAR(255),
        payment_status VARCHAR(50),
        order_status VARCHAR(50),
        discord_channel_id VARCHAR(255),
        discord_guild_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        accepted_by VARCHAR(255),
        rejected_by VARCHAR(255),
        processed_at TIMESTAMP NULL,
        data JSON
      )
    `);
    
    await mysqlPool!.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(255),
        order_id VARCHAR(255),
        staff_discord_id VARCHAR(255),
        staff_discord_username VARCHAR(255),
        old_status VARCHAR(50),
        new_status VARCHAR(50),
        details TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
};

export const createOrderDb = async (orderData: any) => {
  if (currentDbType === 'postgresql') {
    await pgPool!.query(
      `INSERT INTO orders (id, order_id, minecraft_username, discord_user_id, discord_username, server, product, product_id, amount, currency, payment_method, payment_reference, payment_status, order_status, data) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [orderData.id, orderData.id, orderData.minecraftUsername, orderData.discordId, orderData.discordUsername || null, orderData.serverId, orderData.productName, orderData.productId, orderData.amount, orderData.currency, orderData.methodId, orderData.paymentReference || null, orderData.status, orderData.status, JSON.stringify(orderData)]
    );
  } else if (currentDbType === 'mysql') {
    await mysqlPool!.query(
      `INSERT INTO orders (id, order_id, minecraft_username, discord_user_id, discord_username, server, product, product_id, amount, currency, payment_method, payment_reference, payment_status, order_status, data) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderData.id, orderData.id, orderData.minecraftUsername, orderData.discordId, orderData.discordUsername || null, orderData.serverId, orderData.productName, orderData.productId, orderData.amount, orderData.currency, orderData.methodId, orderData.paymentReference || null, orderData.status, orderData.status, JSON.stringify(orderData)]
    );
  } else if (currentDbType === 'mongodb') {
    await mongoDb.collection('orders').insertOne({ ...orderData, order_id: orderData.id, created_at: new Date(), updated_at: new Date() });
  } else {
    const db = getDb();
    if (!db.orders) db.orders = [];
    db.orders.push(orderData);
    saveDb(db);
  }
};

export const getOrderDb = async (id: string) => {
  if (currentDbType === 'postgresql') {
    const res = await pgPool!.query('SELECT * FROM orders WHERE id = $1', [id]);
    return res.rows.length ? ((r:any) => {
      const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
      return { 
        ...data, 
        ...r, 
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : data.createdAt, 
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : data.updatedAt, 
        processedAt: r.processed_at ? new Date(r.processed_at).toISOString() : data.processedAt,
        status: r.payment_status || r.order_status || data.status
      };
    })(res.rows[0]) : null;
  } else if (currentDbType === 'mysql') {
    const [rows]: any = await mysqlPool!.query('SELECT * FROM orders WHERE id = ?', [id]);
    return rows.length ? ((r:any) => {
      const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
      return { 
        ...data, 
        ...r, 
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : data.createdAt, 
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : data.updatedAt, 
        processedAt: r.processed_at ? new Date(r.processed_at).toISOString() : data.processedAt,
        status: r.payment_status || r.order_status || data.status
      };
    })(rows[0]) : null;
  } else if (currentDbType === 'mongodb') {
    return await mongoDb.collection('orders').findOne({ id });
  } else {
    const db = getDb();
    return db.orders?.find((o: any) => o.id === id);
  }
};

export const updateOrderDb = async (id: string, updateData: any) => {
  const fullOrder = await getOrderDb(id);
  if (!fullOrder) return;
  const merged = { ...fullOrder, ...updateData };

  if (currentDbType === 'postgresql') {
    await pgPool!.query(
      `UPDATE orders SET payment_status = $1, order_status = $2, accepted_by = $3, rejected_by = $4, processed_at = CURRENT_TIMESTAMP, discord_channel_id = $5, data = $6 WHERE id = $7`,
      [merged.payment_status || merged.status, merged.order_status || merged.status, merged.acceptedBy || merged.accepted_by || null, merged.rejectedBy || merged.rejected_by || null, merged.discord_ticket_channel_id || merged.discord_channel_id || null, JSON.stringify(merged), id]
    );
  } else if (currentDbType === 'mysql') {
    await mysqlPool!.query(
      `UPDATE orders SET payment_status = ?, order_status = ?, accepted_by = ?, rejected_by = ?, processed_at = CURRENT_TIMESTAMP, discord_channel_id = ?, data = ? WHERE id = ?`,
      [merged.payment_status || merged.status, merged.order_status || merged.status, merged.acceptedBy || merged.accepted_by || null, merged.rejectedBy || merged.rejected_by || null, merged.discord_ticket_channel_id || merged.discord_channel_id || null, JSON.stringify(merged), id]
    );
  } else if (currentDbType === 'mongodb') {
    await mongoDb.collection('orders').updateOne({ id }, { $set: { ...updateData, updated_at: new Date() } });
  } else {
    const db = getDb();
    const idx = db.orders?.findIndex((o: any) => o.id === id);
    if (idx !== undefined && idx > -1) {
      db.orders[idx] = merged;
      saveDb(db);
    }
  }
};

export const logAudit = async (action: string, orderId: string, staffId: string, staffUsername: string, oldStatus: string, newStatus: string, details: string) => {
  if (currentDbType === 'postgresql') {
    await pgPool!.query(
      `INSERT INTO audit_logs (action, order_id, staff_discord_id, staff_discord_username, old_status, new_status, details) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [action, orderId, staffId, staffUsername, oldStatus, newStatus, details]
    );
  } else if (currentDbType === 'mysql') {
    await mysqlPool!.query(
      `INSERT INTO audit_logs (action, order_id, staff_discord_id, staff_discord_username, old_status, new_status, details) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [action, orderId, staffId, staffUsername, oldStatus, newStatus, details]
    );
  } else if (currentDbType === 'mongodb') {
    await mongoDb.collection('audit_logs').insertOne({ action, order_id: orderId, staff_discord_id: staffId, staff_discord_username: staffUsername, old_status: oldStatus, new_status: newStatus, details, created_at: new Date() });
  } else {
    const db = getDb();
    if (!db.auditLogs) db.auditLogs = [];
    db.auditLogs.push({ action, orderId, staffId, staffUsername, oldStatus, newStatus, details, createdAt: new Date().toISOString() });
    saveDb(db);
  }
};

export const getAuditLogsDbList = async () => {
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
    target: l.order_id ? `Order ${l.order_id}` : 'Unknown',
    result: l.new_status || 'SUCCESS',
    details: l.details
  }));

  // Append local JSON logs as fallback
  const localLogs = getDb().auditLogs || [];
  return [...mappedLogs, ...localLogs].sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const getOrdersDbList = async () => {
  if (currentDbType === 'postgresql') {
    const res = await pgPool!.query('SELECT * FROM orders ORDER BY created_at DESC');
    return res.rows.map((r:any) => {
      const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
      return { 
        ...data, 
        ...r, 
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : data.createdAt, 
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : data.updatedAt, 
        processedAt: r.processed_at ? new Date(r.processed_at).toISOString() : data.processedAt,
        status: r.payment_status || r.order_status || data.status
      };
    });
  } else if (currentDbType === 'mysql') {
    const [rows]: any = await mysqlPool!.query('SELECT * FROM orders ORDER BY created_at DESC');
    return rows.map((r:any) => {
      const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
      return { 
        ...data, 
        ...r, 
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : data.createdAt, 
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : data.updatedAt, 
        processedAt: r.processed_at ? new Date(r.processed_at).toISOString() : data.processedAt,
        status: r.payment_status || r.order_status || data.status
      };
    });
  } else if (currentDbType === 'mongodb') {
    return await mongoDb.collection('orders').find().sort({ created_at: -1 }).toArray();
  } else {
    return getDb().orders || [];
  }
};

