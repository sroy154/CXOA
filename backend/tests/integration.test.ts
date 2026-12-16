import { test, before, after, beforeEach } from 'node:test';
import { strict as assert } from 'node:assert';
import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { buildApp } from '../src/app.js';
import { createDatabase } from '../src/database.js';
import {
  CONVERSATION_RETENTION_DAYS,
  createPersistedTaskAssistant,
} from '../src/persisted-task-assistant.js';
import { listAssistantTasks } from '../src/task-query.js';
import { InvalidModelToolCallError, type TaskAnswerModel } from '../src/task-assistant.js';
import { LIST_TASKS_TOOL } from '../src/tool-registry.js';

loadEnv({ path: resolve(process.cwd(), '.env.test'), quiet: true });
loadEnv({ path: resolve(process.cwd(), '../.env.test'), quiet: true });

const token = '123456789012345678901234';
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
let db: ReturnType<typeof createDatabase> | undefined;
let app: ReturnType<typeof buildApp> | undefined;

const testAssistantModel: TaskAnswerModel<string> = {
  planTaskLookup: async () => ({
    kind: 'tool_calls',
    context: 'dedicated database test',
    calls: [{
      name: LIST_TASKS_TOOL,
      callId: 'api-persisted-call',
      arguments: { status: 'BLOCKED' },
    }],
  }),
  answerTaskLookup: async (_question, _context, _callId, result) => ({
    status: 'answered',
    answer: `${result.totalMatched} blocked Task found.`,
    sources: result.rows.map(row => ({ taskId: row.id, fields: ['status'] })),
  }),
};

before(async () => {
  if (!testDatabaseUrl) return;
  db = createDatabase(testDatabaseUrl);
  app = buildApp(db, token, createPersistedTaskAssistant(db, testAssistantModel));
});

beforeEach(async () => {
  if (!db) return;
  await db.toolExecution.deleteMany();
  await db.conversation.deleteMany();
  await db.auditLog.deleteMany();
  await db.task.deleteMany();
  await db.project.deleteMany();
  await db.planningCycle.deleteMany();
});

after(async () => {
  if (app) await app.close();
});

test('database health uses the dedicated test database', { skip: !testDatabaseUrl }, async () => {
  const response = await app!.inject({ method: 'GET', url: '/api/v1/health/db' });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().database, 'connected');
});

test('PlanningCycle create is transactional and audited', { skip: !testDatabaseUrl }, async () => {
  const response = await app!.inject({
    method: 'POST',
    url: '/api/v1/cycles',
    headers: { authorization: `Bearer ${token}` },
    payload: {
      name: 'Test Execution Cycle',
      startDate: '2027-01-01',
      endDate: '2027-03-31',
    },
  });
  assert.equal(response.statusCode, 201);
  const cycle = response.json().data;
  assert.equal(cycle.name, 'Test Execution Cycle');
  assert.equal(await db!.planningCycle.count(), 1);
  assert.equal(await db!.auditLog.count(), 1);
  const audit = await db!.auditLog.findFirst();
  assert.equal(audit?.entityType, 'PlanningCycle');
  assert.equal(audit?.entityId, cycle.id);
  assert.equal(audit?.action, 'CREATED');
});

test('invalid cycle date range fails without creating a cycle or audit', { skip: !testDatabaseUrl }, async () => {
  const response = await app!.inject({
    method: 'POST',
    url: '/api/v1/cycles',
    headers: { authorization: `Bearer ${token}` },
    payload: { name: 'Invalid Cycle', startDate: '2027-04-01', endDate: '2027-03-31' },
  });
  assert.equal(response.statusCode, 400);
  assert.equal(response.json().error.code, 'INVALID_DATE_RANGE');
  assert.equal(await db!.planningCycle.count(), 0);
  assert.equal(await db!.auditLog.count(), 0);
});

