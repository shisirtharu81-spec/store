const fs = require('fs');
let content = fs.readFileSync('src/pages/AdminDatabase.tsx', 'utf8');

const additionalState = `
  const [tables, setTables] = useState<string[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({ orders: 0, users: 0, tickets: 0, logs: 0 });
  const [activeTab, setActiveTab] = useState<'tables'|'orders'|'logs'>('tables');
`;

content = content.replace("const [dbType, setDbType] = useState('local');", "const [dbType, setDbType] = useState('local');\n" + additionalState);
fs.writeFileSync('src/pages/AdminDatabase.tsx', content);

let serverContent = fs.readFileSync('server/db.ts', 'utf8');
serverContent = serverContent.replace("export interface DbSchema {", "export interface DbSchema {\n  databaseSettings?: any;");
fs.writeFileSync('server/db.ts', serverContent);
