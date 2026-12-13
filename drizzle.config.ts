import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgresql://tabibi:tabibi_dev_change_me@127.0.0.1:5432/tabibi',
  },
  strict: true,
  verbose: true,
});
