import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import type {
  RecordDraft,
  RecordItem,
  WorkspaceModule,
} from '../types/workspace';

type RecordDialogProps = {
  module: WorkspaceModule;
  record?: RecordItem;
  onClose: () => void;
  onSave: (draft: RecordDraft) => void;
  onDelete?: (id: string) => void;
  saving?: boolean;
  error?: string;
};

const statuses = [
  'Draft',
  'Planned',
  'Active',
  'In Progress',
  'Blocked',
  'Completed',
  'Cancelled',
];

export default function RecordDialog({
  module,
  record,
  onClose,
  onSave,
  onDelete,
  saving = false,
  error,
}: RecordDialogProps) {
  const [form, setForm] = useState<RecordDraft>({
    title: record?.title ?? '',
    owner: record?.owner ?? '',
    status: record?.status ?? 'Planned',
    dueDate: record?.dueDate ?? '',
    notes: record?.notes ?? '',
    startDate: record?.startDate ?? '',
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) return;
    onSave({ ...form, title: form.title.trim() });
  }

  return (
    <div
      className="modal-layer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="modal" onSubmit={handleSubmit}>
        <div className="modal-top">
          <div>
            <span className="eyebrow">{module.id === 'cycles' || module.id === 'projects' || module.id === 'tasks' ? 'DATABASE RECORD' : 'LOCAL DRAFT'}</span>
            <h2>{record ? 'Edit' : 'New'} {module.label}</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        <div className="modal-fields">
          {error && <div className="notice" role="alert">{error}</div>}
          <label>
            Title / name <span>*</span>
            <input
              required
              autoFocus
              maxLength={160}
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              placeholder="A clear, specific outcome"
            />
          </label>
          <label>
            Accountable owner
            <input
              maxLength={100}
              value={form.owner}
              onChange={(event) =>
                setForm({ ...form, owner: event.target.value })
              }
              placeholder="Name or role"
            />
          </label>
          {module.id === 'cycles' && (
            <label>
              Start date
              <input
                type="date"
                required
                value={form.startDate ?? ''}
                onChange={(event) =>
                  setForm({ ...form, startDate: event.target.value })
                }
              />
            </label>
          )}
          <div className="field-pair">
            <label>
              Status
              <select
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label>
              Due / review date
              <input
                type="date"
                required={module.id === 'cycles'}
                value={form.dueDate}
                onChange={(event) =>
                  setForm({ ...form, dueDate: event.target.value })
                }
              />
            </label>
          </div>
          <label>
            Notes / next action
            <textarea
              rows={4}
              maxLength={3000}
              value={form.notes}
              onChange={(event) =>
                setForm({ ...form, notes: event.target.value })
              }
              placeholder="What must happen next, and what evidence is needed?"
            />
          </label>
          <div className="field-hint">
            <AlertCircle size={15} />
            {module.id === 'cycles' || module.id === 'projects' || module.id === 'tasks'
              ? 'Changes are saved through the backend and PostgreSQL.'
              : 'Preview form only. Final fields and validation will follow the Prisma model and backend service.'}
          </div>
        </div>
        <div className="modal-actions">
          {record && onDelete && (
            <button
              type="button"
              className="outline-btn"
              disabled={saving}
              onClick={() => {
                if (window.confirm('Delete this server-backed record?')) onDelete(record.id);
              }}
            >
              Delete
            </button>
          )}
          <button type="button" className="outline-btn" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="primary-btn" type="submit" disabled={saving}>
            <Check size={16} /> {saving ? 'Saving...' : module.id === 'cycles' || module.id === 'projects' || module.id === 'tasks' ? 'Save record' : 'Save local draft'}
          </button>
        </div>
      </form>
    </div>
  );
}
