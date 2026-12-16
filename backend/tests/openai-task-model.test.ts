import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import OpenAI, { APIError } from 'openai';
import {
  createOpenAITaskModel,
  OPENAI_MAX_RETRIES,
  OPENAI_REQUEST_TIMEOUT_MS,
  OPENAI_TASK_MODEL,
  OpenAIProviderConfigurationError,
  OpenAIProviderRequestError,
} from '../src/openai-task-model.js';
import { InvalidModelToolCallError } from '../src/task-assistant.js';
import { LIST_TASKS_TOOL } from '../src/tool-registry.js';

test('OpenAI model uses a bounded, stateless tool-call flow', async () => {
  const requests: Record<string, unknown>[] = [];
  const responses = [
    {
      status: 'completed',
      output: [{
        type: 'function_call',
        id: 'fc-1',
        call_id: 'call-1',
        name: LIST_TASKS_TOOL,
        arguments: '{}',
        parsed_arguments: {
          status: 'BLOCKED',
          priority: null,
          owner: null,
          dueAfter: null,
          dueBefore: null,
        },
      }],
    },
    {
      status: 'completed',
      output: [],
      output_parsed: {
        status: 'answered',
        answer: 'The task is blocked.',
        sources: [{
          taskId: '00000000-0000-4000-8000-000000000001',
          fields: ['status'],
        }],
      },
    },
  ];
  const client = {
    responses: {
      parse: async (request: Record<string, unknown>) => {
        requests.push(request);
        const response = responses.shift();
        if (!response) throw new Error('No fake response available.');
        return response;
      },
    },
  } as unknown as OpenAI;
  const model = createOpenAITaskModel({ client });

  const plan = await model.planTaskLookup('Show blocked tasks.');
  assert.equal(plan.kind, 'tool_calls');
  if (plan.kind !== 'tool_calls') throw new Error('Expected one tool-call plan.');
  assert.equal(plan.calls.length, 1);
  assert.equal(plan.calls[0].name, LIST_TASKS_TOOL);
  assert.deepEqual(plan.calls[0].arguments, { status: 'BLOCKED' });

  const answer = await model.answerTaskLookup(
    'Show blocked tasks.',
    plan.context,
    plan.calls[0].callId,
    {
      rows: [],
      totalMatched: 0,
      truncated: false,
    },
  );
  assert.deepEqual(answer, {
    status: 'answered',
    answer: 'The task is blocked.',
    sources: [{
      taskId: '00000000-0000-4000-8000-000000000001',
      fields: ['status'],
    }],
  });
  assert.equal(requests.length, 2);
  assert.equal(requests[0].model, OPENAI_TASK_MODEL);
  assert.equal(requests[0].store, false);
  assert.equal(requests[0].max_tool_calls, 1);
  assert.equal(requests[0].parallel_tool_calls, false);
  const tool = (requests[0].tools as Array<Record<string, unknown>>)[0];
  assert.equal(tool.strict, true);
  assert.equal(tool.name, LIST_TASKS_TOOL);
  assert.equal(requests[1].store, false);
  const finalInput = requests[1].input as Array<Record<string, unknown>>;
  assert.ok(finalInput.some(item => item.type === 'function_call_output'));
});

test('OpenAI model requires a local key only when a model request is made', async () => {
  const model = createOpenAITaskModel({ apiKey: null });
  await assert.rejects(
    model.planTaskLookup('Show blocked tasks.'),
    OpenAIProviderConfigurationError,
  );
});

test('OpenAI API errors are sanitized before leaving the provider adapter', async () => {
  const client = {
    responses: {
      parse: async () => {
        throw APIError.generate(401, { message: 'secret-key detail' }, 'secret-key detail', new Headers());
      },
    },
  } as unknown as OpenAI;
  const model = createOpenAITaskModel({ client });

  await assert.rejects(
    model.planTaskLookup('Show blocked tasks.'),
    error => {
      assert.ok(error instanceof OpenAIProviderRequestError);
      assert.equal(error.message.includes('secret-key'), false);
      assert.equal(error.code, 'AI_PROVIDER_REJECTED');
      return true;
    },
  );
});

test('OpenAI adapter rejects malformed tool arguments and reports provider outages safely', async () => {
  const malformedClient = {
    responses: {
      parse: async () => ({
        status: 'completed',
        output: [{
          type: 'function_call',
          id: 'fc-2',
          call_id: 'call-2',
          name: LIST_TASKS_TOOL,
          arguments: '{}',
          parsed_arguments: {
            status: 'NOT_A_STATUS',
            priority: null,
            owner: null,
            dueAfter: null,
            dueBefore: null,
          },
        }],
      }),
    },
  } as unknown as OpenAI;
  await assert.rejects(
    createOpenAITaskModel({ client: malformedClient }).planTaskLookup('Find tasks.'),
    InvalidModelToolCallError,
  );

  const outageClient = {
    responses: {
      parse: async () => {
        throw APIError.generate(503, { message: 'temporary outage' }, 'temporary outage', new Headers());
      },
    },
  } as unknown as OpenAI;
  await assert.rejects(
    createOpenAITaskModel({ client: outageClient }).planTaskLookup('Find tasks.'),
    error => {
      assert.ok(error instanceof OpenAIProviderRequestError);
      assert.equal(error.code, 'AI_PROVIDER_UNAVAILABLE');
      assert.equal(error.message.includes('temporary outage'), false);
      return true;
    },
  );
});

test('OpenAI client policy disables retries and bounds each provider request', () => {
  assert.equal(OPENAI_MAX_RETRIES, 0);
  assert.equal(OPENAI_REQUEST_TIMEOUT_MS, 15_000);
});
