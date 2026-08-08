import fs from 'fs';
import path from 'path';

const DB_FILE = path.join(process.cwd(), 'database.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export interface DbSchema {
  databaseSettings?: any;
  orders?: any[];
  categories: any[];
  products: any[];
  pages: any[];
  settings: any;
  users: any[];
  statistics: any[];
  siteSettings: any;
  models: any[];
  heroSettings: any;
  auditLogs: any[];
  discordSettings: any;
  minecraftSettings: any;
  staff: any[];
  voteSites: any[];
  rules: any[];
  ruleCategories?: any[];
  faqs: any[];
  webhookLogs?: any[];
  paymentMethods?: any[];
  payments?: any[];
  servers?: any[];
  coupons?: any[];
  announcements?: any[];
}

const defaultData: DbSchema = {
  coupons: [],
  announcements: [],
  categories: [
    {
      id: 'ranks',
      name: 'Ranks',
      description: 'Unlock special perks and cosmetics!',
      active: true,
      displayOrder: 1,
      image: '',
    },
    {
      id: 'keys',
      name: 'Keys',
      description: 'Open crates to win huge rewards.',
      active: true,
      displayOrder: 2,
      image: '',
    }
  ],
  products: [
    {
      id: 'vip-rank',
      name: 'VIP Rank',
      description: 'Permanent VIP rank globally.',
      categoryId: 'ranks',
      image: '',
      price: 9.99,
      salePrice: 7.99,
      active: true,
      featured: true,
      displayOrder: 1,
    },
    {
      id: 'mvp-rank',
      name: 'MVP Rank',
      description: 'Permanent MVP rank globally.',
      categoryId: 'ranks',
      image: '',
      price: 19.99,
      salePrice: 14.99,
      active: true,
      featured: true,
      displayOrder: 2,
    }
  ],
  pages: [],
  settings: {
    serverIp: 'play.volexmc.net',
    logoUrl: '',
  },
  users: [
    // Default admin: admin / admin
    { id: 'admin1', username: 'admin', password: 'admin', role: 'admin' }
  ],
  statistics: [
    { id: 'online', title: 'Online Players', value: '127', type: 'api', enabled: true, displayOrder: 1 },
    { id: 'total', title: 'Total Players', value: '18,426', type: 'database', enabled: true, displayOrder: 2 },
    { id: 'modes', title: 'Game Modes', value: '6', type: 'manual', enabled: true, displayOrder: 3 },
    { id: 'discord', title: 'Discord Members', value: '2,481', type: 'api', enabled: true, displayOrder: 4 },
  ],
  siteSettings: {
    websiteName: 'VOLEXMC',
    browserTitle: 'VOLEXMC | Minecraft Network',
    faviconUrl: '',
    discordUrl: 'https://discord.gg/volexmc',
    footerText: '© 2026 VOLEXMC. All rights reserved. Not affiliated with Mojang AB.'
  },
  models: [],
  heroSettings: {
    playerModelId: '',
    dragonModelId: '',
    mobModelId: '',
    crystalModelId: '',
    environmentModelId: '',
    playerSettings: { position: [6, -1, 0], rotation: [0, -0.5, 0], scale: 3, animationSpeed: 1, floatSpeed: 1, opacity: 1, glowIntensity: 0 },
    dragonSettings: { position: [12, 6, -10], rotation: [0, -Math.PI / 4, 0], scale: 2, animationSpeed: 1, floatSpeed: 1, opacity: 1, glowIntensity: 0 },
    mobSettings: { position: [-8, 2, -5], rotation: [0, 0.5, 0], scale: 1.5, animationSpeed: 1, floatSpeed: 1, opacity: 1, glowIntensity: 0 },
    crystalSettings: { position: [4, 4, -5], rotation: [0, 0, 0], scale: 1.5, animationSpeed: 1, floatSpeed: 1, opacity: 1, glowIntensity: 1 },
    environmentSettings: { position: [0, 0, 0], rotation: [0, 0, 0], scale: 1, animationSpeed: 0, floatSpeed: 0, opacity: 1, glowIntensity: 0 }
  },
  auditLogs: [],
  discordSettings: {},
  minecraftSettings: {},
  staff: [],
  voteSites: [],
  ruleCategories: [
    { id: 'general', name: 'General Server Rules', description: 'Basic rules that apply everywhere', icon: 'ShieldAlert', server: 'global', enabled: true, displayOrder: 1, createdAt: new Date().toISOString() },
    { id: 'chat', name: 'Chat & Communication', description: 'Guidelines for speaking with others', icon: 'MessageSquareWarning', server: 'global', enabled: true, displayOrder: 2, createdAt: new Date().toISOString() },
    { id: 'gameplay', name: 'Gameplay & Fair Play', description: 'Rules regarding economy, exploiting and playing fairly', icon: 'Coins', server: 'global', enabled: true, displayOrder: 3, createdAt: new Date().toISOString() },
  ],
  rules: [
    { id: 'rule1', title: 'No Hacking or Cheating', description: 'Using hacks, cheats, modified clients or unauthorized advantages is strictly prohibited.', categoryId: 'general', server: 'global', severity: 'CRITICAL', punishment: 'Permanent Ban', examples: '✓ Allowed: Optifine, Lunar Client, Minimaps without entity radar.\n✕ Not Allowed: X-Ray, Killaura, Auto-clickers.', enabled: true, displayOrder: 1, createdAt: new Date().toISOString() },
    { id: 'rule2', title: 'Respect All Players', description: 'Do not harass, bully, or discriminate against other players or staff.', categoryId: 'general', server: 'global', severity: 'HIGH', punishment: 'Mute / Temp Ban', examples: '✓ Allowed: Friendly banter.\n✕ Not Allowed: Hate speech, racism, homophobia.', enabled: true, displayOrder: 2, createdAt: new Date().toISOString() },
    { id: 'rule3', title: 'No Chat Spamming', description: 'Do not spam the chat, type in all caps excessively, or advertise other servers.', categoryId: 'chat', server: 'global', severity: 'LOW', punishment: 'Warning / Temp Mute', examples: '✕ Not Allowed: Sending the same message 5 times in a row.', enabled: true, displayOrder: 1, createdAt: new Date().toISOString() },
    { id: 'rule4', title: 'No Bug Exploiting', description: 'Exploiting bugs, glitches, or server mechanics for personal gain is prohibited.', categoryId: 'gameplay', server: 'global', severity: 'HIGH', punishment: 'Temp Ban / Account Reset', examples: '✓ Allowed: Standard mob farms.\n✕ Not Allowed: Item duplication glitches.', enabled: true, displayOrder: 1, createdAt: new Date().toISOString() },
  ],
  faqs: []
  ,
  paymentMethods: [
    { id: "fampay", name: "Fampay", country: "IN", currency: "INR", type: "qr", enabled: true, displayOrder: 1, accountIdentifier: "test@upi", qrImageUrl: "", instructions: "Scan the QR code with any UPI app to pay." },
    { id: "esewa", name: "eSewa", country: "NP", currency: "NPR", type: "qr", enabled: true, displayOrder: 1, accountIdentifier: "9841234567", instructions: "Send the exact amount to the eSewa ID." }
  ],
  servers: [
    { id: 'survival', name: 'Survival', slug: 'survival', host: 'localhost', port: 25575, rconPassword: '', edition: 'java', enabled: true, createdAt: new Date().toISOString() },
    { id: 'lifesteal', name: 'Lifesteal', slug: 'lifesteal', host: 'localhost', port: 25576, rconPassword: '', edition: 'java', enabled: true, createdAt: new Date().toISOString() }
  ]
};

