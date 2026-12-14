import { z } from 'zod';

export const configInput = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url().refine(value => new URL(value).protocol === 'mysql:'),
  DATABASE_TLS: z.enum(['0', '1']).default('0'),
  DATABASE_CA_PEM: z.string().min(1).optional(),
  JWT_SECRET: z.string().min(32),
  ADMIN_EMAIL: z.email().transform(value => value.toLowerCase()).optional(),
  ADMIN_PASSWORD: z.string().min(12).refine(value => Buffer.byteLength(value) <= 72).optional(),
  TRUST_PROXY: z.enum(['0', '1']).default('0'),
}).refine(env => Boolean(env.ADMIN_EMAIL) === Boolean(env.ADMIN_PASSWORD), {
  message: 'Configura las dos variables del administrador o deja ambas sin definir.',
});

export type Config = z.infer<typeof configInput>;
export const CONFIG = Symbol('CONFIG');
