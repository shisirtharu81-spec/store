const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const oldCreateOrder = `    const order = {
      id: orderId,
      productId,
      productName: product.name,
      serverId: serverConfig.id,
      minecraftUsername,
      minecraftUuid,
      discordId,
      country,
      methodId,
      paymentMethod: method.name,
      amount: finalPrice,
      currency: 'NPR',
      status: 'PAYMENT_SUBMITTED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      minecraftCommands: product.commands || [],
    };

    if (!db.orders) db.orders = [];
    db.orders.push(order);
    saveDb(db);`;

const newCreateOrder = `    const order = {
      id: orderId,
      productId,
      productName: product.name,
      serverId: serverConfig.id,
      minecraftUsername,
      minecraftUuid,
      discordId,
      country,
      methodId,
      paymentMethod: method.name,
      amount: finalPrice,
      currency: 'NPR',
      status: 'PAYMENT_SUBMITTED',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      minecraftCommands: product.commands || [],
    };

    const { createOrderDb, logAudit } = await import('./server/dbConnection.js');
    await createOrderDb(order);
    await logAudit('ORDER_CREATED', order.id, discordId || 'Unknown', 'Customer', '', 'PAYMENT_SUBMITTED', 'Order created');`;

content = content.replace(oldCreateOrder, newCreateOrder);

// Also replace the getDb() for finding order in checkout submit

const oldFindOrder = `    const db = getDb();
    const order = db.orders?.find((o: any) => o.id === orderId);`;

const newFindOrder = `    const { getOrderDb } = await import('./server/dbConnection.js');
    const db = getDb();
    const order = await getOrderDb(orderId);`;

content = content.replace(oldFindOrder, newFindOrder);
content = content.replace(oldFindOrder, newFindOrder); // In case of multiple

fs.writeFileSync('server.ts', content);
