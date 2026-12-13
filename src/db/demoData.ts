export interface DemoCabinetSummary {
  id: string;
  slug: string;
  name: string;
  specialty: string;
  city: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  breakStart: string;
  breakEnd: string;
  slotDurationMinutes: number;
  practitioners: { fullName: string; specialty: string; email: string }[];
  appointmentTypes: {
    nameFr: string;
    nameAr: string;
    nameEn: string;
    durationMinutes: number;
  }[];
}

export interface DemoPatient {
  fullName: string;
  whatsappE164: string;
  preferredLang: 'fr' | 'ar' | 'en';
  noShowCount: number;
}

export const DEMO_CABINETS: DemoCabinetSummary[] = [
  {
    id: 'cab-el-chifa',
    slug: 'cabinet-el-chifa',
    name: 'Cabinet Médical El Chifa',
    specialty: 'Médecine Générale & Cardiologie',
    city: 'Alger',
    address: '12 Rue Didouche Mourad, Alger Centre',
    phone: '0550 12 34 56',
    openTime: '08:30',
    closeTime: '16:30',
    breakStart: '12:00',
    breakEnd: '13:00',
    slotDurationMinutes: 30,
    practitioners: [
      { fullName: 'Dr. Karim Benali', specialty: 'Médecine Générale', email: 'dr.benali@tabibi.dz' },
      { fullName: 'Dr. Nadia Mansouri', specialty: 'Cardiologie', email: 'dr.mansouri@tabibi.dz' },
    ],
    appointmentTypes: [
      { nameFr: 'Consultation Générale', nameAr: 'استشارة عامة', nameEn: 'General Consultation', durationMinutes: 20 },
      { nameFr: 'Bilan Cardiologique + ECG', nameAr: 'فحص القلب وتخطيطه', nameEn: 'Cardiology Checkup + ECG', durationMinutes: 45 },
      { nameFr: 'Suivi & Renouvellement', nameAr: 'متابعة وتجديد الوصفة', nameEn: 'Follow-up & Renewal', durationMinutes: 15 },
    ],
  },
  {
    id: 'cab-el-amal',
    slug: 'clinique-el-amal',
    name: 'Clinique Dentaire El Amal',
    specialty: 'Chirurgie Dentaire & Implantologie',
    city: 'Oran',
    address: '45 Boulevard de la Soummam, Oran',
    phone: '0661 48 92 10',
    openTime: '09:00',
    closeTime: '17:00',
    breakStart: '12:30',
    breakEnd: '13:30',
    slotDurationMinutes: 30,
    practitioners: [
      { fullName: 'Dr. Yacine Khelifi', specialty: 'Chirurgie Dentaire', email: 'dr.khelifi@tabibi.dz' },
    ],
    appointmentTypes: [
      { nameFr: 'Détartrage & Bilan', nameAr: 'تنظيف وفحص الأسنان', nameEn: 'Scaling & Checkup', durationMinutes: 30 },
      { nameFr: 'Soin Carie / Urgence', nameAr: 'علاج التسوس / طوارئ', nameEn: 'Cavity Care / Urgent', durationMinutes: 45 },
    ],
  },
  {
    id: 'cab-nour',
    slug: 'cabinet-nour-pediatrie',
    name: 'Cabinet Pédiatrique Nour',
    specialty: 'Pédiatrie & Néonatologie',
    city: 'Constantine',
    address: '8 Avenue Aouati Mostefa, Constantine',
    phone: '0770 33 19 84',
    openTime: '08:00',
    closeTime: '16:00',
    breakStart: '12:00',
    breakEnd: '13:00',
    slotDurationMinutes: 20,
    practitioners: [
      { fullName: 'Dr. Amira Boudiaf', specialty: 'Pédiatrie', email: 'dr.boudiaf@tabibi.dz' },
    ],
    appointmentTypes: [
      { nameFr: 'Consultation Pédiatrique', nameAr: 'استشارة طب الأطفال', nameEn: 'Pediatric Consultation', durationMinutes: 20 },
      { nameFr: 'Vaccination & Suivi Croissance', nameAr: 'التلقيح ومتابعة النمو', nameEn: 'Vaccination & Growth', durationMinutes: 30 },
    ],
  },
];

export const DEMO_PATIENTS: DemoPatient[] = [
  { fullName: 'Mohamed Amine Zerrouki', whatsappE164: '+213551234567', preferredLang: 'fr', noShowCount: 0 },
  { fullName: 'Fatima Zohra Belkacem', whatsappE164: '+213662345678', preferredLang: 'ar', noShowCount: 0 },
  { fullName: 'Sofiane Haddad', whatsappE164: '+213773456789', preferredLang: 'fr', noShowCount: 1 },
  { fullName: 'Meriem Chaabane', whatsappE164: '+213554567890', preferredLang: 'ar', noShowCount: 0 },
  { fullName: 'Walid Touati', whatsappE164: '+213665678901', preferredLang: 'en', noShowCount: 0 },
  { fullName: 'Yasmine Djelloul', whatsappE164: '+213776789012', preferredLang: 'fr', noShowCount: 0 },
];
