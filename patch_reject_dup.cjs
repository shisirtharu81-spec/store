const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');
const oldRejectModal = `      if (customId.startsWith('reject_modal_')) {
        const orderId = customId.split('reject_modal_')[1];
        const reasonRow = interaction.data.components?.find((c:any) => c.type === 1)?.components?.find((c:any) => c.custom_id === 'reason');
        const reason = reasonRow?.value || 'No reason provided';
        
        const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
        const order = await getOrderDb(orderId);
        if (order) {
          const staffUsername = interaction.member?.user?.username || 'Staff';`;

const newRejectModal = `      if (customId.startsWith('reject_modal_')) {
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
          const staffUsername = interaction.member?.user?.username || 'Staff';`;

content = content.replace(oldRejectModal, newRejectModal);

// Also add a check to reject_order_ button click (to prevent opening the modal)
const oldRejectBtn = `      if (customId.startsWith('reject_order_')) {
        const orderId = customId.split('reject_order_')[1];
        // Show modal to ask for reason`;
        
const newRejectBtn = `      if (customId.startsWith('reject_order_')) {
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
        // Show modal to ask for reason`;
        
content = content.replace(oldRejectBtn, newRejectBtn);

fs.writeFileSync('server.ts', content);
