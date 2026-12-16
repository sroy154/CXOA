import { Prisma } from '@prisma/client';
import { z } from 'zod';
export const models = new Map(Prisma.dmmf.datamodel.models.map(m => [m.name, m]));
const enumDefinitions: Record<string,string[]> = {
  WorkStatus:['DRAFT','PLANNED','ACTIVE','IN_PROGRESS','BLOCKED','COMPLETED','CANCELLED'],
  PriorityLevel:['LOW','MEDIUM','HIGH','CRITICAL'],
  Health:['GREEN','AMBER','RED','UNKNOWN'],
  ApprovalStatus:['NOT_REQUIRED','PENDING','APPROVED','REJECTED'],
  RecordSource:['MANUAL','IMPORT','GRAPH','AI_SUGGESTED'],
};
const enums = new Map<string,string[]>([
  ...Object.entries(enumDefinitions),
  ...Prisma.dmmf.datamodel.enums.map(e => [
    e.name,
    e.values.map(v => typeof v === 'string' ? v : v.name),
  ] as [string,string[]]),
]);
export const blocked = new Set(['AuditLog','ToolExecution','Conversation','Message','Memory','KnowledgeDocument','KnowledgeChunk','ExternalItem','SyncState','JournalEntry']);
export const readonly = new Set(['KPI','FinancialRecord','FundingAssessment','BusinessDecision']);
export function modelInfo(name: string) { return models.get(name); }
export function publicModel(name: string) { return models.has(name) && !blocked.has(name); }
export function writableModel(name: string) { return publicModel(name) && !readonly.has(name); }
export function primaryKey(name: string): string | undefined {
  const model = modelInfo(name);
  if (!model) return undefined;
  return model.fields.find(f => f.isId && f.kind === 'scalar')?.name
    ?? model.fields.find(f => f.name === 'id' && f.kind === 'scalar')?.name;
}
export function scalarSchema(field: any): z.ZodTypeAny {
  let base: z.ZodTypeAny;
  if (field.kind === 'enum') {
    const values = enums.get(field.type);
    base = values?.length ? z.enum(values as [string, ...string[]]) : z.never();
  } else if (field.type === 'String') base = z.string().max(100000);
  else if (field.type === 'Boolean') base = z.boolean();
  else if (field.type === 'Int' || field.type === 'BigInt') base = z.number().int().safe();
  else if (field.type === 'Float' || field.type === 'Decimal') base = z.union([z.number().finite(), z.string().regex(/^-?\d+(\.\d+)?$/)]);
  else if (field.type === 'DateTime') base = z.iso.datetime({ offset: true }).or(z.iso.date()).transform(v => new Date(v));
  else if (field.type === 'Json') base = z.json();
  else base = z.never();
  if (field.isList) base = z.array(base).max(100);
  if (!field.isRequired) base = base.nullable();
  return base;
}
export function writeSchema(name: string, partial = false) {
  const model = modelInfo(name);
  if (!model || !writableModel(name)) throw new Error('Unsupported writable model');
  const shape: Record<string,z.ZodTypeAny> = {};
  for (const f of model.fields) {
    if (f.kind !== 'scalar' && f.kind !== 'enum') continue;
    if (f.isId || f.isReadOnly || f.isUpdatedAt || ['createdAt','updatedAt','deletedAt'].includes(f.name)) continue;
    const hasDefault = f.default !== undefined && f.default !== null;
    let fieldSchema = scalarSchema(f);
    if (f.type === 'String' && (f.name === 'name' || f.name === 'title')) {
      fieldSchema = z.string().trim().min(1).max(100000);
    }
    if (f.isRequired && !hasDefault && !partial) shape[f.name] = fieldSchema;
    else shape[f.name] = fieldSchema.optional();
  }
  const schema = z.strictObject(shape);
  return partial ? schema.partial().refine(x => Object.keys(x).length > 0, 'At least one field is required') : schema;
}
export const paging = z.object({limit:z.coerce.number().int().min(1).max(100).default(20),offset:z.coerce.number().int().min(0).max(1000000).default(0)});
