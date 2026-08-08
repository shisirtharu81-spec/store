const fs = require('fs');

let content = fs.readFileSync('server/dbConnection.ts', 'utf8');

const mapFn = `(r:any) => {
      const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
      return { 
        ...data, 
        ...r, 
        createdAt: r.created_at ? new Date(r.created_at).toISOString() : data.createdAt, 
        updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : data.updatedAt, 
        processedAt: r.processed_at ? new Date(r.processed_at).toISOString() : data.processedAt,
        status: r.payment_status || r.order_status || data.status
      };
    }`;

// Patch getOrderDb
content = content.replace(
  "return res.rows.length ? { ...res.rows[0].data, ...res.rows[0] } : null;",
  "return res.rows.length ? (" + mapFn + ")(res.rows[0]) : null;"
);
content = content.replace(
  "return rows.length ? { ...rows[0].data, ...rows[0] } : null;",
  "return rows.length ? (" + mapFn + ")(rows[0]) : null;"
);

// Patch getOrdersDbList
content = content.replace(
  "return res.rows.map(r => ({ ...r.data, ...r, created_at: r.created_at?.toISOString(), updated_at: r.updated_at?.toISOString(), processed_at: r.processed_at?.toISOString() }));",
  "return res.rows.map(" + mapFn + ");"
);
content = content.replace(
  "return rows.map((r:any) => ({ ...r.data, ...r, created_at: r.created_at?.toISOString(), updated_at: r.updated_at?.toISOString(), processed_at: r.processed_at?.toISOString() }));",
  "return rows.map(" + mapFn + ");"
);

fs.writeFileSync('server/dbConnection.ts', content);
