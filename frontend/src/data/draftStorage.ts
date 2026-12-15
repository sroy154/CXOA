import type { RecordItem } from '../types/workspace';

const storageKey = 'cxoa-ui-drafts-v1';

export function loadDrafts(): Record<string, RecordItem[]> {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}') as Record<
      string,
      RecordItem[]
    >;
  } catch {
    return {};
  }
}

export function saveDrafts(records: Record<string, RecordItem[]>) {
  localStorage.setItem(storageKey, JSON.stringify(records));
}
