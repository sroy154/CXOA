import type { LucideIcon } from 'lucide-react';

export type RecordItem = {
  id: string;
  title: string;
  owner: string;
  status: string;
  dueDate: string;
  notes: string;
};

export type RecordDraft = Omit<RecordItem, 'id'>;

export type WorkspaceModule = {
  id: string;
  label: string;
  icon: LucideIcon;
  group: string;
  description: string;
  fields: string[];
};
