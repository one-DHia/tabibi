# Tabibi (طبيبي)

**Tabibi** is a full-stack medical appointment booking and clinic management platform built with TypeScript, Express, Supabase, and WhatsApp automation (`@open-wa/wa-automate`). It provides real-time slot generation with temporary reservation locks, automated 24h and 2h WhatsApp reminders, and full trilingual support (**French, Arabic with RTL, and English**).

## Features

- **Smart Slot Engine (`slotEngine.ts`)**: Generates available appointment slots per clinic schedule and applies configurable temporary reservation locks (default: 15 minutes) to prevent double-booking.
- **Public Booking & Appointment Management**: Patients can browse clinics, book appointments, and manage bookings via secure tokens without friction.
- **Clinic Dashboard**: Practitioners and medical staff can view schedules and manage or cancel appointments in real time.
- **Automated WhatsApp Notifications**: Integrated with `@open-wa/wa-automate` (`openwaService.ts`) and a background scheduler (`reminderScheduler.ts`) for trilingual booking confirmations and 24h/2h reminders.
- **Trilingual i18n**: Strongly typed translations in French, Arabic (full RTL), and English (`src/i18n/`), plus matching trilingual Supabase Auth HTML email templates (`supabase/`).
- **Abuse Protection**: Hybrid rate limiting (per-device and per-IP sliding window) and strict Zod validation for environment variables.
- **Algeria Timezone Precision**: Date and slot calculations locked to `Africa/Algiers` (`UTC+1`).

## Tech Stack

- **Backend**: Node.js, TypeScript 5.8 (strict mode, `NodeNext`), Express 4, Zod
- **Database & Auth**: Supabase (PostgreSQL)
- **Messaging**: `@open-wa/wa-automate`, WebSockets (`ws`)
- **Frontend**: Modular TypeScript, HTML, and CSS client views (`home`, `booking`, `appointment`, `auth`, `dashboard`, `legal`)
- **Deployment**: Ready for Node.js hosting / Vercel (`vercel.json`)

## Project Structure

```text
tabibi/
├── package.json
├── tsconfig.json
├── vercel.json
├── supabase/                    # Trilingual Supabase Auth HTML email templates
└── src/
    ├── server.ts                # Express server & client view routing
    ├── config/
    │   ├── env.ts               # Zod-validated environment config
    │   └── rateLimit.ts         # Hybrid device + IP rate limiter
    ├── database/
    │   ├── schema.sql           # PostgreSQL schema (4 tables + indexes)
    │   └── supabase.ts          # Typed Supabase client
    ├── i18n/                    # Typed FR / AR / EN dictionaries
    ├── routes/
    │   ├── auth.routes.ts       # Authentication endpoints
    │   ├── booking.routes.ts    # Public clinic, slot, lock & booking API
    │   └── cabinet.routes.ts    # Clinic management API
    ├── services/
    │   ├── slotEngine.ts        # Slot generation & 15-min lock engine
    │   ├── bookingService.ts    # Booking lifecycle & secure tokens
    │   ├── openwaService.ts     # WhatsApp message formatting & delivery
    │   └── reminderScheduler.ts # Automated 24h & 2h reminder worker
    ├── types/                   # Shared TypeScript contracts
    ├── utils/date.ts            # Africa/Algiers timezone helpers
    └── client/                  # Multi-page frontend views
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- A [Supabase](https://supabase.com/) project initialized with `src/database/schema.sql`

### Installation

```bash
git clone https://github.com/one-DHia/tabibi.git
cd tabibi
npm install
```

### Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
APP_URL=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
LOCK_DURATION_MINUTES=15
RATE_LIMIT_IP_MAX=2
RATE_LIMIT_IP_WINDOW_HOURS=2
```

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run the server in watch mode with `tsx` |
| `npm run check` | Type-check the codebase (`tsc --noEmit`) |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Start the compiled server (`node --experimental-websocket dist/server.js`) |

## Supabase Email Templates

Custom trilingual (FR / AR / EN) HTML email templates for signup confirmation, password reset, magic links, user invitations, and email changes are provided in `supabase/`. See [supabase/README.md](supabase/README.md) for setup instructions.
