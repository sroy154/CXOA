import { ZodError, z } from 'zod';
import type { Database } from './database.js';
import {
  createTaskAssistant,
  taskQuestionSchema,
  type TaskAnswerModel,
  type TaskAssistantReply,
} from './task-assistant.js';
import {
  assistantTaskFiltersSchema,
  type AssistantTaskQueryResult,
} from './task-query.js';
import {
  createToolRegistry,
  LIST_TASKS_TOOL,
} from './tool-registry.js';

export const CONVERSATION_RETENTION_DAYS = 30;
const conversationIdSchema = z.string().uuid();

export class ConversationNotFoundError extends Error {
  constructor() {
    super('Conversation was not found or has expired.');
    this.name = 'ConversationNotFoundError';
  }
}

export interface PersistedTaskAssistant {
  ask(
    input: unknown,
    rawConversationId?: unknown,
  ): Promise<TaskAssistantReply & { conversationId: string }>;
}

function retentionCutoff(now: Date) {
  return new Date(now.getTime() - CONVERSATION_RETENTION_DAYS * 24 * 60 * 60 * 1000);
}

function withoutUndefined(values: Record<string, string | undefined>) {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  );
}

function safeToolInput(input: unknown) {
  const parsed = assistantTaskFiltersSchema.parse(input);
  const values: Record<string, string | undefined> = {
    status: parsed.status,
    priority: parsed.priority,
    owner: parsed.owner,
    dueAfter: parsed.dueAfter,
    dueBefore: parsed.dueBefore,
  };
  return withoutUndefined(values);
}

function safeToolOutput(result: AssistantTaskQueryResult) {
  return {
    rows: result.rows.map(row => ({
      id: row.id,
      title: redactProviderSecret(row.title),
      owner: row.owner ? redactProviderSecret(row.owner) : null,
      status: redactProviderSecret(row.status),
      priority: redactProviderSecret(row.priority),
      dueDate: row.dueDate?.toISOString() ?? null,
    })),
    totalMatched: result.totalMatched,
    truncated: result.truncated,
  };
}

function redactProviderSecret(content: string) {
  const key = process.env.OPENAI_API_KEY;
  return key ? content.split(key).join('[REDACTED]') : content;
}

export function createPersistedTaskAssistant<TContext>(
  db: Database,
  model: TaskAnswerModel<TContext>,
  options: { now?: () => Date } = {},
) {
  const registry = createToolRegistry(db);
  const now = options.now ?? (() => new Date());

  return {
    async ask(input: unknown, rawConversationId?: unknown): Promise<TaskAssistantReply & { conversationId: string }> {
      const question = taskQuestionSchema.parse(input);
      const conversationId = rawConversationId === undefined
        ? undefined
        : conversationIdSchema.parse(rawConversationId);
      const requestTime = now();
      const cutoff = retentionCutoff(requestTime);

      await db.$transaction(async tx => {
        await tx.toolExecution.deleteMany({
          where: { executedAt: { lt: cutoff } },
        });
        await tx.conversation.deleteMany({
          where: { updatedAt: { lt: cutoff } },
        });
      });

      let activeConversationId: string;
      if (conversationId === undefined) {
        const conversation = await db.conversation.create({
          data: {
            status: 'ACTIVE',
            messages: {
              create: { role: 'USER', content: redactProviderSecret(question) },
            },
          },
          select: { id: true },
        });
        activeConversationId = conversation.id;
      } else {
        const existing = await db.conversation.findUnique({
          where: { id: conversationId },
          select: { id: true },
        });
        if (!existing) throw new ConversationNotFoundError();

        await db.$transaction([
          db.message.create({
            data: {
              conversationId,
              role: 'USER',
              content: redactProviderSecret(question),
            },
          }),
          db.conversation.update({
            where: { id: conversationId },
            data: { status: 'ACTIVE' },
          }),
        ]);
        activeConversationId = conversationId;
      }

      const recordingRegistry = {
        async execute(name: string, toolInput: unknown) {
          let sanitizedInput: ReturnType<typeof safeToolInput> | undefined;
          try {
            sanitizedInput = safeToolInput(toolInput);
          } catch (error) {
            if (!(error instanceof ZodError)) throw error;
          }

          const startedAt = Date.now();
          let result: AssistantTaskQueryResult;
          try {
            result = await registry.execute(name, toolInput);
          } catch (error) {
            await db.toolExecution.create({
              data: {
                conversationId: activeConversationId,
                toolName: name === LIST_TASKS_TOOL ? name : 'UNKNOWN',
                ...(sanitizedInput ? { input: sanitizedInput } : {}),
                status: 'FAILED',
                error: 'TOOL_EXECUTION_FAILED',
                durationMs: Date.now() - startedAt,
              },
            });
            throw error;
          }

          await db.toolExecution.create({
            data: {
              conversationId: activeConversationId,
              toolName: name,
              input: sanitizedInput ?? {},
              output: safeToolOutput(result),
              status: 'SUCCEEDED',
              durationMs: Date.now() - startedAt,
            },
          });
          return result;
        },
      };

      try {
        const reply = await createTaskAssistant(model, recordingRegistry).ask(question);
        await db.$transaction([
          db.message.create({
            data: {
              conversationId: activeConversationId,
              role: 'ASSISTANT',
              content: redactProviderSecret(reply.answer),
            },
          }),
          db.conversation.update({
            where: { id: activeConversationId },
            data: { status: 'ACTIVE' },
          }),
        ]);
        return { ...reply, conversationId: activeConversationId };
      } catch (error) {
        await db.conversation.update({
          where: { id: activeConversationId },
          data: { status: 'FAILED' },
        });
        throw error;
      }
    },
  };
}
