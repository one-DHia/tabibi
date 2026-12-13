import { initForceInputs } from '../utils/inputGuards.js';

type OrgMode = 'individual' | 'shared' | 'hospital';

interface DemoCabinet {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  city: string;
  address: string;
  phone: string;
  practitioners: { fullName: string; specialty: string; email: string }[];
  appointmentTypes: { nameFr: string; durationMinutes: number }[];
}

interface CrmPatient {
  fullName: string;
  whatsappE164: string;
  preferredLang: 'fr' | 'ar' | 'en';
  noShowCount: number;
  isBlocked?: boolean;
}

interface CrmAppointment {
  id: string;
  cabinetSlug: string;
  time: string;
  duration: number;
  patientName: string;
  whatsapp: string;
  practitioner: string;
  roomOrService: string;
  motif: string;
  priority: 'normal' | 'priority' | 'urgent';
  checkedIn: boolean;
  status: 'confirmed' | 'completed' | 'cancelled' | 'no_show';
}

interface WaitlistRow {
  id: string;
  cabinetSlug: string;
  patientName: string;
  whatsapp: string;
  desiredDate: string;
  practitioner: string;
  status: 'waiting' | 'notified';
}

interface OutboxRow {
  id: string;
  eventType: string;
  target: string;
  status: 'sent' | 'pending';
  time: string;
}

interface AuditRow {
  id: string;
  action: string;
  detail: string;
  time: string;
}

