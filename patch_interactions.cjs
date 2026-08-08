const fs = require('fs');

let content = fs.readFileSync('server.ts', 'utf8');

const oldInteractionStart = `    // BUTTON CLICK
    if (interaction.type === 3) {
      const customId = interaction.data.custom_id;
      
      if (customId.startsWith('accept_order_')) {
        const orderId = customId.split('accept_order_')[1];
        const order = db.orders?.find((o: any) => o.id === orderId);
        
        if (!order) {
          return res.json({
            type: 4, // MESSAGE
            data: { content: 'Order not found.', flags: 64 }
          });
        }

        // Check if user has permission
        // In a real app we might check interaction.member.roles against ds.adminRoleId
        
        // Update order status
        try {
          const { handlePaymentSuccess } = await import('./server/orders.js');
          await handlePaymentSuccess(order.id, 'DISCORD_APPROVAL');
          
          // Respond to interaction
          return res.json({
            type: 7, // UPDATE_MESSAGE
            data: {
              content: '✅ Payment accepted by staff.',
              components: [] // Remove buttons
            }
          });
        } catch (e: any) {
          return res.json({
            type: 4,
            data: { content: 'Failed to process acceptance: ' + e.message, flags: 64 }
          });
        }
      }`;

const newInteractionStart = `    // BUTTON CLICK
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
            await fetch(\`https://discord.com/api/v10/webhooks/\${interaction.application_id}/\${interaction.token}/messages/@original\`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                content: \`✅ Payment accepted by \${staffUsername}.\`,
                components: []
              })
            });
          } catch (e: any) {
            console.error('Acceptance error', e);
            await fetch(\`https://discord.com/api/v10/webhooks/\${interaction.application_id}/\${interaction.token}/messages/@original\`, {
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
      }`;

content = content.replace(oldInteractionStart, newInteractionStart);
fs.writeFileSync('server.ts', content);
