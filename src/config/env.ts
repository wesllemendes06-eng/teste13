import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(3001),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  RCON_ENCRYPTION_KEY: z.string().min(1),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  STEAM_RETURN_URL: z.string().url().optional(),
  STEAM_REALM: z.string().url().optional(),
  STEAM_CLIENT_ID: z.string().optional(),
  STEAM_CLIENT_SECRET: z.string().optional(),
  PUBLIC_BASE_URL: z.string().url().optional(),
});

export const env = envSchema.parse(process.env);
