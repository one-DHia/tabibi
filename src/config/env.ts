import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  APP_URL: z.string().default('http://localhost:3000'),
  DATABASE_URL: z
    .string()
    .default('postgresql://tabibi:tabibi_dev_change_me@127.0.0.1:5432/tabibi'),
  AUTH_SECRET: z.string().default('dev-auth-secret-change-in-production'),
  CRON_SECRET: z.string().default('dev-cron-secret-change-in-production'),
  LOCK_DURATION_MINUTES: z.coerce.number().default(15),
  RATE_LIMIT_IP_MAX: z.coerce.number().default(2),
  RATE_LIMIT_IP_WINDOW_HOURS: z.coerce.number().default(2),
});

export const ENV = envSchema.parse({
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  APP_URL: process.env.APP_URL,
  DATABASE_URL: process.env.DATABASE_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  CRON_SECRET: process.env.CRON_SECRET,
  LOCK_DURATION_MINUTES: process.env.LOCK_DURATION_MINUTES,
  RATE_LIMIT_IP_MAX: process.env.RATE_LIMIT_IP_MAX,
  RATE_LIMIT_IP_WINDOW_HOURS: process.env.RATE_LIMIT_IP_WINDOW_HOURS,
});
