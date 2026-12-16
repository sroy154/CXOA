import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';
loadEnv({ path: resolve(process.cwd(), '../.env'), override: false, quiet: true });
const schema = z.object({ DATABASE_URL: z.string().min(1), HOST: z.literal('127.0.0.1').default('127.0.0.1'), PORT: z.coerce.number().int().min(1).max(65535).default(3000), DEV_API_TOKEN: z.string().min(24) });
export function getConfig() { return schema.parse(process.env); }