const SVG_WA = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
const SVG_SHIELD = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
const SVG_DOOR = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg>`;

const ORG_CONFIG: Record<
  OrgMode,
  {
    badge: string;
    deskTitle: string;
    deskSub: string;
    assignCol: string;
    targetLabel: string;
    resources: string[];
  }
> = {
  individual: {
    badge: 'Cabinet Individuel',
    deskTitle: 'Poste Secrétaire — Cabinet Individuel',
    deskSub: 'Accueil direct, pointage salle d’attente et prise de RDV téléphonique pour le médecin.',
    assignCol: 'Médecin',
    targetLabel: 'Médecin',
    resources: ['Box Consultation 1 (Libre)', 'Salle d’attente principale'],
  },
  shared: {
    badge: 'Cabinet Partagé (Groupe)',
    deskTitle: 'Poste Secrétaire — Cabinet Partagé Multi-Médecins',
    deskSub: 'Dispatch multi-praticiens et attribution des salles de consultation en temps réel.',
    assignCol: 'Médecin & Salle',
    targetLabel: 'Médecin / Salle',
    resources: ['Salle 1 • Dr. Karim Benali', 'Salle 2 • Dr. Nadia Mansouri', 'Salle ECG partagée'],
  },
  hospital: {
    badge: 'CRM Hôpital / Clinique',
    deskTitle: 'Poste Secrétaire — Admission & Triage Hôpital',
    deskSub: 'Orientation multi-services (Urgences, Cardiologie, Pédiatrie, Radiologie) avec niveau de priorité.',
    assignCol: 'Service & Triage',
    targetLabel: 'Service Hospitalier',
    resources: ['Urgences • Box A', 'Cardiologie • Étage 2', 'Pédiatrie • Aile B', 'Imagerie / Radio'],
  },
};

let cabinets: DemoCabinet[] = [];
let patients: CrmPatient[] = [];
let activeSlug = 'cabinet-el-chifa';
let orgMode: OrgMode = (localStorage.getItem('tabibi_org_mode') as OrgMode) || 'individual';
let statusFilter = 'all';

const appointments: CrmAppointment[] = [
  { id: 'rdv-1', cabinetSlug: 'cabinet-el-chifa', time: '09:00', duration: 20, patientName: 'Mohamed Amine Zerrouki', whatsapp: '+213551234567', practitioner: 'Dr. Karim Benali', roomOrService: 'Salle 1 • Cardiologie', motif: 'Consultation Générale', priority: 'normal', checkedIn: true, status: 'confirmed' },
  { id: 'rdv-2', cabinetSlug: 'cabinet-el-chifa', time: '09:30', duration: 45, patientName: 'Fatima Zohra Belkacem', whatsapp: '+213662345678', practitioner: 'Dr. Nadia Mansouri', roomOrService: 'Salle 2 • Cardiologie', motif: 'Bilan Cardiologique + ECG', priority: 'priority', checkedIn: false, status: 'confirmed' },
  { id: 'rdv-3', cabinetSlug: 'cabinet-el-chifa', time: '10:30', duration: 15, patientName: 'Sofiane Haddad', whatsapp: '+213773456789', practitioner: 'Dr. Karim Benali', roomOrService: 'Urgences • Box A', motif: 'Suivi & Renouvellement', priority: 'urgent', checkedIn: false, status: 'no_show' },
  { id: 'rdv-4', cabinetSlug: 'clinique-el-amal', time: '09:30', duration: 30, patientName: 'Meriem Chaabane', whatsapp: '+213554567890', practitioner: 'Dr. Yacine Khelifi', roomOrService: 'Fauteuil 1 • Dentaire', motif: 'Détartrage & Bilan', priority: 'normal', checkedIn: true, status: 'confirmed' },
  { id: 'rdv-5', cabinetSlug: 'clinique-el-amal', time: '11:00', duration: 45, patientName: 'Walid Touati', whatsapp: '+213665678901', practitioner: 'Dr. Yacine Khelifi', roomOrService: 'Fauteuil 2 • Chirurgie', motif: 'Soin Carie / Urgence', priority: 'urgent', checkedIn: false, status: 'completed' },
  { id: 'rdv-6', cabinetSlug: 'cabinet-nour-pediatrie', time: '08:40', duration: 20, patientName: 'Yasmine Djelloul', whatsapp: '+213776789012', practitioner: 'Dr. Amira Boudiaf', roomOrService: 'Pédiatrie • Aile B', motif: 'Consultation Pédiatrique', priority: 'priority', checkedIn: true, status: 'confirmed' },
];

const waitlist: WaitlistRow[] = [
  { id: 'wl-1', cabinetSlug: 'cabinet-el-chifa', patientName: 'Walid Touati', whatsapp: '+213665678901', desiredDate: 'Demain', practitioner: 'Dr. Nadia Mansouri', status: 'waiting' },
  { id: 'wl-2', cabinetSlug: 'clinique-el-amal', patientName: 'Mohamed Amine Zerrouki', whatsapp: '+213551234567', desiredDate: 'Demain', practitioner: 'Dr. Yacine Khelifi', status: 'waiting' },
  { id: 'wl-3', cabinetSlug: 'cabinet-nour-pediatrie', patientName: 'Fatima Zohra Belkacem', whatsapp: '+213662345678', desiredDate: 'Après-demain', practitioner: 'Dr. Amira Boudiaf', status: 'waiting' },
];

const outbox: OutboxRow[] = [
  { id: 'ob-1', eventType: 'whatsapp_confirmation', target: '+213551234567', status: 'sent', time: '08:15' },
  { id: 'ob-2', eventType: 'whatsapp_reminder_24h', target: '+213662345678', status: 'sent', time: '08:30' },
  { id: 'ob-3', eventType: 'whatsapp_reminder_2h', target: '+213554567890', status: 'pending', time: 'Planifié' },
];

const auditLogs: AuditRow[] = [
  { id: 'au-1', action: 'appointment.confirmed', detail: 'Mohamed Amine Zerrouki — 09:00 (El Chifa)', time: '08:15' },
  { id: 'au-2', action: 'secretary.patient_checked_in', detail: 'Arrivée enregistrée en salle d’attente', time: '08:52' },
  { id: 'au-3', action: 'patient.consent_recorded', detail: 'Consentement Loi 18-07 horodaté', time: '08:14' },
];

function nowTime(): string {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function logAudit(action: string, detail: string): void {
  auditLogs.unshift({ id: `au-${Date.now()}`, action, detail, time: nowTime() });
}

function statusLabel(status: CrmAppointment['status']): string {
  const map: Record<CrmAppointment['status'], string> = {
    confirmed: 'Confirmé',
    completed: 'Terminé',
    cancelled: 'Annulé',
    no_show: 'No-show',
  };
  return map[status];
}

function getActiveCabinet(): DemoCabinet | undefined {
  return cabinets.find((c) => c.slug === activeSlug) ?? cabinets[0];
}

function renderAll(): void {
  const cab = getActiveCabinet();
  const cfg = ORG_CONFIG[orgMode];

  document.getElementById('orgModeBadge')!.textContent = cfg.badge;
  document.getElementById('secDeskTitle')!.textContent = cfg.deskTitle;
  document.getElementById('secDeskSub')!.textContent = cfg.deskSub;
  document.getElementById('secAssignCol')!.textContent = cfg.assignCol;
  document.getElementById('secTargetLabel')!.textContent = cfg.targetLabel;
  document.getElementById('hospitalTriageRow')!.hidden = orgMode !== 'hospital';

  document.getElementById('secResourcesStrip')!.innerHTML = cfg.resources
    .map((r) => `<span class="resource-chip">${SVG_DOOR} ${r}</span>`)
    .join('');

  const targetSelect = document.getElementById('secTargetSelect') as HTMLSelectElement;
  targetSelect.innerHTML = cfg.resources.map((r) => `<option value="${r}">${r}</option>`).join('');

  if (cab) {
    document.getElementById('crmCabinetTitle')!.textContent =
      orgMode === 'hospital' ? `CHU / Clinique — ${cab.city}` : cab.name;
    document.getElementById('crmCabinetMeta')!.textContent = `${cab.specialty} • ${cab.address}`;
    (document.getElementById('publicPageLink') as HTMLAnchorElement).href = `/${cab.slug}`;

    const motifSelect = document.getElementById('inputMotif') as HTMLSelectElement;
    motifSelect.innerHTML = cab.appointmentTypes
      .map((t) => `<option value="${t.nameFr}|${t.durationMinutes}">${t.nameFr} (${t.durationMinutes} min)</option>`)
      .join('');
  }

  const cabAppts = appointments.filter((a) => a.cabinetSlug === activeSlug);
  const cabWait = waitlist.filter((w) => w.cabinetSlug === activeSlug);

  document.getElementById('kpiConfirmed')!.textContent = String(
    cabAppts.filter((a) => a.status === 'confirmed').length
  );
  document.getElementById('kpiCheckedIn')!.textContent = String(
    cabAppts.filter((a) => a.status === 'confirmed' && a.checkedIn).length
  );
  document.getElementById('kpiWaitlist')!.textContent = String(
    cabWait.filter((w) => w.status === 'waiting').length
  );
  document.getElementById('kpiOutbox')!.textContent = String(outbox.length);

  renderSecretaryQueue(cabAppts);
  renderAgenda(cabAppts);
  renderPatients();
  renderWaitlist(cabWait);
  renderSecurityFeeds();
}

function renderSecretaryQueue(cabAppts: CrmAppointment[]): void {
  const tbody = document.getElementById('secretaryQueueBody')!;
  const active = cabAppts.filter((a) => a.status === 'confirmed');

  tbody.innerHTML = active
    .map((a) => {
      const assignText =
        orgMode === 'individual'
          ? a.practitioner
          : orgMode === 'shared'
            ? `${a.practitioner} — ${a.roomOrService}`
            : `${a.roomOrService}`;

      const triageBadge =
        orgMode === 'hospital' && a.priority !== 'normal'
          ? `<span class="badge badge-${a.priority}">${a.priority === 'urgent' ? 'Urgent' : 'Prioritaire'}</span>`
          : '';

      return `
        <tr>
          <td><span class="time-pill">${a.time}</span></td>
          <td><strong>${a.patientName}</strong><br><small style="color:#64748B">${a.whatsapp}</small></td>
          <td><div>${assignText}</div>${triageBadge}</td>
          <td><span class="badge ${a.checkedIn ? 'badge-checked_in' : 'badge-waiting'}">${a.checkedIn ? 'En salle d’attente' : 'Attendu'}</span></td>
          <td>
            <button class="btn-xs ${a.checkedIn ? 'btn-success' : ''}" data-checkin="${a.id}" type="button">
              ${a.checkedIn ? 'Entrer en box' : 'Pointer arrivée'}
            </button>
          </td>
        </tr>`;
    })
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('button[data-checkin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = appointments.find((x) => x.id === btn.dataset.checkin);
      if (!target) return;
      if (!target.checkedIn) {
        target.checkedIn = true;
        logAudit('secretary.checked_in', `${target.patientName} arrivé en salle d’attente`);
      } else {
        target.status = 'completed';
        logAudit('secretary.completed', `${target.patientName} passé en consultation`);
      }
      renderAll();
    });
  });
}

function renderAgenda(cabAppts: CrmAppointment[]): void {
  const tbody = document.getElementById('agendaTableBody')!;
  const filtered =
    statusFilter === 'all' ? cabAppts : cabAppts.filter((a) => a.status === statusFilter);

  tbody.innerHTML = filtered
    .map(
      (a) => `
      <tr>
        <td><span class="time-pill">${a.time} (${a.duration}m)</span></td>
        <td><strong>${a.patientName}</strong></td>
        <td><div>${a.practitioner}</div><small style="color:#64748B">${a.motif}</small></td>
        <td><a class="wa-link" href="https://wa.me/${a.whatsapp.replace(/[^0-9]/g, '')}" target="_blank">${SVG_WA} ${a.whatsapp}</a></td>
        <td><span class="badge badge-${a.status}">${statusLabel(a.status)}</span></td>
        <td>
          <div class="action-group">
            ${a.status === 'confirmed' ? `
              <button class="btn-xs btn-success" data-act="complete" data-id="${a.id}" type="button">Terminer</button>
              <button class="btn-xs btn-warn" data-act="no_show" data-id="${a.id}" type="button">No-show</button>
              <button class="btn-xs btn-danger" data-act="cancel" data-id="${a.id}" type="button">Annuler</button>
            ` : '<span style="color:#94A3B8">—</span>'}
          </div>
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('button[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = appointments.find((x) => x.id === btn.dataset.id);
      if (!target) return;
      const act = btn.dataset.act;
      if (act === 'complete') target.status = 'completed';
      if (act === 'no_show') target.status = 'no_show';
      if (act === 'cancel') target.status = 'cancelled';
      logAudit(`appointment.${target.status}`, `${target.patientName} (${target.time})`);
      renderAll();
    });
  });
}

