const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /\/\/ Auth Middleware \(very basic for prototype\)[\s\S]*?res\.status\(401\)\.json\(\{ error: 'Unauthorized' \}\);\n  \}\n\};/g;
content = content.replace(regex, '');

content = content.replace(/\/\/ Admin Settings Token \(hardcoded for demo\)/g, '');
content = content.replace(/const adminToken = process\.env\.ADMIN_TOKEN \|\| 'admin-secret-token-123';/g, '');

const correctAuth = `// Admin Settings Token
const adminToken = process.env.ADMIN_TOKEN || 'admin-secret-token-123';

// Auth Middleware (very basic for prototype)
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1] === adminToken) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};`;

content = content.replace('// DATABASE CONNECTION API', correctAuth + '\n\n// DATABASE CONNECTION API');

fs.writeFileSync('server.ts', content);
