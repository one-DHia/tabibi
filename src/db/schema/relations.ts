import { relations } from 'drizzle-orm';
import { users, accounts, sessions } from './auth.js';
import {
  cabinets,
  practitioners,
  appointmentTypes,
  schedules,
  scheduleExceptions,
} from './cabinets.js';
import { patients, waitlistEntries } from './patients.js';
import { appointments, slotLocks } from './appointments.js';
import { outboxEvents } from './reliability.js';
import { auditLogs } from './audit.js';

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  practitioners: many(practitioners),
  auditLogs: many(auditLogs),
}));

export const cabinetsRelations = relations(cabinets, ({ many }) => ({
  practitioners: many(practitioners),
  appointmentTypes: many(appointmentTypes),
  appointments: many(appointments),
  auditLogs: many(auditLogs),
}));

export const practitionersRelations = relations(practitioners, ({ one, many }) => ({
  cabinet: one(cabinets, { fields: [practitioners.cabinetId], references: [cabinets.id] }),
  user: one(users, { fields: [practitioners.userId], references: [users.id] }),
  schedules: many(schedules),
  scheduleExceptions: many(scheduleExceptions),
  appointments: many(appointments),
  slotLocks: many(slotLocks),
  waitlistEntries: many(waitlistEntries),
}));

export const patientsRelations = relations(patients, ({ many }) => ({
  appointments: many(appointments),
  waitlistEntries: many(waitlistEntries),
}));

export const appointmentsRelations = relations(appointments, ({ one, many }) => ({
  cabinet: one(cabinets, { fields: [appointments.cabinetId], references: [cabinets.id] }),
  practitioner: one(practitioners, {
    fields: [appointments.practitionerId],
    references: [practitioners.id],
  }),
  appointmentType: one(appointmentTypes, {
    fields: [appointments.appointmentTypeId],
    references: [appointmentTypes.id],
  }),
  patient: one(patients, { fields: [appointments.patientId], references: [patients.id] }),
  outboxEvents: many(outboxEvents),
}));