test('invalid enum and missing task relation are rejected', { skip: !testDatabaseUrl }, async () => {
  const enumResponse = await app!.inject({
    method: 'POST',
    url: '/api/v1/tasks',
    headers: { authorization: `Bearer ${token}` },
    payload: { title: 'Invalid status', status: 'NOT_A_STATUS' },
  });
  assert.equal(enumResponse.statusCode, 400);

  const relationResponse = await app!.inject({
    method: 'POST',
    url: '/api/v1/tasks',
    headers: { authorization: `Bearer ${token}` },
    payload: {
      title: 'Invalid relation',
      cycleId: '00000000-0000-4000-8000-000000000001',
    },
  });
  assert.equal(relationResponse.statusCode, 422);
  assert.equal(relationResponse.json().error.code, 'INVALID_RELATION');
  assert.equal(await db!.task.count(), 0);
  assert.equal(await db!.auditLog.count(), 0);
});

test('missing Task update returns 404', { skip: !testDatabaseUrl }, async () => {
  const response = await app!.inject({
    method: 'PATCH',
    url: '/api/v1/tasks/00000000-0000-4000-8000-000000000001',
    headers: { authorization: `Bearer ${token}` },
    payload: { nextAction: 'Nothing' },
  });
  assert.equal(response.statusCode, 404);
  assert.equal(response.json().error.code, 'NOT_FOUND');
});

test('Task create and update use real relationships and audit writes', { skip: !testDatabaseUrl }, async () => {
  const cycleResponse = await app!.inject({
    method: 'POST',
    url: '/api/v1/cycles',
    headers: { authorization: `Bearer ${token}` },
    payload: { name: 'Task Cycle', startDate: '2027-01-01', endDate: '2027-03-31' },
  });
  assert.equal(cycleResponse.statusCode, 201);
  const cycleId = cycleResponse.json().data.id;

  const createResponse = await app!.inject({
    method: 'POST',
    url: '/api/v1/tasks',
    headers: { authorization: `Bearer ${token}` },
    payload: { title: 'Prepare review', cycleId, priority: 'HIGH', status: 'PLANNED' },
  });
  assert.equal(createResponse.statusCode, 201, JSON.stringify(createResponse.json()));
  const taskId = createResponse.json().data.id;

  const updateResponse = await app!.inject({
    method: 'PATCH',
    url: `/api/v1/tasks/${taskId}`,
    headers: { authorization: `Bearer ${token}` },
    payload: { status: 'IN_PROGRESS', nextAction: 'Schedule review' },
  });
  assert.equal(updateResponse.statusCode, 200);
  assert.equal(updateResponse.json().data.status, 'IN_PROGRESS');
  assert.equal(await db!.task.count(), 1);
  assert.equal(await db!.auditLog.count(), 3);
});

test('shared Task query filters and caps selected fields in the dedicated database', { skip: !testDatabaseUrl }, async () => {
  await db!.task.createMany({
    data: Array.from({ length: 24 }, (_, index) => ({
      title: `Query Task ${index + 1}`,
      description: 'This field must not be returned to the assistant.',
      status: 'PLANNED' as const,
      priority: index % 2 === 0 ? 'HIGH' as const : 'LOW' as const,
      owner: 'CEO',
      dueDate: index < 22 ? new Date(Date.UTC(2027, 0, index + 1)) : null,
    })),
  });

  const result = await listAssistantTasks(db!, {
    status: 'PLANNED',
    owner: 'CEO',
  });
  assert.equal(result.rows.length, 20);
  assert.equal(result.totalMatched, 24);
  assert.equal(result.truncated, true);
  assert.deepEqual(Object.keys(result.rows[0]).sort(), [
    'dueDate',
    'id',
    'owner',
    'priority',
    'status',
    'title',
  ]);
  assert.equal(result.rows[0].dueDate?.toISOString(), '2027-01-01T00:00:00.000Z');
  assert.equal(result.rows[19].dueDate?.toISOString(), '2027-01-20T00:00:00.000Z');

  const inclusiveRange = await listAssistantTasks(db!, {
    dueAfter: '2027-01-01',
    dueBefore: '2027-01-02',
  });
  assert.equal(inclusiveRange.rows.length, 2);
  assert.equal(inclusiveRange.totalMatched, 2);
  assert.equal(inclusiveRange.truncated, false);
  assert.deepEqual(
    inclusiveRange.rows.map(row => row.dueDate?.toISOString()),
    ['2027-01-01T00:00:00.000Z', '2027-01-02T00:00:00.000Z'],
  );
});