export const getDb = (): DbSchema => {
  if (!fs.existsSync(DB_FILE)) {
    saveDb(defaultData);
    return defaultData;
  }
  
  let fileContent = '';
  try {
    // Attempt multiple reads in case of momentary file sync truncation
    for (let i = 0; i < 3; i++) {
      fileContent = fs.readFileSync(DB_FILE, 'utf-8');
      if (fileContent.trim() !== '') break;
      // Sleep synchronously (blocking) for a short time if empty
      const start = Date.now();
      while (Date.now() - start < 50) {} 
    }
    
    const data = JSON.parse(fileContent);
    // Ensure new fields exist
    let needsSave = false;
    if (!data.models) { data.models = []; needsSave = true; }
    if (!data.heroSettings) { data.heroSettings = defaultData.heroSettings; needsSave = true; }
    if (!data.auditLogs) { data.auditLogs = []; needsSave = true; }
    if (!data.discordSettings) { data.discordSettings = {}; needsSave = true; }
    if (!data.minecraftSettings) { data.minecraftSettings = {}; needsSave = true; }
    if (!data.staff) { data.staff = []; needsSave = true; }
    if (!data.voteSites) { data.voteSites = []; needsSave = true; }
    if (!data.rules) { data.rules = []; needsSave = true; }
    if (!data.ruleCategories) { data.ruleCategories = []; needsSave = true; }
    if (!data.faqs) { data.faqs = []; needsSave = true; }
    if (!data.paymentMethods) { data.paymentMethods = defaultData.paymentMethods; needsSave = true; }
    if (!data.payments) { data.payments = []; needsSave = true; }
    if (!data.coupons) { data.coupons = []; needsSave = true; }
    if (!data.announcements) { data.announcements = []; needsSave = true; }
    if (!data.servers) {
      data.servers = [
        { id: 'survival', name: 'Survival', slug: 'survival', host: data.minecraftSettings?.rconHost || 'localhost', port: data.minecraftSettings?.rconPort || 25575, rconPassword: data.minecraftSettings?.rconPassword || '', edition: 'java', enabled: data.minecraftSettings?.enabled ?? true, createdAt: new Date().toISOString() },
        { id: 'lifesteal', name: 'Lifesteal', slug: 'lifesteal', host: 'localhost', port: 25576, rconPassword: '', edition: 'java', enabled: true, createdAt: new Date().toISOString() }
      ];
      // Migrate existing products
      if (data.products && Array.isArray(data.products)) {
        data.products.forEach((p: any) => {
          if (!p.serverId) p.serverId = 'survival';
        });
      }
      needsSave = true;
    }
    
    if (needsSave) {
      saveDb(data);
    }
    return data;
  } catch (e) {
    console.error("Failed to parse database.json. Content snippet:", fileContent.substring(0, 100), e);
    // Do not overwrite the file if it's corrupted, just return default in memory to avoid crashing, 
    // but this risks wiping if saveDb is called later.
    // We should backup the corrupted file just in case.
    if (fileContent.trim() !== '') {
      try { fs.writeFileSync(DB_FILE + '.corrupted.' + Date.now(), fileContent); } catch (e2) {}
    }
    return defaultData;
  }
};

export const saveDb = (data: DbSchema) => {
  const tmpFile = DB_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2));
  fs.renameSync(tmpFile, DB_FILE);
};
