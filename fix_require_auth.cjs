const fs = require('fs');
let content = fs.readFileSync('server.ts', 'utf8');

const regex = /const requireAuth = \(req: express\.Request, res: express\.Response, next: express\.NextFunction\) => \{[\s\S]*?res\.status\(401\)\.json\(\{ error: 'Unauthorized' \}\);\n  \}\n\};/g;
content = content.replace(regex, '');

const requireAuthCode = `// Admin Settings Token (hardcoded for demo)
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

const insertPoint = `// DATABASE CONNECTION API`;
content = content.replace(insertPoint, requireAuthCode + '\n\n' + insertPoint);

// Remove the old adminToken definition further down if it exists
content = content.replace("const adminToken = process.env.ADMIN_TOKEN || 'admin-secret-token-123';", "");

fs.writeFileSync('server.ts', content);
