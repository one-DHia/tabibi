import { pgEnum } from 'drizzle-orm/pg-core';

export const practitionerRoleEnum = pgEnum('practitioner_role', [
  'owner',
  'doctor',
  'secretary',
]);

export const appointmentStatusEnum = pgEnum('appointment_status', [
  'confirmed',
  'cancelled',
  'completed',
  'no_show',
]);

export const waitlistStatusEnum = pgEnum('waitlist_status', [
  'waiting',
  'notified',
  'booked',
  'expired',
]);

export const outboxEventTypeEnum = pgEnum('outbox_event_type', [
  'whatsapp_confirmation',
  'whatsapp_reminder_24h',
  'whatsapp_reminder_2h',
  'whatsapp_cancellation',
  'whatsapp_waitlist_alert',
]);

export const outboxStatusEnum = pgEnum('outbox_status', [
  'pending',
  'processing',
  'sent',
  'failed',
]);

export const supportedLangEnum = pgEnum('supported_lang', ['fr', 'ar', 'en']);
