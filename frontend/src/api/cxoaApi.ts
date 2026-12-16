export type ApiError = {
  code: string;
  message: string;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = body?.error as ApiError | undefined;
    throw new Error(error?.message || body?.message || 'The backend request failed');
  }
  return body as T;
}

type ApiRecord = {
  id: string;
  name?: string;
  title?: string;
  owner?: string;
  status?: string;
  endDate?: string;
  startDate?: string;
  notes?: string;
  description?: string;
  dueDate?: string;
  nextAction?: string;
};

export type ApiList<T> = {
  success: boolean;
  data: T[];
};

export type ApiItem<T> = {
  success: boolean;
  data: T;
};

type ApiModel = 'PlanningCycle' | 'Project' | 'Task';

export type TaskAssistantSource = {
  type: 'Task';
  id: string;
  title: string;
  fields: Partial<Record<'title' | 'owner' | 'status' | 'priority' | 'dueDate', string>>;
};

export type TaskAssistantReply = {
  status: 'answered' | 'no_results' | 'clarification_required';
  answer: string;
  sources: TaskAssistantSource[];
  totalMatched: number;
  truncated: boolean;
  conversationId: string;
};

function collectionPath(model: ApiModel) {
  if (model === 'PlanningCycle') return '/api/v1/cycles';
  if (model === 'Project') return '/api/v1/projects';
  return '/api/v1/tasks';
}

export async function askTaskAssistant(question: string, conversationId?: string) {
  return request<ApiItem<TaskAssistantReply>>('/api/v1/assistant/tasks/query', {
    method: 'POST',
    body: JSON.stringify({ question, ...(conversationId ? { conversationId } : {}) }),
  });
}

export async function listRecords(model: ApiModel) {
  const path = collectionPath(model);
  return request<ApiList<ApiRecord>>(path);
}

export async function createRecord(model: ApiModel, payload: Record<string, unknown>) {
  const path = collectionPath(model);
  return request<ApiItem<ApiRecord>>(path, { method: 'POST', body: JSON.stringify(payload) });
}

export async function updateRecord(model: ApiModel, id: string, payload: Record<string, unknown>) {
  const path = collectionPath(model);
  return request<ApiItem<ApiRecord>>(`${path}/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export async function deleteRecord(model: ApiModel, id: string) {
  const path = collectionPath(model);
  return request<ApiItem<ApiRecord>>(`${path}/${id}`, { method: 'DELETE' });
}
