import { createTicket, sendTicketMessage } from './discord.js';
import { executeRconCommand } from './minecraft.js';
import { getDb, saveDb } from './db.js';
import { v4 as uuidv4 } from 'uuid';

export const handlePaymentSuccess = async (orderId: string, paymentIntentId: string) => {
  const db = getDb();
  const order = db.orders?.find((o: any) => o.id === orderId);
  if (!order) {
    console.error(`Order ${orderId} not found`);
    return false;
  }

  if (order.status === 'PAYMENT_ACCEPTED' || order.status === 'DELIVERED') {
    return true; // Idempotent
  }

  order.status = 'PAYMENT_ACCEPTED';
  if (paymentIntentId) order.paymentId = paymentIntentId;
  saveDb(db);

  const ds = db.discordSettings;
  
  if (order.discordTicketId) {
    await sendTicketMessage(order.discordTicketId, {
      title: 'Payment Accepted',
      color: 0x2ECC71,
      fields: [
        { name: 'Status', value: 'Payment has been accepted. Preparing delivery...', inline: false }
      ]
    });
  } else if (ds && ds.enabled && ds.botToken && ds.guildId && ds.ticketCategoryId) {
    try {
      const ticketId = await createTicket(`ticket-${(order.minecraftUsername || order.customerName).substring(0, 10)}-${orderId.substring(0, 4)}`, {
        title: 'VOLEXMC Purchase Ticket',
        fields: [
          { name: 'Order ID', value: orderId, inline: true },
          { name: 'Server', value: db.servers?.find((s:any) => s.id === order.serverId)?.name || 'Unknown', inline: true },
          { name: 'Product', value: order.productName || 'Unknown', inline: true },
          { name: 'Customer', value: order.customerName, inline: true },
          { name: 'Minecraft Username', value: order.minecraftUsername || 'N/A', inline: true },
          { name: 'Discord ID', value: order.discordId || 'N/A', inline: true },
          { name: 'Amount', value: `${order.currency} ${order.amount}`, inline: true },
          { name: 'Payment Status', value: 'PAYMENT_ACCEPTED', inline: true }
        ]
      });
      
      order.discord_ticket_channel_id = ticketId;
      order.discord_ticket_created_at = new Date().toISOString();
      order.discord_ticket_status = 'OPEN';
      order.discordTicketId = ticketId;
      order.ticketStatus = 'OPEN';
      saveDb(db);
    } catch (e: any) {
      console.error('Failed to create Discord ticket:', e);
    }
  }

  // 2. Minecraft Fulfillment
  order.status = 'DELIVERY_PENDING';
  saveDb(db);

  const serverConfig = db.servers?.find((s:any) => s.id === order.serverId);
  
  if (serverConfig && serverConfig.enabled && order.minecraftCommands && order.minecraftCommands.length > 0) {
    let allCommandsSuccess = true;
    let errors: string[] = [];

    const host = serverConfig.rconHost || serverConfig.host;
    const port = serverConfig.rconPort || serverConfig.port;

    for (const cmdTemplate of order.minecraftCommands) {
      const command = cmdTemplate
        .replace(/{username}/g, order.minecraftUsername || '')
        .replace(/{uuid}/g, order.minecraftUuid || '')
        .replace(/{orderId}/g, orderId)
        .replace(/{productId}/g, order.productId)
        .replace(/{quantity}/g, (order.quantity || 1).toString());
            
      const res = await executeRconCommand(host, port, serverConfig.rconPassword || '', command);
      if (!res.success) {
        allCommandsSuccess = false;
        errors.push(res.error || 'Unknown error');
        console.error('Minecraft command failed:', res.error);
      }
    }

    if (allCommandsSuccess) {
      order.fulfillmentStatus = 'SUCCESS';
      order.status = 'DELIVERED';
      saveDb(db);

      if (order.discordTicketId) {
        await sendTicketMessage(order.discordTicketId, {
           title: 'Delivery Successful',
           color: 0x2ECC71,
           fields: [
              { name: 'Order ID', value: orderId, inline: true },
              { name: 'Minecraft Username', value: order.minecraftUsername || 'N/A', inline: true },
              { name: 'Server', value: serverConfig.name, inline: true },
              { name: 'Product', value: order.productName || 'Unknown', inline: true },
           ]
        });
      }
    } else {
      order.fulfillmentStatus = 'FAILED';
      order.status = 'DELIVERY_FAILED';
      order.deliveryError = errors.join(', ');
      saveDb(db);

      if (order.discordTicketId) {
        await sendTicketMessage(order.discordTicketId, {
           title: 'Delivery Failed',
           color: 0xE74C3C,
           fields: [
              { name: 'Error', value: errors.join(', ').substring(0, 1000) || 'Unknown error', inline: false },
              { name: 'Action', value: 'Staff must manually retry this delivery.', inline: false }
           ]
        });
      }
    }
  } else if (!order.minecraftCommands || order.minecraftCommands.length === 0) {
    order.fulfillmentStatus = 'SUCCESS';
    order.status = 'DELIVERED';
    saveDb(db);
  } else {
    order.fulfillmentStatus = 'FAILED';
    order.status = 'DELIVERY_FAILED';
    order.deliveryError = 'Server not configured or disabled';
    saveDb(db);
  }

  return true;
};

