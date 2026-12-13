import { drizzle, PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { ENV } from '../config/env.js';
import * as schema from './schema/index.js';

export type TabibiDb = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  pgClient?: ReturnType<typeof postgres>;
  db?: TabibiDb;
};

function createPgClient() {
  return postgres(ENV.DATABASE_URL, {
    max: ENV.NODE_ENV === 'production' ? 10 : 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // Compatible with PgBouncer / serverless transaction pooling
    connection: {
      TimeZone: 'UTC',
      statement_timeout: 5000, // 5s defensive timeout
      lock_timeout: 2000, // 2s lock timeout
    },
  });
}

export const pgClient = globalForDb.pgClient ?? createPgClient();
export const db: TabibiDb = globalForDb.db ?? drizzle(pgClient, { schema });

if (ENV.NODE_ENV !== 'production') {
  globalForDb.pgClient = pgClient;
  globalForDb.db = db;
}
