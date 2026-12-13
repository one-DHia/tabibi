import {
  pgTable,
  uuid,
  varchar,
  smallint,
  integer,
  boolean,
  time,
  date,
  timestamp,
  uniqueIndex,
  index,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './auth.js';
import { practitionerRoleEnum } from './enums.js';

export const cabinets = pgTable('cabinets', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  name: varchar('name', { length: 180 }).notNull(),
  specialty: varchar('specialty', { length: 160 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  address: varchar('address', { length: 300 }).notNull(),
  phone: varchar('phone', { length: 32 }).notNull(),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  timezone: varchar('timezone', { length: 64 }).default('Africa/Algiers').notNull(),
  version: integer('version').default(1).notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const practitioners = pgTable(
  'practitioners',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cabinetId: uuid('cabinet_id')
      .notNull()
      .references(() => cabinets.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    fullName: varchar('full_name', { length: 160 }).notNull(),
    specialty: varchar('specialty', { length: 160 }).notNull(),
    role: practitionerRoleEnum('role').default('doctor').notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_practitioners_cabinet').on(table.cabinetId),
    index('idx_practitioners_user').on(table.userId),
  ]
);

export const appointmentTypes = pgTable(
  'appointment_types',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cabinetId: uuid('cabinet_id')
      .notNull()
      .references(() => cabinets.id, { onDelete: 'cascade' }),
    nameFr: varchar('name_fr', { length: 140 }).notNull(),
    nameAr: varchar('name_ar', { length: 140 }).notNull(),
    nameEn: varchar('name_en', { length: 140 }).notNull(),
    durationMinutes: smallint('duration_minutes').default(30).notNull(),
    bufferMinutes: smallint('buffer_minutes').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (table) => [
    index('idx_appt_types_cabinet').on(table.cabinetId),
    check('chk_duration_minutes', sql`${table.durationMinutes} BETWEEN 5 AND 180`),
    check('chk_buffer_minutes', sql`${table.bufferMinutes} BETWEEN 0 AND 60`),
  ]
);

export const schedules = pgTable(
  'schedules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    practitionerId: uuid('practitioner_id')
      .notNull()
      .references(() => practitioners.id, { onDelete: 'cascade' }),
    dayOfWeek: smallint('day_of_week').notNull(), // 0 = Sunday .. 6 = Saturday
    isOpen: boolean('is_open').default(true).notNull(),
    openTime: time('open_time').notNull(),
    closeTime: time('close_time').notNull(),
    breakStart: time('break_start'),
    breakEnd: time('break_end'),
  },
  (table) => [
    uniqueIndex('uq_schedules_practitioner_day').on(table.practitionerId, table.dayOfWeek),
    check('chk_day_of_week', sql`${table.dayOfWeek} BETWEEN 0 AND 6`),
    check('chk_open_before_close', sql`${table.openTime} < ${table.closeTime}`),
  ]
);

export const scheduleExceptions = pgTable(
  'schedule_exceptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    practitionerId: uuid('practitioner_id')
      .notNull()
      .references(() => practitioners.id, { onDelete: 'cascade' }),
    exceptionDate: date('exception_date').notNull(),
    isClosed: boolean('is_closed').default(true).notNull(),
    openTime: time('open_time'),
    closeTime: time('close_time'),
    reason: varchar('reason', { length: 200 }),
  },
  (table) => [
    uniqueIndex('uq_schedule_exceptions_practitioner_date').on(
      table.practitionerId,
      table.exceptionDate
    ),
  ]
);