test('sensitive generic models remain forbidden', { skip: !testDatabaseUrl }, async () => {
  const response = await app!.inject({
    method: 'POST',
    url: '/api/v1/records/AuditLog',
    headers: { authorization: `Bearer ${token}` },
    payload: { entityType: 'Task', entityId: 'test', action: 'TEST', actorType: 'SYSTEM' },
  });
  assert.equal(response.statusCode, 403);
});

test('audit failure rolls back the PlanningCycle write', { skip: !testDatabaseUrl }, async () => {
  await db!.$executeRawUnsafe('ALTER TABLE "AuditLog" RENAME TO "AuditLog_backup"');
  try {
    const response = await app!.inject({
      method: 'POST',
      url: '/api/v1/cycles',
      headers: { authorization: `Bearer ${token}` },
      payload: { name: 'Rollback Cycle', startDate: '2027-01-01', endDate: '2027-03-31' },
    });
    assert.equal(response.statusCode, 500);
    assert.equal(await db!.planningCycle.count(), 0);
  } finally {
    await db!.$executeRawUnsafe('ALTER TABLE "AuditLog_backup" RENAME TO "AuditLog"');
  }
});

test('audit failure rolls back the Task write', { skip: !testDatabaseUrl }, async () => {
  const cycle = await db!.planningCycle.create({
    data: { name: 'Task Rollback Cycle', startDate: new Date('2027-01-01'), endDate: new Date('2027-03-31') },
  });
  await db!.auditLog.deleteMany();

  await db!.$executeRawUnsafe('ALTER TABLE "AuditLog" RENAME TO "AuditLog_backup"');
  try {
    const response = await app!.inject({
      method: 'POST',
      url: '/api/v1/tasks',
      headers: { authorization: `Bearer ${token}` },
      payload: { title: 'Rollback Task', cycleId: cycle.id },
    });
    assert.equal(response.statusCode, 500);
    assert.equal(await db!.task.count(), 0);
  } finally {
    await db!.$executeRawUnsafe('ALTER TABLE "AuditLog_backup" RENAME TO "AuditLog"');
  }
});

test('PlanningCycle supports name, date, partial and combined updates', { skip: !testDatabaseUrl }, async () => {
  const create = await app!.inject({
    method:'POST', url:'/api/v1/cycles',
    headers:{authorization:`Bearer ${token}`},
    payload:{name:'Original Cycle',startDate:'2027-01-01',endDate:'2027-03-31',notes:'Preserve me'},
  });
  assert.equal(create.statusCode,201);
  const id=create.json().data.id;

  const nameUpdate=await app!.inject({method:'PATCH',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`},payload:{name:'Renamed Cycle'}});
  assert.equal(nameUpdate.statusCode,200);
  assert.equal(nameUpdate.json().data.notes,'Preserve me');

  const startUpdate=await app!.inject({method:'PATCH',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`},payload:{startDate:'2027-01-15'}});
  assert.equal(startUpdate.statusCode,200);

  const endUpdate=await app!.inject({method:'PATCH',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`},payload:{endDate:'2027-04-30'}});
  assert.equal(endUpdate.statusCode,200);

  const combined=await app!.inject({method:'PATCH',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`},payload:{startDate:'2027-02-01',endDate:'2027-05-31'}});
  assert.equal(combined.statusCode,200);
  assert.equal(combined.json().data.name,'Renamed Cycle');

  const invalid=await app!.inject({method:'PATCH',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`},payload:{startDate:'2027-06-01'}});
  assert.equal(invalid.statusCode,400);
  const preserved=await db!.planningCycle.findUnique({where:{id}});
  assert.equal(preserved?.name,'Renamed Cycle');
  assert.equal(preserved?.startDate.toISOString().slice(0,10),'2027-02-01');
});

test('PlanningCycle update handles invalid input and missing IDs', { skip: !testDatabaseUrl }, async () => {
  const invalidDate=await app!.inject({method:'PATCH',url:'/api/v1/cycles/00000000-0000-4000-8000-000000000001',headers:{authorization:`Bearer ${token}`},payload:{startDate:'not-a-date'}});
  assert.equal(invalidDate.statusCode,400);
  const missing=await app!.inject({method:'PATCH',url:'/api/v1/cycles/00000000-0000-4000-8000-000000000001',headers:{authorization:`Bearer ${token}`},payload:{name:'Missing'}});
  assert.equal(missing.statusCode,404);
  const invalidId=await app!.inject({method:'PATCH',url:'/api/v1/cycles/not-a-uuid',headers:{authorization:`Bearer ${token}`},payload:{name:'Bad ID'}});
  assert.equal(invalidId.statusCode,400);
});

test('PlanningCycle delete persists and audits', { skip: !testDatabaseUrl }, async () => {
  const create=await app!.inject({method:'POST',url:'/api/v1/cycles',headers:{authorization:`Bearer ${token}`},payload:{name:'Delete Cycle',startDate:'2027-01-01',endDate:'2027-03-31'}});
  const id=create.json().data.id;
  const remove=await app!.inject({method:'DELETE',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`}});
  assert.equal(remove.statusCode,200);
  assert.equal(await db!.planningCycle.count(),0);
  assert.equal(await db!.auditLog.count(),2);
  const missing=await app!.inject({method:'DELETE',url:`/api/v1/cycles/${id}`,headers:{authorization:`Bearer ${token}`}});
  assert.equal(missing.statusCode,404);
});

