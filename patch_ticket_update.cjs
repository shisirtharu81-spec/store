const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const oldTicketUpdate = `        const db2 = getDb();
        const o = db2.orders.find((o:any) => o.id === order.id);
        if (o) {
          o.discordTicketId = ticketId;
          o.discord_ticket_channel_id = ticketId;
          o.discord_ticket_created_at = new Date().toISOString();
          saveDb(db2);
        }`;

const newTicketUpdate = `        const { updateOrderDb } = await import('./server/dbConnection.js');
        await updateOrderDb(order.id, {
          discordTicketId: ticketId,
          discord_ticket_channel_id: ticketId,
          discord_ticket_created_at: new Date().toISOString()
        });`;

content = content.replace(oldTicketUpdate, newTicketUpdate);

// Also patch /api/admin/orders endpoints to use getOrdersDbList
const oldAdminOrders = `app.get('/api/admin/orders', requireAuth, (req, res) => {
  const db = getDb();
  res.json(db.orders || []);
});`;

const newAdminOrders = `app.get('/api/admin/orders', requireAuth, async (req, res) => {
  const { getOrdersDbList } = await import('./server/dbConnection.js');
  const orders = await getOrdersDbList();
  res.json(orders);
});`;

content = content.replace(oldAdminOrders, newAdminOrders);

// And /api/admin/orders/:id/approve
const oldApprove = `app.post('/api/admin/orders/:id/approve', requireAuth, async (req, res) => {
  const { handlePaymentSuccess } = await import('./server/orders.js');
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  try {
    await handlePaymentSuccess(order.id, 'MANUAL_APPROVAL');
  } catch (e) {
    console.error('Failed to trigger post-payment workflow', e);
  }

  // Refetch to get updated status
  const updatedDb = getDb();
  const updatedOrder = updatedDb.orders?.find((o: any) => o.id === req.params.id);

  res.json({ success: true, order: updatedOrder });
});`;

const newApprove = `app.post('/api/admin/orders/:id/approve', requireAuth, async (req, res) => {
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
});`;

content = content.replace(oldApprove, newApprove);

// And /api/admin/orders/:id/reject
const oldReject = `app.post('/api/admin/orders/:id/reject', requireAuth, async (req, res) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  order.status = 'FAILED';
  order.updatedAt = new Date().toISOString();
  saveDb(db);
  
  res.json({ success: true, order });
});`;

const newReject = `app.post('/api/admin/orders/:id/reject', requireAuth, async (req, res) => {
  const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
  const order = await getOrderDb(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  await logAudit('PAYMENT_REJECTED', order.id, 'admin', 'Admin UI', order.status, 'FAILED', 'Manual rejection');
  await updateOrderDb(order.id, { status: 'FAILED' });
  
  const updatedOrder = await getOrderDb(req.params.id);
  res.json({ success: true, order: updatedOrder });
});`;

content = content.replace(oldReject, newReject);

// Start connection on server start
const oldStartServer = `async function startServer() {`;
const newStartServer = `async function startServer() {
  const { connectToDatabase } = await import('./server/dbConnection.js');
  const { getDb } = await import('./server/db.js');
  const db = getDb();
  if (db.databaseSettings) {
    console.log('Connecting to database...');
    await connectToDatabase(db.databaseSettings);
  }
`;
content = content.replace(oldStartServer, newStartServer);

fs.writeFileSync('server.ts', content);
