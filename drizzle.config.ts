import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './src/lib/db',
  schema: './src/lib/db/schema/index.ts',
  dialect: 'sqlite',
  driver: 'd1-http',
  dbCredentials: {
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
    databaseId: process.env.DB_D1_ID!,
    token: process.env.DB_D1_TOKEN!,
  },
});
