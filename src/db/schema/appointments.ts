import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { cabinets, practitioners, appointmentTypes } from './cabinets.js';
import { patients } from './patients.js';
import { appointmentStatusEnum } from './enums.js';

export const appointments = pgTable(
  'appointments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cabinetId: uuid('cabinet_id')
      .notNull()
      .references(() => cabinets.id, { onDelete: 'restrict' }),
    practitionerId: uuid('practitioner_id')
      .notNull()
      .references(() => practitioners.id, { onDelete: 'restrict' }),
    appointmentTypeId: uuid('appointment_type_id')
      .notNull()
      .references(() => appointmentTypes.id, { onDelete: 'restrict' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'restrict' }),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    status: appointmentStatusEnum('status').default('confirmed').notNull(),
    // SHA-256 hash of the single-use WhatsApp tracking token (never stored raw)
    secureTokenHash: varchar('secure_token_hash', { length: 64 }).notNull().unique(),
    deviceId: varchar('device_id', { length: 128 }).notNull(),
    version: integer('version').default(1).notNull(), // Optimistic locking
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    cancelReason: varchar('cancel_reason', { length: 240 }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_appointments_practitioner_starts').on(
      table.practitionerId,
      table.startsAt,
      table.status
    ),
    index('idx_appointments_cabinet_starts').on(table.cabinetId, table.startsAt),
    index('idx_appointments_patient').on(table.patientId),
  ]
);

export const slotLocks = pgTable(
  'slot_locks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    practitionerId: uuid('practitioner_id')
      .notNull()
      .references(() => practitioners.id, { onDelete: 'cascade' }),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    deviceId: varchar('device_id', { length: 128 }).notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_slot_locks_practitioner_starts').on(table.practitionerId, table.startsAt),
    index('idx_slot_locks_expires').on(table.expiresAt),
  ]
);