function renderPatients(): void {
  const query = ((document.getElementById('patientSearchInput') as HTMLInputElement)?.value || '').toLowerCase();
  const tbody = document.getElementById('patientsTableBody')!;
  const list = patients.filter(
    (p) => p.fullName.toLowerCase().includes(query) || p.whatsappE164.includes(query)
  );

  tbody.innerHTML = list
    .map(
      (p) => `
      <tr>
        <td><strong>${p.fullName}</strong></td>
        <td><a class="wa-link" href="https://wa.me/${p.whatsappE164.replace('+', '')}" target="_blank">${SVG_WA} ${p.whatsappE164}</a></td>
        <td><span class="time-pill">${p.preferredLang.toUpperCase()}</span></td>
        <td>${p.noShowCount}</td>
        <td><span class="badge badge-confirmed">${SVG_SHIELD} Loi 18-07</span></td>
        <td>
          <button class="btn-xs ${p.isBlocked ? 'btn-success' : 'btn-danger'}" data-toggle-block="${p.whatsappE164}" type="button">
            ${p.isBlocked ? 'Débloquer' : 'Restreindre'}
          </button>
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('button[data-toggle-block]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = patients.find((x) => x.whatsappE164 === btn.dataset.toggleBlock);
      if (!p) return;
      p.isBlocked = !p.isBlocked;
      logAudit(p.isBlocked ? 'patient.restricted' : 'patient.unblocked', p.fullName);
      renderAll();
    });
  });
}

function renderWaitlist(rows: WaitlistRow[]): void {
  const tbody = document.getElementById('waitlistTableBody')!;
  tbody.innerHTML = rows
    .map(
      (w) => `
      <tr>
        <td><strong>${w.patientName}</strong><br><small style="color:#64748B">${w.whatsapp}</small></td>
        <td>${w.desiredDate}</td>
        <td>${w.practitioner}</td>
        <td><span class="badge badge-${w.status}">${w.status === 'waiting' ? 'En attente' : 'Notifié'}</span></td>
        <td>
          ${w.status === 'waiting'
            ? `<button class="btn-xs btn-success" data-notify="${w.id}" type="button">Notifier WhatsApp</button>`
            : '<span style="color:#94A3B8">Alerte envoyée</span>'}
        </td>
      </tr>`
    )
    .join('');

  tbody.querySelectorAll<HTMLButtonElement>('button[data-notify]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = waitlist.find((x) => x.id === btn.dataset.notify);
      if (!w) return;
      w.status = 'notified';
      outbox.unshift({
        id: `ob-${Date.now()}`,
        eventType: 'whatsapp_waitlist_alert',
        target: w.whatsapp,
        status: 'sent',
        time: nowTime(),
      });
      logAudit('waitlist.notified', `${w.patientName} notifié par WhatsApp`);
      renderAll();
    });
  });
}

function renderSecurityFeeds(): void {
  document.getElementById('outboxList')!.innerHTML = outbox
    .map(
      (o) => `
      <li class="feed-item">
        <div><strong>${o.eventType}</strong><span class="feed-meta">${o.target} • ${o.time}</span></div>
        <span class="badge badge-${o.status}">${o.status === 'sent' ? 'Envoyé' : 'En attente'}</span>
      </li>`
    )
    .join('');

  document.getElementById('auditList')!.innerHTML = auditLogs
    .map(
      (a) => `
      <li class="feed-item">
        <div><strong>${a.action}</strong><span class="feed-meta">${a.detail}</span></div>
        <span class="time-pill">${a.time}</span>
      </li>`
    )
    .join('');
}

function switchView(view: string): void {
  ['secretary', 'agenda', 'patients', 'waitlist', 'security'].forEach((v) => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.hidden = v !== view;
  });
  document.querySelectorAll<HTMLButtonElement>('.nav-item[data-view]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
}

async function init(): Promise<void> {
  initForceInputs(document);

  try {
    const res = await fetch('/api/crm/demo');
    const data = await res.json();
    if (data.success) {
      cabinets = data.cabinets;
      patients = data.patients;
    }
  } catch {
    // Offline fallback handled gracefully
  }

  const orgSelect = document.getElementById('orgModeSwitcher') as HTMLSelectElement;
  orgSelect.value = orgMode;
  orgSelect.addEventListener('change', () => {
    orgMode = orgSelect.value as OrgMode;
    localStorage.setItem('tabibi_org_mode', orgMode);
    logAudit('org.mode_switched', ORG_CONFIG[orgMode].badge);
    renderAll();
  });

  const select = document.getElementById('cabinetSelect') as HTMLSelectElement;
  select.innerHTML = cabinets
    .map((c) => `<option value="${c.slug}">${c.name} (${c.city})</option>`)
    .join('');

  select.addEventListener('change', () => {
    activeSlug = select.value;
    renderAll();
  });

  document.querySelectorAll<HTMLButtonElement>('.nav-item[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view || 'secretary'));
  });

  document.querySelectorAll<HTMLButtonElement>('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.status || 'all';
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderAll();
    });
  });

  document.getElementById('patientSearchInput')?.addEventListener('input', renderPatients);

  // Secretary quick-booking form (strict text-only + phone inputs)
  document.getElementById('secQuickForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cab = getActiveCabinet();
    const name = (document.getElementById('secPatientName') as HTMLInputElement).value.trim();
    const phone = (document.getElementById('secPatientPhone') as HTMLInputElement).value.trim();
    const time = (document.getElementById('secTime') as HTMLInputElement).value;
    const target = (document.getElementById('secTargetSelect') as HTMLSelectElement).value;
    const priority = (document.getElementById('secPrioritySelect') as HTMLSelectElement)
      .value as CrmAppointment['priority'];

    appointments.unshift({
      id: `rdv-${Date.now()}`,
      cabinetSlug: activeSlug,
      time,
      duration: 30,
      patientName: name,
      whatsapp: phone,
      practitioner: cab?.practitioners[0]?.fullName || 'Praticien',
      roomOrService: target,
      motif: orgMode === 'hospital' ? `Admission (${target})` : 'Accueil Secrétariat',
      priority: orgMode === 'hospital' ? priority : 'normal',
      checkedIn: true,
      status: 'confirmed',
    });

    outbox.unshift({
      id: `ob-${Date.now()}`,
      eventType: 'whatsapp_confirmation',
      target: phone,
      status: 'sent',
      time: nowTime(),
    });
    logAudit('secretary.quick_booking', `${name} — ${time} (${target})`);
    (document.getElementById('secQuickForm') as HTMLFormElement).reset();
    renderAll();
  });

  // Modal: Nouveau RDV
  const modal = document.getElementById('newApptModal')!;
  const closeModal = () => { modal.hidden = true; };
  document.getElementById('btnNewAppointment')?.addEventListener('click', () => { modal.hidden = false; });
  document.getElementById('btnCloseModal')?.addEventListener('click', closeModal);
  document.getElementById('btnCancelModal')?.addEventListener('click', closeModal);

  document.getElementById('newApptForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const cab = getActiveCabinet();
    const name = (document.getElementById('inputPatientName') as HTMLInputElement).value.trim();
    const phone = (document.getElementById('inputPatientPhone') as HTMLInputElement).value.trim();
    const time = (document.getElementById('inputTime') as HTMLInputElement).value;
    const [motif, durStr] = (document.getElementById('inputMotif') as HTMLSelectElement).value.split('|');

    appointments.unshift({
      id: `rdv-${Date.now()}`,
      cabinetSlug: activeSlug,
      time,
      duration: Number(durStr) || 30,
      patientName: name,
      whatsapp: phone,
      practitioner: cab?.practitioners[0]?.fullName || 'Praticien',
      roomOrService: ORG_CONFIG[orgMode].resources[0],
      motif: motif || 'Consultation',
      priority: 'normal',
      checkedIn: false,
      status: 'confirmed',
    });

    outbox.unshift({
      id: `ob-${Date.now()}`,
      eventType: 'whatsapp_confirmation',
      target: phone,
      status: 'sent',
      time: nowTime(),
    });
    logAudit('appointment.created', `${name} — ${time} (${motif})`);
    (document.getElementById('newApptForm') as HTMLFormElement).reset();
    closeModal();
    renderAll();
  });

  renderAll();
}

document.addEventListener('DOMContentLoaded', init);
