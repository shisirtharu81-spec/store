import { getDb } from './db.js';

export const createTicket = async (ticketName: string, embedData: any, components: any[] = []) => {
  const db = getDb();
  const ds = db.discordSettings;
  
  if (!ds || !ds.enabled || !ds.botToken || !ds.guildId) {
    throw new Error('Discord integration is not enabled or configured.');
  }

  // Sanitize ticket name
  const sanitizedName = ticketName.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').substring(0, 100);

  // We want to add staff to the channel permissions so they can see the ticket
  const permission_overwrites = [
    {
      id: ds.guildId, // @everyone role is same ID as guild
      type: 0, // role
      deny: "1024" // VIEW_CHANNEL
    }
  ];

  if (ds.adminRoleId) {
    permission_overwrites.push({
      id: ds.adminRoleId,
      type: 0,
      allow: "1024" // VIEW_CHANNEL
    } as any);
  }
  if (ds.modRoleId) {
    permission_overwrites.push({
      id: ds.modRoleId,
      type: 0,
      allow: "1024"
    } as any);
  }

  // Create Channel
  const createChannelRes = await fetch(`https://discord.com/api/v10/guilds/${ds.guildId}/channels`, {
    method: 'POST',
    headers: {
      'Authorization': `Bot ${ds.botToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: sanitizedName,
      type: 0, // GUILD_TEXT
      parent_id: ds.ticketCategoryId || undefined,
      permission_overwrites
    })
  });

  if (!createChannelRes.ok) {
    const errorBody = await createChannelRes.text();
    console.error('Failed to create ticket channel:', errorBody);
    throw new Error('Failed to create Discord ticket channel');
  }

  const channel = await createChannelRes.json();

  // Send Message
  const embed: any = {
    title: embedData.title || 'New Ticket',
    description: embedData.description || undefined,
    color: 0x5865F2,
    fields: embedData.fields || []
  };

  const payload: any = {
    content: ds.ticketWelcomeMessage || "A new order ticket has been created.",
    embeds: [embed]
  };

  if (components && components.length > 0) {
    payload.components = components;
  }

  let body: any = JSON.stringify(payload);
  const headers: any = {
    'Authorization': `Bot ${ds.botToken}`,
    'Content-Type': 'application/json'
  };

  // Handle base64 image upload
  if (embedData.image && typeof embedData.image === 'string' && embedData.image.startsWith('data:image/')) {
    const matches = embedData.image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      const ext = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');
      const filename = `screenshot.${ext}`;

      embed.image = { url: `attachment://${filename}` };

      const form = new FormData();
      form.append('payload_json', JSON.stringify(payload));
      form.append('files[0]', new Blob([buffer]), filename);
      
      body = form;
      delete headers['Content-Type']; // fetch will set the correct content type with boundary
    }
  }

  const messageRes = await fetch(`https://discord.com/api/v10/channels/${channel.id}/messages`, {
    method: 'POST',
    headers: headers,
    body: body
  });

  if (!messageRes.ok) {
    console.error('Failed to send embed message:', await messageRes.text());
  }

  return channel.id;
};

export const sendTicketMessage = async (channelId: string, embedData: any) => {
  const db = getDb();
  const ds = db.discordSettings;
  
  if (!ds || !ds.enabled || !ds.botToken) return;

  const embed = {
    title: embedData.title || 'Update',
    description: embedData.description || undefined,
    color: embedData.color || 0x5865F2,
    fields: embedData.fields || []
  };

  const payload: any = {
    embeds: [embed]
  };

  if (embedData.content) {
    payload.content = embedData.content;
  }

  try {
    const messageRes = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${ds.botToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!messageRes.ok) {
      console.error('Failed to send update message:', await messageRes.text());
    }
  } catch (e) {
    console.error('Discord fetch error', e);
  }
};

