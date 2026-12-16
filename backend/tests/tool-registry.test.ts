import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import type { Database } from '../src/database.js';
import { createToolRegistry, LIST_TASKS_TOOL, UnknownToolError } from '../src/tool-registry.js';

test('registry exposes only the validated read-only Task query', async () => {
  let reads = 0;
  const db = {
    task: {
      findMany: async () => {
        reads += 1;
        return [];
      },
      count: async () => 0,
    },
    $transaction: async (operations: Promise<unknown>[]) => Promise.all(operations),
  } as unknown as Database;
  const registry = createToolRegistry(db);

  assert.deepEqual(registry.definitions().map(tool => tool.name), [LIST_TASKS_TOOL]);
  await assert.rejects(
    registry.execute('delete_task', { id: '00000000-0000-4000-8000-000000000001' }),
    UnknownToolError,
  );
  await assert.rejects(
    registry.execute(LIST_TASKS_TOOL, { status: 'ACTIVE', projectId: '00000000-0000-4000-8000-000000000001' }),
  );
  assert.equal(reads, 0);

  const result = await registry.execute(LIST_TASKS_TOOL, { status: 'ACTIVE' });
  assert.deepEqual(result, { rows: [], totalMatched: 0, truncated: false });
  assert.equal(reads, 1);
});
