import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
export function createDatabase(url: string) {
  const adapter = new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter, log: ['error'] });
}
export type Database = ReturnType<typeof createDatabase>;
export function delegate(db: any, model: string): any { return db[model[0].toLowerCase() + model.slice(1)]; }
