import { Router, Request, Response } from 'express';
import { lockSlotForPatient, createAppointment, getAppointmentByToken } from '../services/bookingService.js';
import { generateDailySlots } from '../services/slotEngine.js';
import { checkIpRateLimit } from '../config/rateLimit.js';
import { isAppointmentPast } from '../utils/date.js';
import { t } from '../i18n/index.js';
import { SupportedLanguage } from '../types/i18n.types.js';
import { DEMO_CABINETS, DemoCabinetSummary } from '../db/demoData.js';

export const bookingRouter = Router();

function findCabinetBySlug(slug: string): DemoCabinetSummary {
  return DEMO_CABINETS.find((c) => c.slug === slug) ?? DEMO_CABINETS[0];
}

bookingRouter.get('/api/cabinets', (_req: Request, res: Response) => {
  res.json({ success: true, cabinets: DEMO_CABINETS });
});

bookingRouter.get('/api/cabinet/:slug', (req: Request, res: Response) => {
  const cabinet = findCabinetBySlug(String(req.params.slug));
  res.json({ success: true, cabinet });
});

bookingRouter.get('/api/cabinet/:slug/slots', (req: Request, res: Response) => {
  const cabinet = findCabinetBySlug(String(req.params.slug));
  const deviceId = (req.query.deviceId as string) || '';
  const slots = generateDailySlots({
    openTime: cabinet.openTime,
    closeTime: cabinet.closeTime,
    slotDurationMinutes: cabinet.slotDurationMinutes,
    breakStart: cabinet.breakStart,
    breakEnd: cabinet.breakEnd,
    bookedTimes: new Set(),
    lockedSlots: new Map(),
    currentDeviceId: deviceId,
  });

  res.json({ success: true, slots });
});

bookingRouter.post('/api/cabinet/:slug/lock', (req: Request, res: Response) => {
  const slug = String(req.params.slug);
  const { date, time, deviceId } = req.body;
  if (!date || !time || !deviceId) {
    res.status(400).json({ success: false, error: 'Paramètres manquants' });
    return;
  }

  const result = lockSlotForPatient({ cabinetSlug: slug, date, time, deviceId });
  res.json(result);
});

bookingRouter.post('/api/cabinet/:slug/book', async (req: Request, res: Response) => {
  const slug = String(req.params.slug);
  const cabinet = findCabinetBySlug(slug);
  const ip = req.ip || req.socket.remoteAddress || '127.0.0.1';

  if (!checkIpRateLimit(ip)) {
    res.status(429).json({ success: false, error: 'rate_limit_ip' });
    return;
  }

  const { date, time, patientName, patientWhatsapp, deviceId } = req.body;
  if (!date || !time || !patientName || !patientWhatsapp || !deviceId) {
    res.status(400).json({ success: false, error: 'Champs obligatoires manquants' });
    return;
  }

  const result = await createAppointment(
    { cabinetSlug: slug, date, time, patientName, patientWhatsapp, deviceId },
    ip,
    { name: cabinet.name, address: cabinet.address, phone: cabinet.phone }
  );

  res.json(result);
});

bookingRouter.get('/api/appointment/:token', (req: Request, res: Response) => {
  const token = String(req.params.token);
  const appt = getAppointmentByToken(token);
  const lang = (req.query.lang as SupportedLanguage) || 'fr';

  if (!appt) {
    res.status(404).json({ success: false, error: t('booking.link_expired_title', lang) });
    return;
  }

  // Token expires if appointment is in the past
  if (isAppointmentPast(appt.appointmentDate, appt.appointmentTime)) {
    res.status(410).json({
      success: false,
      expired: true,
      title: t('booking.link_expired_title', lang),
      message: t('booking.link_expired_message', lang),
    });
    return;
  }

  res.json({ success: true, appointment: appt });
});
