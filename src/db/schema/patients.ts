import {
  pgTable,
  uuid,
  varchar,
  smallint,
  boolean,
  date,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { practitioners } from './cabinets.js';
import { supportedLangEnum, waitlistStatusEnum } from './enums.js';

export const patients = pgTable(
  'patients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: varchar('full_name', { length: 160 }).notNull(),
    whatsappE164: varchar('whatsapp_e164', { length: 24 }).notNull().unique(),
    preferredLang: supportedLangEnum('preferred_lang').default('fr').notNull(),
    noShowCount: smallint('no_show_count').default(0).notNull(),
    isBlocked: boolean('is_blocked').default(false).notNull(),
    consentGivenAt: timestamp('consent_given_at', { withTimezone: true }).defaultNow().notNull(),
    anonymizedAt: timestamp('anonymized_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('idx_patients_whatsapp').on(table.whatsappE164)]
);

export const waitlistEntries = pgTable(
  'waitlist_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    practitionerId: uuid('practitioner_id')
      .notNull()
      .references(() => practitioners.id, { onDelete: 'cascade' }),
    patientId: uuid('patient_id')
      .notNull()
      .references(() => patients.id, { onDelete: 'cascade' }),
    desiredDate: date('desired_date').notNull(),
    status: waitlistStatusEnum('status').default('waiting').notNull(),
    notifiedAt: timestamp('notified_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('idx_waitlist_practitioner_date_status').on(
      table.practitionerId,
      table.desiredDate,
      table.status
    ),
  ]
);