test('Project CRUD persists and deletes transactionally', { skip: !testDatabaseUrl }, async () => {
  const create=await app!.inject({method:'POST',url:'/api/v1/projects',headers:{authorization:`Bearer ${token}`},payload:{name:'Client Project',owner:'Alex',status:'PLANNED'}});
  assert.equal(create.statusCode,201);
  const id=create.json().data.id;
  const list=await app!.inject({method:'GET',url:'/api/v1/projects',headers:{authorization:`Bearer ${token}`}});
  assert.equal(list.statusCode,200);
  assert.equal(list.json().meta.total,1);
  const get=await app!.inject({method:'GET',url:`/api/v1/projects/${id}`,headers:{authorization:`Bearer ${token}`}});
  assert.equal(get.statusCode,200);
  const update=await app!.inject({method:'PATCH',url:`/api/v1/projects/${id}`,headers:{authorization:`Bearer ${token}`},payload:{name:'Updated Project',status:'IN_PROGRESS'}});
  assert.equal(update.statusCode,200);
  assert.equal(update.json().data.name,'Updated Project');
  const remove=await app!.inject({method:'DELETE',url:`/api/v1/projects/${id}`,headers:{authorization:`Bearer ${token}`}});
  assert.equal(remove.statusCode,200);
  assert.equal(await db!.project.count(),0);
  assert.equal(await db!.auditLog.count(),3);
});

