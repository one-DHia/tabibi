import { pgTable, uuid, varchar, jsonb, timestamp, index } from 'drizzle-orm/pg-core';
import { users } from './auth.js';
import { cabinets } from './cabinets.js';

// Append-only audit log for Algerian Law 18-07 traceability
export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorUserId: uuid('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    cabinetId: uuid('cabinet_id').references(() => cabinets.id, { onDelete: 'set null' }),
    action: varchar('action', { length: 80 }).notNull(),
    targetTable: varchar('target_table', { length: 64 }).notNull(),
    targetId: uuid('target_id'),
    ipAddress: varchar('ip_address', { length: 64 }),
    metadata: jsonb('metadata'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_audit_cabinet_created').on(table.cabinetId, table.createdAt),
    index('idx_audit_actor_created').on(table.actorUserId, table.createdAt),
  ]
);
