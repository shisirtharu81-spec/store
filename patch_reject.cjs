const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const oldRejectSubmit = `    // MODAL SUBMIT
    if (interaction.type === 5) {
      const customId = interaction.data.custom_id;
      if (customId.startsWith('reject_modal_')) {
        const orderId = customId.split('reject_modal_')[1];
        const reasonRow = interaction.data.components?.find((c:any) => c.type === 1)?.components?.find((c:any) => c.custom_id === 'reason');
        const reason = reasonRow?.value || 'No reason provided';
        
        const order = db.orders?.find((o: any) => o.id === orderId);
        if (order) {
          order.status = 'PAYMENT_REJECTED';
          order.rejectionReason = reason;
          order.rejectedBy = interaction.member?.user?.username || 'Staff';
          order.updatedAt = new Date().toISOString();
          saveDb(db);
          
          return res.json({
            type: 7, // UPDATE_MESSAGE
            data: {
              content: \`❌ Payment rejected by \${order.rejectedBy}.\\nReason: \${reason}\`,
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
    }`;

const newRejectSubmit = `    // MODAL SUBMIT
    if (interaction.type === 5) {
      const customId = interaction.data.custom_id;
      if (customId.startsWith('reject_modal_')) {
        const orderId = customId.split('reject_modal_')[1];
        const reasonRow = interaction.data.components?.find((c:any) => c.type === 1)?.components?.find((c:any) => c.custom_id === 'reason');
        const reason = reasonRow?.value || 'No reason provided';
        
        const { getOrderDb, updateOrderDb, logAudit } = await import('./server/dbConnection.js');
        const order = await getOrderDb(orderId);
        if (order) {
          const staffUsername = interaction.member?.user?.username || 'Staff';
          const staffId = interaction.member?.user?.id || 'Unknown';
          const oldStatus = order.status;
          
          await updateOrderDb(orderId, {
            status: 'PAYMENT_REJECTED',
            rejectionReason: reason,
            rejectedBy: staffUsername
          });
          
          await logAudit('PAYMENT_REJECTED', orderId, staffId, staffUsername, oldStatus, 'PAYMENT_REJECTED', \`Payment rejected. Reason: \${reason}\`);
          
          return res.json({
            type: 7, // UPDATE_MESSAGE
            data: {
              content: \`❌ Payment rejected by \${staffUsername}.\\nReason: \${reason}\`,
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
    }`;

content = content.replace(oldRejectSubmit, newRejectSubmit);
fs.writeFileSync('server.ts', content);
