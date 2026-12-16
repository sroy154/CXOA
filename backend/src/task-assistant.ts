import { z, ZodError } from 'zod';
import type { AssistantTask, AssistantTaskQueryResult } from './task-query.js';

export const taskQuestionSchema = z.string().trim().min(1).max(1000);
const citationFieldSchema = z.enum(['title','owner','status','priority','dueDate']);

export const taskAnswerDraftSchema = z.strictObject({
  status: z.enum(['answered','clarification_required']),
  answer: z.string().min(1).max(2000),
  sources: z.array(z.strictObject({
    taskId: z.string().uuid(),
    fields: z.array(citationFieldSchema).max(5),
  })).max(20),
});

export type TaskToolCall = {
  name: string;
  callId: string;
  arguments: unknown;
};

export type TaskLookupPlan<TContext> =
  | { kind: 'no_tool_call' }
  | { kind: 'tool_calls'; calls: TaskToolCall[]; context: TContext };

export interface TaskAnswerModel<TContext> {
  planTaskLookup(question: string): Promise<TaskLookupPlan<TContext>>;
  answerTaskLookup(
    question: string,
    context: TContext,
    callId: string,
    result: AssistantTaskQueryResult,
  ): Promise<unknown>;
}

export type TaskCitation = {
  type: 'Task';
  id: string;
  title: string;
  fields: Partial<Record<z.infer<typeof citationFieldSchema>, string>>;
};

export type TaskAssistantReply = {
  status: 'answered' | 'no_results' | 'clarification_required';
  answer: string;
  sources: TaskCitation[];
  totalMatched: number;
  truncated: boolean;
};

export const MAX_TASK_TOOL_CALLS = 1;

export class ToolCallLimitError extends Error {
  constructor() {
    super('The assistant requested more than one tool call.');
    this.name = 'ToolCallLimitError';
  }
}

export class InvalidModelToolCallError extends Error {
  constructor() {
    super('The assistant returned invalid Task query arguments.');
    this.name = 'InvalidModelToolCallError';
  }
}

export class UngroundedAnswerError extends Error {
  constructor() {
    super('The assistant answer included an invalid Task citation.');
    this.name = 'UngroundedAnswerError';
  }
}

export class InvalidAssistantAnswerError extends Error {
  constructor() {
    super('The assistant returned an invalid answer.');
    this.name = 'InvalidAssistantAnswerError';
  }
}

function sourceFields(row: AssistantTask, fields: z.infer<typeof citationFieldSchema>[]) {
  if (new Set(fields).size !== fields.length) throw new UngroundedAnswerError();
  const cited: TaskCitation['fields'] = {};
  const values = {
    title: row.title,
    owner: row.owner,
    status: row.status,
    priority: row.priority,
    dueDate: row.dueDate?.toISOString().slice(0, 10) ?? null,
  };
  for (const field of fields) {
    const value = values[field];
    if (value === null || value === undefined || value === '') throw new UngroundedAnswerError();
    cited[field] = value;
  }
  return cited;
}

function groundedSources(draft: z.infer<typeof taskAnswerDraftSchema>, result: AssistantTaskQueryResult) {
  if (draft.status === 'clarification_required') {
    if (draft.sources.length > 0) throw new UngroundedAnswerError();
    return [];
  }
  if (draft.sources.length === 0) throw new UngroundedAnswerError();
  if (draft.sources.length !== result.rows.length) throw new UngroundedAnswerError();

  const rows = new Map(result.rows.map(row => [row.id, row]));
  const seen = new Set<string>();
  return draft.sources.map(source => {
    const row = rows.get(source.taskId);
    if (!row || seen.has(source.taskId) || source.fields.length === 0) {
      throw new UngroundedAnswerError();
    }
    seen.add(source.taskId);
    return {
      type: 'Task' as const,
      id: row.id,
      title: row.title,
      fields: sourceFields(row, source.fields),
    };
  });
}

export function createTaskAssistant<TContext>(
  model: TaskAnswerModel<TContext>,
  registry: {
    execute(name: string, input: unknown): Promise<AssistantTaskQueryResult>;
  },
) {
  return {
    async ask(input: unknown): Promise<TaskAssistantReply> {
      const question = taskQuestionSchema.parse(input);
      const plan = await model.planTaskLookup(question);
      if (plan.kind === 'no_tool_call') {
        return {
          status: 'clarification_required',
          answer: 'Please specify a Task status, priority, owner, or due-date range.',
          sources: [],
          totalMatched: 0,
          truncated: false,
        };
      }
      if (plan.calls.length > MAX_TASK_TOOL_CALLS) throw new ToolCallLimitError();
      const call = plan.calls[0];
      if (!call) throw new ToolCallLimitError();

      let result: AssistantTaskQueryResult;
      try {
        result = await registry.execute(call.name, call.arguments);
      } catch (error) {
        if (error instanceof ZodError) throw new InvalidModelToolCallError();
        throw error;
      }

      if (result.totalMatched === 0) {
        return {
          status: 'no_results',
          answer: 'No Tasks matched the supported filters.',
          sources: [],
          totalMatched: 0,
          truncated: false,
        };
      }

      let draft: z.infer<typeof taskAnswerDraftSchema>;
      try {
        draft = taskAnswerDraftSchema.parse(
          await model.answerTaskLookup(question, plan.context, call.callId, result),
        );
      } catch (error) {
        if (error instanceof ZodError) throw new InvalidAssistantAnswerError();
        throw error;
      }
      if (!draft.answer.trim()) throw new InvalidAssistantAnswerError();
      const sources = groundedSources(draft, result);
      return {
        status: draft.status,
        answer: draft.answer.trim(),
        sources,
        totalMatched: result.totalMatched,
        truncated: result.truncated,
      };
    },
  };
}
