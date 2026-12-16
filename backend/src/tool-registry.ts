import { z } from 'zod';
import type { Database } from './database.js';
import { assistantTaskFiltersSchema, listAssistantTasks, type AssistantTaskQueryResult } from './task-query.js';

export const LIST_TASKS_TOOL = 'list_tasks';
export const LIST_TASKS_TOOL_DESCRIPTION = 'Find Tasks by status, priority, owner, or due-date range.';

type RegisteredTool = {
  name: string;
  description: string;
  inputSchema: z.ZodType;
  execute: (input: unknown) => Promise<AssistantTaskQueryResult>;
};

export class UnknownToolError extends Error {
  constructor(name: string) {
    super(`Unknown tool: ${name}`);
    this.name = 'UnknownToolError';
  }
}

export function createToolRegistry(db: Database) {
  const tools = new Map<string, RegisteredTool>([
    [LIST_TASKS_TOOL, {
      name: LIST_TASKS_TOOL,
      description: LIST_TASKS_TOOL_DESCRIPTION,
      inputSchema: assistantTaskFiltersSchema,
      execute: input => listAssistantTasks(db, input),
    }],
  ]);

  return {
    definitions(): Omit<RegisteredTool, 'execute'>[] {
      return [...tools.values()].map(({ name, description, inputSchema }) => ({
        name,
        description,
        inputSchema,
      }));
    },
    async execute(name: string, input: unknown): Promise<AssistantTaskQueryResult> {
      const tool = tools.get(name);
      if (!tool) throw new UnknownToolError(name);
      return tool.execute(input);
    },
  };
}
