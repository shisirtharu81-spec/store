const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// import AdminDatabase
content = content.replace(
  "import { AdminAnnouncements } from './AdminAnnouncements';", 
  "import { AdminAnnouncements } from './AdminAnnouncements';\nimport { AdminDatabase } from './AdminDatabase';"
);

// Add to Sidebar
content = content.replace(
  "{ name: 'Settings', path: '/admin/settings', icon: SettingsIcon },",
  "{ name: 'Database', path: '/admin/database', icon: Server },\n  { name: 'Settings', path: '/admin/settings', icon: SettingsIcon },"
);

// Add Route
content = content.replace(
  "<Route path=\"/settings\" element={<AdminSettings token={token} />} />",
  "<Route path=\"/settings\" element={<AdminSettings token={token} />} />\n              <Route path=\"/database\" element={<AdminDatabase token={token} />} />"
);

fs.writeFileSync('src/pages/Admin.tsx', content);
