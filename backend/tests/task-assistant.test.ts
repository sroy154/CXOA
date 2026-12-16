import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import type { Database } from '../src/database.js';
import {
  createTaskAssistant,
  InvalidAssistantAnswerError,
  InvalidModelToolCallError,
  ToolCallLimitError,
  UngroundedAnswerError,
  type TaskAnswerModel,
} from '../src/task-assistant.js';
import {
  createToolRegistry,
  LIST_TASKS_TOOL,
  UnknownToolError,
} from '../src/tool-registry.js';
import type { AssistantTask } from '../src/task-query.js';

const task: AssistantTask = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Review quarterly plan',
  owner: 'CEO',
  status: 'BLOCKED',
  priority: 'HIGH',
  dueDate: new Date('2027-01-15T00:00:00.000Z'),
};

function createDb(rows: AssistantTask[], totalMatched = rows.length) {
  let reads = 0;
  const db = {
    task: {
      findMany: async () => {
        reads += 1;
        return rows;
      },
      count: async () => totalMatched,
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations),
  } as unknown as Database;
  return { db, getReads: () => reads };
}

function createModel(
  plan: Awaited<ReturnType<TaskAnswerModel<string>['planTaskLookup']>>,
  answer: unknown = {
    status: 'answered',
    answer: 'The plan review is blocked and due 2027-01-15.',
    sources: [{
      taskId: task.id,
      fields: ['status', 'dueDate'],
    }],
  },
  calls: { answerCount: number } = { answerCount: 0 },
): TaskAnswerModel<string> {
  return {
    planTaskLookup: async () => plan,
    answerTaskLookup: async () => {
      calls.answerCount += 1;
      return answer;
    },
  };
}

test('Task assistant grounds every returned citation in the approved query result', async () => {
  const { db } = createDb([task], 25);
  const registry = createToolRegistry(db);
  const model = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [{
      name: LIST_TASKS_TOOL,
      callId: 'call-1',
      arguments: { status: 'BLOCKED' },
    }],
  }, {
    status: 'answered',
    answer: 'A review is blocked.',
    sources: [{ taskId: task.id, fields: ['status', 'dueDate'] }],
  });

  const reply = await createTaskAssistant(model, registry).ask('Show blocked tasks.');

  assert.equal(reply.status, 'answered');
  assert.equal(reply.totalMatched, 25);
  assert.equal(reply.truncated, true);
  assert.deepEqual(reply.sources, [{
    type: 'Task',
    id: task.id,
    title: 'Review quarterly plan',
    fields: { status: 'BLOCKED', dueDate: '2027-01-15' },
  }]);
});

test('Task assistant handles no-tool and no-result paths without fabricating records', async () => {
  const noCall = createDb([task]);
  const noCallModel = createModel({ kind: 'no_tool_call' });
  const clarification = await createTaskAssistant(
    noCallModel,
    createToolRegistry(noCall.db),
  ).ask('What should I do?');
  assert.equal(clarification.status, 'clarification_required');
  assert.deepEqual(clarification.sources, []);
  assert.equal(noCall.getReads(), 0);

  const empty = createDb([], 0);
  const noResultModelCalls = { answerCount: 0 };
  const model = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [{
      name: LIST_TASKS_TOOL,
      callId: 'call-2',
      arguments: { status: 'COMPLETED' },
    }],
  }, undefined, noResultModelCalls);
  const reply = await createTaskAssistant(model, createToolRegistry(empty.db))
    .ask('Show completed tasks.');
  assert.equal(reply.status, 'no_results');
  assert.equal(reply.totalMatched, 0);
  assert.deepEqual(reply.sources, []);
  assert.equal(empty.getReads(), 1);
  assert.equal(noResultModelCalls.answerCount, 0);
});

test('Task assistant rejects invalid model arguments and excessive tool calls before querying', async () => {
  const invalid = createDb([task]);
  const invalidModel = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [{
      name: LIST_TASKS_TOOL,
      callId: 'call-3',
      arguments: { status: 'ACTIVE', projectId: '00000000-0000-4000-8000-000000000002' },
    }],
  });
  await assert.rejects(
    createTaskAssistant(invalidModel, createToolRegistry(invalid.db)).ask('Show active tasks.'),
    InvalidModelToolCallError,
  );
  assert.equal(invalid.getReads(), 0);

  const multiple = createDb([task]);
  const multipleModel = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [
      { name: LIST_TASKS_TOOL, callId: 'call-4', arguments: { status: 'ACTIVE' } },
      { name: LIST_TASKS_TOOL, callId: 'call-5', arguments: { priority: 'HIGH' } },
    ],
  });
  await assert.rejects(
    createTaskAssistant(multipleModel, createToolRegistry(multiple.db)).ask('Find tasks.'),
    ToolCallLimitError,
  );
  assert.equal(multiple.getReads(), 0);

  const unknown = createDb([task]);
  const unknownModel = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [{
      name: 'delete_task',
      callId: 'call-7',
      arguments: { id: task.id },
    }],
  });
  await assert.rejects(
    createTaskAssistant(unknownModel, createToolRegistry(unknown.db)).ask('Remove a task.'),
    UnknownToolError,
  );
  assert.equal(unknown.getReads(), 0);
});

test('Task assistant refuses citations that do not exactly cover returned rows', async () => {
  const invalidSources = [
    [],
    [{
      taskId: '00000000-0000-4000-8000-000000000099',
      fields: ['status'],
    }],
    [
      { taskId: task.id, fields: ['status'] },
      { taskId: task.id, fields: ['owner'] },
    ],
    [{ taskId: task.id, fields: [] }],
  ];

  for (const [index, sources] of invalidSources.entries()) {
    const { db } = createDb([task]);
    const model = createModel({
      kind: 'tool_calls',
      context: 'provider context',
      calls: [{
        name: LIST_TASKS_TOOL,
        callId: `call-${index + 8}`,
        arguments: { owner: 'CEO' },
      }],
    }, {
      status: 'answered',
      answer: 'The task is blocked.',
      sources,
    });

    await assert.rejects(
      createTaskAssistant(model, createToolRegistry(db)).ask('Show the CEO tasks.'),
      UngroundedAnswerError,
    );
  }
});

test('Task assistant maps malformed structured answers to a safe contract error', async () => {
  const { db } = createDb([task]);
  const model = createModel({
    kind: 'tool_calls',
    context: 'provider context',
    calls: [{
      name: LIST_TASKS_TOOL,
      callId: 'call-12',
      arguments: { owner: 'CEO' },
    }],
  }, {
    status: 'unknown',
    answer: 'The task is blocked.',
    sources: [],
  });

  await assert.rejects(
    createTaskAssistant(model, createToolRegistry(db)).ask('Show the CEO tasks.'),
    InvalidAssistantAnswerError,
  );
});