test('Task assistant persists successful messages and sanitized tool results', { skip: !testDatabaseUrl }, async () => {
  const providerSecret = 'sk-test-persistence-secret';
  const originalKey = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = providerSecret;
  try {
    const task = await db!.task.create({
      data: {
        title: `Review ${providerSecret}`,
        status: 'BLOCKED',
        priority: 'HIGH',
        owner: 'CEO',
      },
    });
    const model: TaskAnswerModel<string> = {
      planTaskLookup: async () => ({
        kind: 'tool_calls',
        context: 'provider context',
        calls: [{
          name: LIST_TASKS_TOOL,
          callId: 'persist-success',
          arguments: { status: 'BLOCKED' },
        }],
      }),
      answerTaskLookup: async () => ({
        status: 'answered',
        answer: `The task is blocked. ${providerSecret}`,
        sources: [{ taskId: task.id, fields: ['status'] }],
      }),
    };

    const reply = await createPersistedTaskAssistant(db!, model)
      .ask(`Find blocked tasks. ${providerSecret}`);
    const conversation = await db!.conversation.findUnique({
      where: { id: reply.conversationId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    const execution = await db!.toolExecution.findFirst({
      where: { conversationId: reply.conversationId },
    });

    assert.equal(reply.status, 'answered');
    assert.equal(conversation?.status, 'ACTIVE');
    assert.deepEqual(conversation?.messages.map(message => message.role), ['USER', 'ASSISTANT']);
    assert.equal(execution?.status, 'SUCCEEDED');
    assert.deepEqual(execution?.input, { status: 'BLOCKED' });
    assert.equal(JSON.stringify(conversation?.messages).includes(providerSecret), false);
    assert.equal(JSON.stringify(execution?.output).includes(providerSecret), false);
    assert.equal(execution?.output && JSON.stringify(execution.output).includes('description'), false);
  } finally {
    if (originalKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = originalKey;
  }
});

test('Task assistant API completes a real database-backed request', { skip: !testDatabaseUrl }, async () => {
  await db!.task.create({
    data: {
      title: 'API-backed blocked Task',
      status: 'BLOCKED',
      priority: 'HIGH',
      owner: 'CEO',
    },
  });
  const response = await app!.inject({
    method: 'POST',
    url: '/api/v1/assistant/tasks/query',
    headers: { authorization: `Bearer ${token}` },
    payload: { question: 'Find blocked Tasks.' },
  });

  assert.equal(response.statusCode, 200);
  assert.equal(response.json().success, true);
  assert.equal(response.json().data.status, 'answered');
  assert.equal(response.json().data.sources.length, 1);
  assert.equal(response.json().data.sources[0].title, 'API-backed blocked Task');
  assert.equal(await db!.conversation.count(), 1);
  assert.equal(await db!.message.count(), 2);
  assert.equal(await db!.toolExecution.count({ where: { status: 'SUCCEEDED' } }), 1);
});

test('Task assistant records rejected tool calls as failed and never successful', { skip: !testDatabaseUrl }, async () => {
  const model: TaskAnswerModel<string> = {
    planTaskLookup: async () => ({
      kind: 'tool_calls',
      context: 'provider context',
      calls: [{
        name: LIST_TASKS_TOOL,
        callId: 'persist-failure',
        arguments: {
          status: 'BLOCKED',
          projectId: '00000000-0000-4000-8000-000000000001',
        },
      }],
    }),
    answerTaskLookup: async () => {
      throw new Error('Must not answer after rejected tool input.');
    },
  };

  await assert.rejects(
    createPersistedTaskAssistant(db!, model).ask('Find blocked tasks.'),
    InvalidModelToolCallError,
  );
  const conversation = await db!.conversation.findFirst({
    include: { messages: true, toolExecutions: true },
  });
  assert.equal(conversation?.status, 'FAILED');
  assert.deepEqual(conversation?.messages.map(message => message.role), ['USER']);
  assert.equal(conversation?.toolExecutions.length, 1);
  assert.equal(conversation?.toolExecutions[0].status, 'FAILED');
  assert.equal(conversation?.toolExecutions[0].error, 'TOOL_EXECUTION_FAILED');
  assert.equal(conversation?.toolExecutions[0].input, null);
});

test('Task assistant purges records beyond the 30-day retention window', { skip: !testDatabaseUrl }, async () => {
  const now = new Date('2027-02-01T12:00:00.000Z');
  const staleDate = new Date(now.getTime() - (CONVERSATION_RETENTION_DAYS + 1) * 24 * 60 * 60 * 1000);
  const recentDate = new Date(now.getTime() - (CONVERSATION_RETENTION_DAYS - 1) * 24 * 60 * 60 * 1000);
  const stale = await db!.conversation.create({
    data: {
      createdAt: staleDate,
      updatedAt: staleDate,
      messages: { create: { role: 'USER', content: 'Expired question' } },
    },
  });
  await db!.toolExecution.create({
    data: {
      conversationId: stale.id,
      toolName: LIST_TASKS_TOOL,
      status: 'SUCCEEDED',
      executedAt: staleDate,
    },
  });
  const recent = await db!.conversation.create({
    data: {
      createdAt: recentDate,
      updatedAt: recentDate,
      messages: { create: { role: 'USER', content: 'Recent question' } },
    },
  });
  const model: TaskAnswerModel<string> = {
    planTaskLookup: async () => ({ kind: 'no_tool_call' }),
    answerTaskLookup: async () => {
      throw new Error('No-tool requests do not need an answer model call.');
    },
  };

  await createPersistedTaskAssistant(db!, model, { now: () => now }).ask('What should I search for?');

  assert.equal(await db!.conversation.findUnique({ where: { id: stale.id } }), null);
  assert.equal(await db!.message.count({ where: { conversationId: stale.id } }), 0);
  assert.equal(await db!.toolExecution.count({ where: { conversationId: stale.id } }), 0);
  assert.notEqual(await db!.conversation.findUnique({ where: { id: recent.id } }), null);
});
