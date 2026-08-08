const fs = require('fs');
let content = fs.readFileSync('src/pages/Home.tsx', 'utf8');

content = content.replace(
  "console.error('Failed to fetch server status');",
  "// console.error('Failed to fetch server status');"
);

fs.writeFileSync('src/pages/Home.tsx', content);
