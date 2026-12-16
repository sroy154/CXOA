import { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { Database } from './database.js';

const taskFilterShape = {
  status: z.enum(['DRAFT','PLANNED','ACTIVE','IN_PROGRESS','BLOCKED','COMPLETED','CANCELLED']).optional(),
  priority: z.enum(['LOW','MEDIUM','HIGH','CRITICAL']).optional(),
  owner: z.string().trim().min(1).optional(),
  cycleId: z.string().min(1).optional(),
  projectId: z.string().min(1).optional(),
  campaignId: z.string().min(1).optional(),
  dueBefore: z.iso.date().optional(),
  dueAfter: z.iso.date().optional(),
};

const taskFilterObject = z.object(taskFilterShape);

function validateDateRange(
  filters: z.infer<typeof taskFilterObject>,
  context: z.RefinementCtx,
) {
  if (filters.dueAfter && filters.dueBefore && filters.dueAfter > filters.dueBefore) {
    context.addIssue({
      code: 'custom',
      path: ['dueBefore'],
      message: 'dueBefore must be on or after dueAfter',
    });
  }
}

export const taskFiltersSchema = taskFilterObject.superRefine(validateDateRange);
export type TaskFilters = z.infer<typeof taskFiltersSchema>;

const assistantTaskFilterShape = {
  status: taskFilterShape.status,
  priority: taskFilterShape.priority,
  owner: taskFilterShape.owner,
  dueBefore: taskFilterShape.dueBefore,
  dueAfter: taskFilterShape.dueAfter,
};

export const assistantTaskFiltersSchema = z.strictObject(assistantTaskFilterShape).superRefine((filters, context) => {
  validateDateRange(filters, context);
  if (!Object.values(filters).some(value => value !== undefined)) {
    context.addIssue({
      code: 'custom',
      message: 'At least one Task filter is required',
    });
  }
});
export type AssistantTaskFilters = z.infer<typeof assistantTaskFiltersSchema>;

export const MAX_ASSISTANT_TASK_RESULTS = 20;

export const assistantTaskSelect = {
  id: true,
  title: true,
  owner: true,
  status: true,
  priority: true,
  dueDate: true,
} satisfies Prisma.TaskSelect;

export type AssistantTask = Prisma.TaskGetPayload<{ select: typeof assistantTaskSelect }>;
export type AssistantTaskQueryResult = {
  rows: AssistantTask[];
  totalMatched: number;
  truncated: boolean;
};

export function taskWhere(filters: TaskFilters): Prisma.TaskWhereInput {
  const where: Prisma.TaskWhereInput = {};
  if (filters.status !== undefined) where.status = filters.status;
  if (filters.priority !== undefined) where.priority = filters.priority;
  if (filters.owner !== undefined) where.owner = filters.owner;
  if (filters.cycleId !== undefined) where.cycleId = filters.cycleId;
  if (filters.projectId !== undefined) where.projectId = filters.projectId;
  if (filters.campaignId !== undefined) where.campaignId = filters.campaignId;
  if (filters.dueAfter !== undefined || filters.dueBefore !== undefined) {
    where.dueDate = {
      ...(filters.dueAfter === undefined ? {} : { gte: new Date(filters.dueAfter) }),
      ...(filters.dueBefore === undefined ? {} : { lte: new Date(filters.dueBefore) }),
    };
  }
  return where;
}

export async function listTasks(
  db: Database,
  filters: TaskFilters,
  limit: number,
  offset: number,
) {
  const where = taskWhere(filters);
  const [rows, total] = await db.$transaction([
    db.task.findMany({ where, take: limit, skip: offset, orderBy: { id: 'asc' } }),
    db.task.count({ where }),
  ]);
  return { rows, total };
}

export async function listAssistantTasks(db: Database, input: unknown): Promise<AssistantTaskQueryResult> {
  const filters = assistantTaskFiltersSchema.parse(input);
  const where = taskWhere(filters);
  const [rows, totalMatched] = await db.$transaction([
    db.task.findMany({
      where,
      select: assistantTaskSelect,
      take: MAX_ASSISTANT_TASK_RESULTS,
      orderBy: [
        { dueDate: { sort: 'asc', nulls: 'last' } },
        { id: 'asc' },
      ],
    }),
    db.task.count({ where }),
  ]);
  return {
    rows,
    totalMatched,
    truncated: totalMatched > rows.length,
  };
}
