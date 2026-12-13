import { SupportedLanguage } from '../../types/i18n.types.js';
import { dictionaries } from '../../i18n/index.js';

interface PublicCabinet {
  slug: string;
  name: string;
  specialty: string;
  city: string;
  address: string;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
}

const FALLBACK_CABINETS: PublicCabinet[] = [
  {
    slug: 'cabinet-el-chifa',
    name: 'Cabinet Médical El Chifa',
    specialty: 'Médecine Générale & Cardiologie',
    city: 'Alger',
    address: '12 Rue Didouche Mourad, Alger Centre',
    openTime: '08:30',
    closeTime: '16:30',
    slotDurationMinutes: 30,
  },
  {
    slug: 'clinique-el-amal',
    name: 'Clinique Dentaire El Amal',
    specialty: 'Chirurgie Dentaire & Implantologie',
    city: 'Oran',
    address: '45 Boulevard de la Soummam, Oran',
    openTime: '09:00',
    closeTime: '17:00',
    slotDurationMinutes: 30,
  },
  {
    slug: 'cabinet-nour-pediatrie',
    name: 'Cabinet Pédiatrique Nour',
    specialty: 'Pédiatrie & Néonatologie',
    city: 'Constantine',
    address: '8 Avenue Aouati Mostefa, Constantine',
    openTime: '08:00',
    closeTime: '16:00',
    slotDurationMinutes: 20,
  },
];

let currentLang: SupportedLanguage = 'fr';
let loadedCabinets: PublicCabinet[] = FALLBACK_CABINETS;

const SVG_PIN = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const SVG_CLOCK = `<svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;
const SVG_STETHOSCOPE = `<svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>`;
const SVG_ARROW = `<svg class="icon-xs rtl-flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

function renderDemoCabinets(cabinets: PublicCabinet[]): void {
  const grid = document.getElementById('demo-cabinets-grid');
  if (!grid) return;

  const ctaLabel = dictionaries[currentLang].home.demo_book_cta;
  grid.innerHTML = cabinets
    .map(
      (cab) => `
      <a href="/${encodeURIComponent(cab.slug)}" class="cabinet-card">
        <div class="cabinet-card-top">
          <span class="cabinet-avatar">${SVG_STETHOSCOPE}</span>
          <span class="cabinet-city-pill">${cab.city}</span>
        </div>
        <h3>${cab.name}</h3>
        <p class="cabinet-specialty">${cab.specialty}</p>
        <div class="cabinet-meta">
          <span>${SVG_PIN} ${cab.address}</span>
          <span>${SVG_CLOCK} ${cab.openTime} – ${cab.closeTime} • ${cab.slotDurationMinutes} min</span>
        </div>
        <div class="cabinet-cta">
          <span>${ctaLabel}</span>
          ${SVG_ARROW}
        </div>
      </a>`
    )
    .join('');
}

function applyTranslations(lang: SupportedLanguage): void {
  currentLang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const dict = dictionaries[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    const parts = key.split('.');
    let val: unknown = dict;
    for (const part of parts) {
      val = (val as Record<string, unknown>)?.[part];
    }
    if (typeof val === 'string') (el as HTMLElement).innerText = val;
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
  });

  renderDemoCabinets(loadedCabinets);
}

async function fetchDemoCabinets(): Promise<void> {
  try {
    const res = await fetch('/api/cabinets');
    if (!res.ok) return;
    const data = await res.json();
    if (data.success && Array.isArray(data.cabinets) && data.cabinets.length > 0) {
      loadedCabinets = data.cabinets;
      renderDemoCabinets(loadedCabinets);
    }
  } catch {
    // Keep fallback cabinets when offline
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang') as SupportedLanguage;
      applyTranslations(lang);
    });
  });

  applyTranslations('fr');
  fetchDemoCabinets();
});
