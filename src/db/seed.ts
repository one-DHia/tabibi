import 'dotenv/config';
import crypto from 'crypto';
import { db, pgClient } from './index.js';
import {
  users,
  cabinets,
  practitioners,
  appointmentTypes,
  schedules,
  scheduleExceptions,
  patients,
  appointments,
  waitlistEntries,
  outboxEvents,
  auditLogs,
} from './schema/index.js';
import { DEMO_CABINETS, DEMO_PATIENTS } from './demoData.js';

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function futureSlot(daysAhead: number, hour: number, minute: number, durationMin: number) {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() + daysAhead);
  start.setUTCHours(hour - 1, minute, 0, 0); // Africa/Algiers is UTC+1
  const end = new Date(start.getTime() + durationMin * 60_000);
  return { start, end };
}

async function seed() {
  console.log('[Seed] Insertion des cabinets, praticiens, patients et rendez-vous exemples...');

  // 1. Seed patients
  const seededPatients = await db
    .insert(patients)
    .values(
      DEMO_PATIENTS.map((p) => ({
        fullName: p.fullName,
        whatsappE164: p.whatsappE164,
        preferredLang: p.preferredLang,
        noShowCount: p.noShowCount,
      }))
    )
    .onConflictDoNothing({ target: patients.whatsappE164 })
    .returning();

  const allPatients = seededPatients.length > 0 ? seededPatients : await db.select().from(patients);

  // 2. Seed cabinets, practitioners, appointment types & weekly schedules
  for (let i = 0; i < DEMO_CABINETS.length; i++) {
    const cab = DEMO_CABINETS[i];

    const [createdCabinet] = await db
      .insert(cabinets)
      .values({
        slug: cab.slug,
        name: cab.name,
        specialty: cab.specialty,
        city: cab.city,
        address: cab.address,
        phone: cab.phone,
        timezone: 'Africa/Algiers',
      })
      .onConflictDoNothing({ target: cabinets.slug })
      .returning();

    if (!createdCabinet) continue;

    // Seed appointment types
    const createdTypes = await db
      .insert(appointmentTypes)
      .values(
        cab.appointmentTypes.map((t) => ({
          cabinetId: createdCabinet.id,
          nameFr: t.nameFr,
          nameAr: t.nameAr,
          nameEn: t.nameEn,
          durationMinutes: t.durationMinutes,
          bufferMinutes: 5,
        }))
      )
      .returning();

    // Seed practitioners & Auth.js user accounts
    const createdPractitioners = [];
    for (let pIdx = 0; pIdx < cab.practitioners.length; pIdx++) {
      const p = cab.practitioners[pIdx];
      const [user] = await db
        .insert(users)
        .values({
          name: p.fullName,
          email: p.email,
          emailVerified: new Date(),
          // Demo-only placeholder hash; replace with Argon2id in Auth.js credentials flow
          passwordHash: hashToken(`demo-password-${p.email}`),
        })
        .onConflictDoNothing({ target: users.email })
        .returning();

      const [practitioner] = await db
        .insert(practitioners)
        .values({
          cabinetId: createdCabinet.id,
          userId: user?.id ?? null,
          fullName: p.fullName,
          specialty: p.specialty,
          role: pIdx === 0 ? 'owner' : 'doctor',
        })
        .returning();

      createdPractitioners.push(practitioner);

      // Weekly schedule: Sun (0) to Thu (4) + Sat (6), Friday (5) closed
      const weeklyRows = [0, 1, 2, 3, 4, 5, 6].map((day) => ({
        practitionerId: practitioner.id,
        dayOfWeek: day,
        isOpen: day !== 5,
        openTime: cab.openTime,
        closeTime: day === 6 ? '13:00' : cab.closeTime,
        breakStart: day === 6 ? null : cab.breakStart,
        breakEnd: day === 6 ? null : cab.breakEnd,
      }));
      await db.insert(schedules).values(weeklyRows).onConflictDoNothing();

      // Sample holiday exception (May 1st)
      await db
        .insert(scheduleExceptions)
        .values({
          practitionerId: practitioner.id,
          exceptionDate: '2026-05-01',
          isClosed: true,
          reason: 'Fête du Travail (Jour férié)',
        })
        .onConflictDoNothing();
    }

    // Seed sample confirmed appointments + outbox events + waitlist
    const primaryPractitioner = createdPractitioners[0];
    const primaryType = createdTypes[0];
    const patientA = allPatients[(i * 2) % allPatients.length];
    const patientB = allPatients[(i * 2 + 1) % allPatients.length];

    if (primaryPractitioner && primaryType && patientA) {
      const { start, end } = futureSlot(2, 9 + i, 30, primaryType.durationMinutes);
      const rawToken = crypto.randomBytes(32).toString('hex');

      const [appt] = await db
        .insert(appointments)
        .values({
          cabinetId: createdCabinet.id,
          practitionerId: primaryPractitioner.id,
          appointmentTypeId: primaryType.id,
          patientId: patientA.id,
          startsAt: start,
          endsAt: end,
          status: 'confirmed',
          secureTokenHash: hashToken(rawToken),
          deviceId: `seed-device-${i + 1}`,
        })
        .returning();

      if (appt) {
        await db.insert(outboxEvents).values([
          {
            appointmentId: appt.id,
            eventType: 'whatsapp_reminder_24h',
            payload: { whatsapp: patientA.whatsappE164, lang: patientA.preferredLang },
            scheduledFor: new Date(start.getTime() - 24 * 60 * 60_000),
          },
          {
            appointmentId: appt.id,
            eventType: 'whatsapp_reminder_2h',
            payload: { whatsapp: patientA.whatsappE164, lang: patientA.preferredLang },
            scheduledFor: new Date(start.getTime() - 2 * 60 * 60_000),
          },
        ]);

        await db.insert(auditLogs).values({
          cabinetId: createdCabinet.id,
          action: 'seed.appointment_created',
          targetTable: 'appointments',
          targetId: appt.id,
          metadata: { slug: cab.slug, patient: patientA.fullName },
        });
      }

      if (patientB) {
        await db.insert(waitlistEntries).values({
          practitionerId: primaryPractitioner.id,
          patientId: patientB.id,
          desiredDate: start.toISOString().slice(0, 10),
          status: 'waiting',
        });
      }
    }
  }

  console.log(
    `[Seed] Terminé : ${DEMO_CABINETS.length} cabinets et ${DEMO_PATIENTS.length} patients exemples prêts.`
  );
}

seed()
  .catch((err) => {
    console.error('[Seed Error]', err);
    process.exit(1);
  })
  .finally(async () => {
    await pgClient.end();
  });
