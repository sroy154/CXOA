import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { buildApp } from '../src/app.js';
import { ConversationNotFoundError } from '../src/persisted-task-assistant.js';
import {
  OpenAIProviderConfigurationError,
  OpenAIProviderRequestError,
} from '../src/openai-task-model.js';

const token = '123456789012345678901234';

function createMockDatabase() {
  let taskArgs: any;
  const task = {
    findMany: async (args: any) => { taskArgs = args; return []; },
    count: async () => 0,
  };
  const db: any = {
    task,
    planningCycle: {},
    $queryRaw: async () => [{value:1}],
    $transaction: async (input: any) => Array.isArray(input)
      ? Promise.all(input)
      : input(db),
    $disconnect: async () => {},
  };
  return {db, getTaskArgs: () => taskArgs};
}

test('health endpoints do not require authentication', async () => {
  const {db}=createMockDatabase();
  const app=buildApp(db,token);
  const response=await app.inject({method:'GET',url:'/api/v1/health'});
  assert.equal(response.statusCode,200);
  assert.deepEqual(response.json(),{status:'ok',service:'cxoa-backend'});
  await app.close();
});

test('business endpoints require the development bearer token', async () => {
  const {db}=createMockDatabase();
  const app=buildApp(db,token);
  const response=await app.inject({method:'GET',url:'/api/v1/tasks'});
  assert.equal(response.statusCode,401);
  assert.equal(response.json().error.code,'UNAUTHORIZED');
  await app.close();
});

test('Task assistant endpoint validates requests and returns the persisted reply', async () => {
  const {db}=createMockDatabase();
  const calls: Array<{question:unknown;conversationId:unknown}> = [];
  const assistant = {
    ask: async (question: unknown, conversationId?: unknown) => {
      calls.push({question,conversationId});
      return {
        status:'answered' as const,
        answer:'A matching task is blocked.',
        sources:[{
          type:'Task' as const,
          id:'00000000-0000-4000-8000-000000000001',
          title:'Quarterly review',
          fields:{status:'BLOCKED'},
        }],
        totalMatched:1,
        truncated:false,
        conversationId:'00000000-0000-4000-8000-000000000002',
      };
    },
  };
  const app=buildApp(db,token,assistant);
  const unauthorized=await app.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    payload:{question:'Find blocked tasks'},
  });
  assert.equal(unauthorized.statusCode,401);

  const invalid=await app.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    headers:{authorization:`Bearer ${token}`},
    payload:{question:'   ',extra:'reject'},
  });
  assert.equal(invalid.statusCode,400);
  assert.equal(calls.length,0);

  const response=await app.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    headers:{authorization:`Bearer ${token}`},
    payload:{
      question:' Find blocked tasks ',
      conversationId:'00000000-0000-4000-8000-000000000003',
    },
  });
  assert.equal(response.statusCode,200);
  assert.equal(response.json().success,true);
  assert.equal(response.json().data.status,'answered');
  assert.deepEqual(calls,[{
    question:'Find blocked tasks',
    conversationId:'00000000-0000-4000-8000-000000000003',
  }]);
  await app.close();
});

test('Task assistant endpoint returns safe provider and conversation errors', async () => {
  const {db}=createMockDatabase();
  const app=buildApp(db,token,{
    ask: async () => {
      throw new OpenAIProviderConfigurationError();
    },
  });
  const provider=await app.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    headers:{authorization:`Bearer ${token}`},
    payload:{question:'Find blocked tasks'},
  });
  assert.equal(provider.statusCode,503);
  assert.equal(provider.json().error.code,'AI_PROVIDER_NOT_CONFIGURED');
  assert.equal(JSON.stringify(provider.json()).includes('OPENAI_API_KEY'),false);
  await app.close();

  const outageApp=buildApp(db,token,{
    ask: async () => {
      throw new OpenAIProviderRequestError('AI_PROVIDER_UNAVAILABLE');
    },
  });
  const outage=await outageApp.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    headers:{authorization:`Bearer ${token}`},
    payload:{question:'Find blocked tasks'},
  });
  assert.equal(outage.statusCode,503);
  assert.equal(outage.json().error.code,'AI_PROVIDER_UNAVAILABLE');
  assert.equal(outage.json().error.message.includes('temporarily unavailable'),true);
  await outageApp.close();

  const missingApp=buildApp(db,token,{
    ask: async () => {
      throw new ConversationNotFoundError();
    },
  });
  const missing=await missingApp.inject({
    method:'POST',
    url:'/api/v1/assistant/tasks/query',
    headers:{authorization:`Bearer ${token}`},
    payload:{
      question:'Find blocked tasks',
      conversationId:'00000000-0000-4000-8000-000000000003',
    },
  });
  assert.equal(missing.statusCode,404);
  assert.equal(missing.json().error.code,'NOT_FOUND');
  await missingApp.close();
});

