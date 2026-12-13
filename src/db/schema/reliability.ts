import {
  pgTable,
  uuid,
  varchar,
  smallint,
  text,
  jsonb,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { appointments } from './appointments.js';
import { outboxEventTypeEnum, outboxStatusEnum } from './enums.js';

// Transactional Outbox for zero-loss WhatsApp confirmations & reminders
export const outboxEvents = pgTable(
  'outbox_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    appointmentId: uuid('appointment_id').references(() => appointments.id, {
      onDelete: 'cascade',
    }),
    eventType: outboxEventTypeEnum('event_type').notNull(),
    payload: jsonb('payload').notNull(),
    status: outboxStatusEnum('status').default('pending').notNull(),
    retryCount: smallint('retry_count').default(0).notNull(),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }).defaultNow().notNull(),
    processedAt: timestamp('processed_at', { withTimezone: true }),
    lastError: text('last_error'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_outbox_pending_schedule').on(table.status, table.scheduledFor),
    index('idx_outbox_appointment').on(table.appointmentId),
  ]
);

// Idempotency keys to prevent duplicate bookings on network retries
export const idempotencyKeys = pgTable(
  'idempotency_keys',
  {
    key: varchar('key', { length: 128 }).primaryKey(),
    requestHash: varchar('request_hash', { length: 64 }).notNull(),
    responseBody: jsonb('response_body').notNull(),
    statusCode: smallint('status_code').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_idempotency_expires').on(table.expiresAt)]
);

// Persistent PostgreSQL rate limiting (IP + device_id) for serverless safety
export const rateLimitLogs = pgTable(
  'rate_limit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ipAddress: varchar('ip_address', { length: 64 }).notNull(),
    deviceId: varchar('device_id', { length: 128 }),
    action: varchar('action', { length: 48 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_rate_limit_ip_created').on(table.ipAddress, table.createdAt),
    index('idx_rate_limit_device_expires').on(table.deviceId, table.expiresAt),
    index('idx_rate_limit_expires').on(table.expiresAt),
  ]
);
