import * as z from 'zod';

const ConfigSchema = z
  .object({
    DATABASE_URL: z.url(),
    PORT: z.coerce.number().int().min(0).default(3000),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    CORS_ALLOWED_ORIGINS: z
      .string()
      .default('')
      .transform((value) =>
        value
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  })
  .refine((config) => config.NODE_ENV !== 'production' || config.CORS_ALLOWED_ORIGINS.length > 0, {
    path: ['CORS_ALLOWED_ORIGINS'],
    message: 'CORS_ALLOWED_ORIGINS is required in production',
  });

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  return ConfigSchema.parse(env);
}
