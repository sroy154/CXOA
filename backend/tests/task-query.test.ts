import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import type { Database } from '../src/database.js';
import {
  assistantTaskFiltersSchema,
  listAssistantTasks,
  MAX_ASSISTANT_TASK_RESULTS,
} from '../src/task-query.js';

test('assistant Task filters require a supported filter and reject inverted dates', () => {
  assert.throws(() => assistantTaskFiltersSchema.parse({}));
  assert.throws(() => assistantTaskFiltersSchema.parse({
    status: 'NOT_A_STATUS',
  }));
  assert.throws(() => assistantTaskFiltersSchema.parse({
    dueAfter: '2027-01-02',
    dueBefore: '2027-01-01',
  }));
  assert.throws(() => assistantTaskFiltersSchema.parse({
    status: 'ACTIVE',
    projectId: '00000000-0000-4000-8000-000000000001',
  }));
});

test('assistant Task query shares filters and enforces bounded, selected results', async () => {
  let query: any;
  let countWhere: any;
  const db = {
    task: {
      findMany: async (args: any) => {
        query = args;
        return [];
      },
      count: async (args: any) => {
        countWhere = args.where;
        return 0;
      },
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations),
  } as unknown as Database;

  const result = await listAssistantTasks(db, {
    status: 'BLOCKED',
    priority: 'HIGH',
    owner: ' CEO ',
    dueAfter: '2027-01-01',
    dueBefore: '2027-01-31',
  });

  assert.deepEqual(result, { rows: [], totalMatched: 0, truncated: false });
  assert.equal(query.where.status, 'BLOCKED');
  assert.equal(query.where.priority, 'HIGH');
  assert.equal(query.where.owner, 'CEO');
  assert.deepEqual(countWhere, query.where);
  assert.equal(query.where.dueDate.gte.toISOString(), '2027-01-01T00:00:00.000Z');
  assert.equal(query.where.dueDate.lte.toISOString(), '2027-01-31T00:00:00.000Z');
  assert.equal(query.take, MAX_ASSISTANT_TASK_RESULTS);
  assert.deepEqual(query.orderBy, [
    { dueDate: { sort: 'asc', nulls: 'last' } },
    { id: 'asc' },
  ]);
  assert.deepEqual(Object.keys(query.select).sort(), [
    'dueDate',
    'id',
    'owner',
    'priority',
    'status',
    'title',
  ]);
});
