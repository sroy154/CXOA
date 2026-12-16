import Fastify from 'fastify';
import { ZodError, z } from 'zod';
import { Prisma } from '@prisma/client';
import { audit } from './audit.js';
import { delegate, type Database } from './database.js';
import { blocked, modelInfo, models, paging, primaryKey, publicModel, writableModel, writeSchema } from './metadata.js';
import { listTasks, taskFiltersSchema } from './task-query.js';
import {
  createPersistedTaskAssistant,
  ConversationNotFoundError,
  type PersistedTaskAssistant,
} from './persisted-task-assistant.js';
import {
  InvalidAssistantAnswerError,
  InvalidModelToolCallError,
  ToolCallLimitError,
  UngroundedAnswerError,
  taskQuestionSchema,
} from './task-assistant.js';
import {
  createOpenAITaskModel,
  OpenAIProviderConfigurationError,
  OpenAIProviderRequestError,
} from './openai-task-model.js';
import { UnknownToolError } from './tool-registry.js';
import { timingSafeEqual } from 'node:crypto';
const ids = z.object({ id:z.string().trim().min(1).max(200).uuid() });
const transientDatabaseCodes = new Set([
  'P1001', 'P1002', 'P1008', 'P1017', 'P2024', 'P2028',
  'ECONNREFUSED', 'ECONNRESET', 'ETIMEDOUT',
  '08000', '08001', '08003', '08004', '08006', '57P01',
]);
function isTransientDatabaseError(error: unknown) {
  const pending: unknown[] = [error];
  const visited = new Set<object>();
  while (pending.length > 0) {
    const current = pending.pop();
    if (!current || typeof current !== 'object' || visited.has(current)) continue;
    visited.add(current);
    const item = current as Record<string, unknown>;
    if (typeof item.code === 'string' && transientDatabaseCodes.has(item.code)) return true;
    if (typeof item.originalCode === 'string' && transientDatabaseCodes.has(item.originalCode)) return true;
    pending.push(item.cause, item.driverAdapterError);
  }
  return false;
}
function validToken(a: string | undefined, b: string) {
  if (!a?.startsWith('Bearer ')) return false;
  const supplied = Buffer.from(a.slice(7)); const expected = Buffer.from(b);
  return supplied.length === expected.length && timingSafeEqual(supplied,expected);
}
export function buildApp(db: Database, token: string, suppliedAssistant?: PersistedTaskAssistant) {
  const app = Fastify({ logger: { redact: ['req.headers.authorization','req.body.password','req.body.apiKey'] }, bodyLimit: 1024*1024 });
  const taskAssistant = suppliedAssistant
    ?? createPersistedTaskAssistant(db, createOpenAITaskModel());
  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof ZodError) return reply.code(400).send({success:false,error:{code:'VALIDATION_ERROR',message:'Request validation failed',details:err.issues.map(x => ({path:x.path.join('.'),message:x.message}))}});
    if (err instanceof ConversationNotFoundError) return reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Conversation was not found or has expired'}});
    if (err instanceof OpenAIProviderConfigurationError) return reply.code(503).send({success:false,error:{code:err.code,message:'AI provider is not configured'}});
    if (err instanceof OpenAIProviderRequestError) {
      const unavailable = err.code === 'AI_PROVIDER_UNAVAILABLE';
      return reply.code(unavailable ? 503 : 502).send({
        success:false,
        error:{code:err.code,message:unavailable?'AI provider is temporarily unavailable':'AI provider could not complete the request'},
      });
    }
    if (
      err instanceof InvalidAssistantAnswerError
      || err instanceof InvalidModelToolCallError
      || err instanceof ToolCallLimitError
      || err instanceof UngroundedAnswerError
      || err instanceof UnknownToolError
    ) return reply.code(502).send({success:false,error:{code:'AI_RESPONSE_INVALID',message:'Assistant response could not be validated'}});
    const p = err as any;
    if (p.code === 'P2002') return reply.code(409).send({success:false,error:{code:'CONFLICT',message:'Unique constraint conflict'}});
    if (p.code === 'P2003') return reply.code(422).send({success:false,error:{code:'INVALID_RELATION',message:'Related record does not exist'}});
    if (p.code === 'P2025') return reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});
    if (p.code === 'INVALID_DATE_RANGE') return reply.code(400).send({success:false,error:{code:'INVALID_DATE_RANGE',message:'End date must not be before start date'}});
    if (isTransientDatabaseError(err)) return reply.code(503).send({success:false,error:{code:'DATABASE_UNAVAILABLE',message:'Database service is temporarily unavailable'}});
    app.log.error({err},'Request failed');
    return reply.code(500).send({success:false,error:{code:'INTERNAL_ERROR',message:'Operation failed'}});
  });
  app.get('/api/v1/health',async () => ({status:'ok',service:'cxoa-backend'}));
  app.get('/api/v1/health/db',async (_req,reply) => {
    try { await db.$queryRaw`SELECT 1`; return {status:'ok',database:'connected'}; }
    catch { return reply.code(503).send({status:'error',database:'unavailable'}); }
  });
  app.post('/api/v1/assistant/tasks/query', async req => {
    const body = z.strictObject({
      question: taskQuestionSchema,
      conversationId: z.string().uuid().optional(),
    }).parse(req.body);
    const data = await taskAssistant.ask(body.question, body.conversationId);
    return { success: true, data };
  });
  app.addHook('preHandler',async (req,reply) => {
    if (req.url.startsWith('/api/v1/health')) return;
    if (!validToken(req.headers.authorization,token)) return reply.code(401).send({success:false,error:{code:'UNAUTHORIZED',message:'Development API token required'}});
  });
  const modelFrom = (raw: unknown) => {
    const name = z.string().parse(raw);
    if (!publicModel(name)) return null;
    return name;
  };
  async function list(model: string, query: unknown) {
    const parsed = paging.parse(query);
    if (model === 'Task') {
      const filters = taskFiltersSchema.parse(query);
      const { rows, total } = await listTasks(db, filters, parsed.limit, parsed.offset);
      return {success:true,data:rows,meta:{total,limit:parsed.limit,offset:parsed.offset}};
    }
    const d = delegate(db,model);
    const key = primaryKey(model);
    const args: Record<string, unknown> = {take:parsed.limit,skip:parsed.offset,orderBy:key ? {[key]:'asc'} : undefined};
    const [rows,total] = await db.$transaction([
      d.findMany(args),
      d.count(model === 'Task' ? {where:args.where} : undefined),
    ]);
    return {success:true,data:rows,meta:{total,limit:parsed.limit,offset:parsed.offset}};
  }
  async function get(model:string,id:string) {
    const key = primaryKey(model); if (!key) return null;
    return delegate(db,model).findUnique({where:{[key]:id}});
  }
  async function create(model:string,body:unknown) {
    const data = writeSchema(model).parse(body);
    if (model === 'PlanningCycle'
      && data.endDate instanceof Date
      && data.startDate instanceof Date
      && data.endDate < data.startDate) {
      throw Object.assign(new Error('End date must not be before start date'), {code:'INVALID_DATE_RANGE'});
    }
    const key = primaryKey(model)!;
    return db.$transaction(async tx => {
      const saved = await delegate(tx,model).create({data});
      await audit(tx,model,String(saved[key]),'CREATED',null,saved);
      return saved;
    });
  }
  async function update(model:string,id:string,body:unknown) {
    const data = writeSchema(model,true).parse(body);
    const key = primaryKey(model)!;
    return db.$transaction(async tx => {
      const d = delegate(tx,model);
      const previous = await d.findUnique({where:{[key]:id}});
      if (!previous) return null;
      if (model === 'PlanningCycle') {
        const startDate = data.startDate instanceof Date ? data.startDate : previous.startDate as Date;
        const endDate = data.endDate instanceof Date ? data.endDate : previous.endDate as Date;
        if (endDate.getTime() < startDate.getTime()) {
          throw Object.assign(new Error('End date must not be before start date'), {code:'INVALID_DATE_RANGE'});
        }
      }
      const saved = await d.update({where:{[key]:id},data});
      await audit(tx,model,id,'UPDATED',previous,saved);
      return saved;
    });
  }
  async function remove(model:string,id:string) {
    const key = primaryKey(model)!;
    return db.$transaction(async tx => {
      const d = delegate(tx,model);
      const previous = await d.findUnique({where:{[key]:id}});
      if (!previous) return null;
      await d.delete({where:{[key]:id}});
      await audit(tx,model,id,'DELETED',previous,null);
      return previous;
    });
  }
  const aliases: Record<string,string> = {cycles:'PlanningCycle',projects:'Project',tasks:'Task'};
  for (const [path,model] of Object.entries(aliases)) {
    app.get(`/api/v1/${path}`,async req => list(model,req.query));
    app.get(`/api/v1/${path}/:id`,async (req,reply) => {const {id}=ids.parse(req.params);const row=await get(model,id);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
    app.post(`/api/v1/${path}`,async (req,reply) => reply.code(201).send({success:true,data:await create(model,req.body)}));
    app.patch(`/api/v1/${path}/:id`,async (req,reply) => {const {id}=ids.parse(req.params);const row=await update(model,id,req.body);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
    app.delete(`/api/v1/${path}/:id`,async (req,reply) => {const {id}=ids.parse(req.params);const row=await remove(model,id);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
  }
  app.get('/api/v1/models',async () => ({success:true,data:[...models.keys()].filter(publicModel).map(name=>({name,writable:writableModel(name),fields:modelInfo(name)?.fields.filter(f=>f.kind==='scalar'||f.kind==='enum').map(f=>({name:f.name,type:f.type,required:f.isRequired}))}))}));
  app.get('/api/v1/records/:model',async (req,reply) => {const model=modelFrom((req.params as any).model);return model?list(model,req.query):reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Model not available'}});});
  app.get('/api/v1/records/:model/:id',async (req,reply) => {const {model:raw,id}=z.object({model:z.string(),id:z.string().uuid()}).parse(req.params);const model=modelFrom(raw);if(!model)return reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Model not available'}});const row=await get(model,id);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
  app.post('/api/v1/records/:model',async (req,reply) => {const model=z.object({model:z.string()}).parse(req.params).model;if(!writableModel(model))return reply.code(403).send({success:false,error:{code:'FORBIDDEN',message:'Model is not writable'}});return reply.code(201).send({success:true,data:await create(model,req.body)});});
  app.patch('/api/v1/records/:model/:id',async (req,reply) => {const {model,id}=z.object({model:z.string(),id:z.string().uuid()}).parse(req.params);if(!writableModel(model))return reply.code(403).send({success:false,error:{code:'FORBIDDEN',message:'Model is not writable'}});const row=await update(model,id,req.body);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
  app.delete('/api/v1/records/:model/:id',async (req,reply) => {const {model,id}=z.object({model:z.string(),id:z.string().uuid()}).parse(req.params);if(!writableModel(model))return reply.code(403).send({success:false,error:{code:'FORBIDDEN',message:'Model is not writable'}});const row=await remove(model,id);return row?{success:true,data:row}:reply.code(404).send({success:false,error:{code:'NOT_FOUND',message:'Record not found'}});});
  app.addHook('onClose',async () => {await db.$disconnect();});
  return app;
}
