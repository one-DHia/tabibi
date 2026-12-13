-- Doctolib-grade PostgreSQL constraints & least-privilege hardening
-- Apply after `npm run db:push` or `npm run db:migrate`

CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Mathematically prevent overlapping confirmed appointments per practitioner
ALTER TABLE appointments
  DROP CONSTRAINT IF EXISTS no_overlapping_confirmed_appointments;

ALTER TABLE appointments
  ADD CONSTRAINT no_overlapping_confirmed_appointments
  EXCLUDE USING gist (
    practitioner_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  )
  WHERE (status = 'confirmed');

-- 2. Mathematically prevent overlapping active slot locks per practitioner
ALTER TABLE slot_locks
  DROP CONSTRAINT IF EXISTS no_overlapping_slot_locks;

ALTER TABLE slot_locks
  ADD CONSTRAINT no_overlapping_slot_locks
  EXCLUDE USING gist (
    practitioner_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  );

-- 3. Enforce valid time ranges
ALTER TABLE appointments
  DROP CONSTRAINT IF EXISTS chk_appointments_time_order;

ALTER TABLE appointments
  ADD CONSTRAINT chk_appointments_time_order
  CHECK (ends_at > starts_at);

ALTER TABLE slot_locks
  DROP CONSTRAINT IF EXISTS chk_slot_locks_time_order;

ALTER TABLE slot_locks
  ADD CONSTRAINT chk_slot_locks_time_order
  CHECK (ends_at > starts_at);
