const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

// Remove old database routes
content = content.replace(/app\.get\('\/api\/admin\/database'[\s\S]*?\}\);/g, '');
content = content.replace(/app\.post\('\/api\/admin\/database\/test'[\s\S]*?\}\);/g, '');
content = content.replace(/app\.put\('\/api\/admin\/database'[\s\S]*?\}\);/g, '');
content = content.replace(/app\.post\('\/api\/admin\/database\/disconnect'[\s\S]*?\}\);/g, '');
content = content.replace(/app\.get\('\/api\/admin\/database\/status'[\s\S]*?\}\);/g, '');

fs.writeFileSync('server.ts', content);