test('task list accepts supported filters and pagination', async () => {
  const {db,getTaskArgs}=createMockDatabase();
  const app=buildApp(db,token);
  const response=await app.inject({
    method:'GET',
    url:'/api/v1/tasks?status=IN_PROGRESS&priority=HIGH&owner=CEO&dueAfter=2027-01-01&limit=10&offset=5',
    headers:{authorization:`Bearer ${token}`},
  });
  assert.equal(response.statusCode,200);
  const args=getTaskArgs();
  assert.equal(args.take,10);
  assert.equal(args.skip,5);
  assert.equal(args.where.status,'IN_PROGRESS');
  assert.equal(args.where.priority,'HIGH');
  assert.equal(args.where.owner,'CEO');
  assert.ok(args.where.dueDate.gte instanceof Date);
  assert.deepEqual(args.orderBy,{id:'asc'});
  await app.close();
});

test('task list rejects invalid dates and inverted due-date ranges', async () => {
  const {db}=createMockDatabase();
  const app=buildApp(db,token);
  for (const url of [
    '/api/v1/tasks?dueAfter=2027-01-02&dueBefore=2027-01-01',
    '/api/v1/tasks?dueAfter=not-a-date',
  ]) {
    const response=await app.inject({
      method:'GET',
      url,
      headers:{authorization:`Bearer ${token}`},
    });
    assert.equal(response.statusCode,400);
    assert.equal(response.json().error.code,'VALIDATION_ERROR');
  }
  await app.close();
});

test('connection and timeout failures return sanitized 503 responses and recover', async () => {
  const {db}=createMockDatabase();
  const failures: Error[] = [
    Object.assign(new Error('private connection detail'),{code:'P1001'}),
    Object.assign(new Error('private timeout detail'),{code:'P1002'}),
    Object.assign(new Error('private query timeout'),{code:'P1008'}),
    Object.assign(new Error('private closed connection'),{code:'P1017'}),
    Object.assign(new Error('private pool timeout'),{code:'P2024'}),
    Object.assign(new Error('adapter wrapper'),{driverAdapterError:{cause:{originalCode:'ECONNRESET'}}}),
  ];
  db.planningCycle.findMany=async ()=> {
    const failure=failures.shift();
    if (failure) throw failure;
    return [];
  };
  db.planningCycle.count=async ()=>0;
  const app=buildApp(db,token);
  for (let index=0; index<6; index++) {
    const response=await app.inject({
      method:'GET',
      url:'/api/v1/cycles',
      headers:{authorization:`Bearer ${token}`},
    });
    assert.equal(response.statusCode,503);
    assert.deepEqual(response.json(),{
      success:false,
      error:{code:'DATABASE_UNAVAILABLE',message:'Database service is temporarily unavailable'},
    });
    assert.equal(JSON.stringify(response.json()).includes('private'),false);
  }
  const recovered=await app.inject({
    method:'GET',
    url:'/api/v1/cycles',
    headers:{authorization:`Bearer ${token}`},
  });
  assert.equal(recovered.statusCode,200);
  assert.equal(recovered.json().success,true);
  const health=await app.inject({method:'GET',url:'/api/v1/health'});
  assert.equal(health.statusCode,200);
  const databaseHealth=await app.inject({method:'GET',url:'/api/v1/health/db'});
  assert.equal(databaseHealth.statusCode,200);
  await app.close();
});

test('unique conflicts retain HTTP 409 instead of becoming outages', async () => {
  const {db}=createMockDatabase();
  db.planningCycle.create=async ()=>{throw Object.assign(new Error('duplicate'),{code:'P2002'})};
  db.$transaction=async (input:any)=>typeof input==='function'?input(db):Promise.all(input);
  const app=buildApp(db,token);
  const response=await app.inject({
    method:'POST',
    url:'/api/v1/cycles',
    headers:{authorization:`Bearer ${token}`},
    payload:{name:'Conflict Cycle',startDate:'2027-01-01',endDate:'2027-03-31'},
  });
  assert.equal(response.statusCode,409);
  assert.equal(response.json().error.code,'CONFLICT');
  await app.close();
});

