import { modelInfo } from './metadata.js';
import { delegate } from './database.js';
function safeSnapshot(value: unknown) { return JSON.parse(JSON.stringify(value, (_key,v) => typeof v === 'bigint' ? String(v) : v)); }
export async function audit(tx: any, model: string, id: string, action: string, before: unknown, after: unknown) {
  const m = modelInfo('AuditLog');
  if (!m) throw new Error('AuditLog model missing');
  const names = new Set(m.fields.map(f => f.name));
  const data: Record<string,unknown> = {};
  const put = (key:string, value:unknown) => { if (names.has(key)) data[key] = value; };
  put('entityType',model); put('entityId',id); put('action',action);
  put('actorType','SYSTEM'); put('actorId','localhost-development');
  put('oldValue',before == null ? undefined : safeSnapshot(before));
  put('newValue',after == null ? undefined : safeSnapshot(after));
  // Fail closed: an incompatible audit schema rolls back the business transaction.
  await delegate(tx,'AuditLog').create({ data });
}
