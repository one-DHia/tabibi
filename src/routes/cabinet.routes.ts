import { Router, Request, Response } from 'express';
import { cancelAppointmentByDoctor } from '../services/bookingService.js';
import { DEMO_CABINETS, DEMO_PATIENTS } from '../db/demoData.js';

export const cabinetRouter = Router();

cabinetRouter.get('/api/crm/demo', (_req: Request, res: Response) => {
  res.json({
    success: true,
    cabinets: DEMO_CABINETS,
    patients: DEMO_PATIENTS,
  });
});

cabinetRouter.post('/api/cabinet/appointments/:id/cancel', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const success = cancelAppointmentByDoctor(id);

  if (!success) {
    res.status(404).json({ success: false, error: 'Rendez-vous introuvable' });
    return;
  }

  res.json({ success: true, message: 'Rendez-vous annulé et créneau libéré en temps réel' });
});
