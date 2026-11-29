import { drizzle } from 'drizzle-orm/sqlite-proxy';
import * as schema from './schema';

const D1_QUERY_URL = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/d1/database/${process.env.DB_D1_ID}/query`;

export const db = drizzle(
  async (sql, params, method) => {
    const response = await fetch(D1_QUERY_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.DB_D1_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sql, params }),
      cache: 'no-store',
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.errors?.[0]?.message || 'Cloudflare D1 query failed');
    }

    const result = data.result[0];
    const rows = (result.results ?? []).map((row: Record<string, unknown>) => Object.values(row));

    return method === 'get' ? { rows: rows[0] ?? [] } : { rows };
  },
  { schema }
);
