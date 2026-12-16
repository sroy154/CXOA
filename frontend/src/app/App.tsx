import { useEffect, useState } from 'react';
import RecordDialog from '../components/RecordDialog';
import PageHeading from '../components/PageHeading';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import { loadDrafts, saveDrafts } from '../data/draftStorage';
import { modules } from '../data/modules';
import AssistantPage from '../pages/AssistantPage';
import DashboardPage from '../pages/DashboardPage';
import LoginPage from '../pages/LoginPage';
import WorkspacePage from '../pages/WorkspacePage';
import type { RecordDraft, RecordItem } from '../types/workspace';
import { createRecord, deleteRecord, listRecords, updateRecord } from '../api/cxoaApi';

type ServerModule = 'cycles' | 'projects' | 'tasks';
type ApiModel = 'PlanningCycle' | 'Project' | 'Task';
const serverModules = new Set<ServerModule>(['cycles', 'projects', 'tasks']);

function apiModel(moduleId: ServerModule): ApiModel {
  if (moduleId === 'cycles') return 'PlanningCycle';
  if (moduleId === 'projects') return 'Project';
  return 'Task';
}

function loadLocalDrafts() {
  const drafts = loadDrafts();
  for (const moduleId of serverModules) delete drafts[moduleId];
  return drafts;
}

function saveLocalDrafts(records: Record<string, RecordItem[]>) {
  const drafts = Object.fromEntries(
    Object.entries(records).filter(([moduleId]) => !serverModules.has(moduleId as ServerModule)),
  );
  saveDrafts(drafts);
}

function toStatusLabel(status?: string) {
  const labels: Record<string,string> = {
    DRAFT:'Draft', PLANNED:'Planned', ACTIVE:'Active', IN_PROGRESS:'In Progress',
    BLOCKED:'Blocked', COMPLETED:'Completed', CANCELLED:'Cancelled',
  };
  return status ? labels[status] ?? status : 'Draft';
}

function toStatusValue(status: string) {
  return status.trim().toUpperCase().replaceAll(' ', '_');
}

function serverRecord(record: any, moduleId: ServerModule): RecordItem {
  return {
    id: record.id,
    title: record.name ?? record.title ?? '',
    owner: record.owner ?? '',
    status: toStatusLabel(record.status),
    dueDate: record.dueDate || record.endDate ? String(record.dueDate ?? record.endDate).slice(0,10) : '',
    notes: moduleId === 'cycles' ? (record.notes ?? '') : (record.nextAction ?? record.description ?? ''),
    startDate: record.startDate ? String(record.startDate).slice(0,10) : '',
  };
}

export default function App() {
  const [showLogin, setShowLogin] = useState(true);
  const [activeId, setActiveId] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [records, setRecords] = useState<Record<string, RecordItem[]>>(loadLocalDrafts);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeModule =
    modules.find((module) => module.id === activeId) ?? modules[0];
  const activeRecords = records[activeId] ?? [];
  const editingRecord = activeRecords.find((record) => record.id === editingId);

  useEffect(() => {
    if (!serverModules.has(activeId as ServerModule)) return;
    let cancelled = false;
    setRecords((current) => ({...current,[activeId]:[]}));
    setLoading(true);
    setApiError('');
    const model = apiModel(activeId as ServerModule);
    listRecords(model)
      .then((response) => {
        if (cancelled) return;
        const mapped = response.data.map((record) =>
          serverRecord(record, activeId as ServerModule),
        );
        setRecords((current) => ({...current,[activeId]:mapped}));
      })
      .catch((error: unknown) => {
        if (!cancelled) setApiError(error instanceof Error ? error.message : 'Unable to load records');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled=true; };
  }, [activeId]);

  function navigate(id: string) {
    setActiveId(id);
    setMobileOpen(false);
  }

  function openCreateDialog() {
    setEditingId(null);
    setDialogOpen(true);
  }

  function openEditDialog(record: RecordItem) {
    setEditingId(record.id);
    setDialogOpen(true);
  }

  async function saveRecord(draft: RecordDraft) {
    setApiError('');
    setFeedback('');
    if (!serverModules.has(activeId as ServerModule)) {
      const updatedRecords = editingId
        ? activeRecords.map((record) =>
            record.id === editingId ? { ...draft, id: editingId } : record,
          )
        : [{ ...draft, id: crypto.randomUUID() }, ...activeRecords];
      const updatedState = { ...records, [activeId]: updatedRecords };
      saveLocalDrafts(updatedState);
      setRecords(updatedState);
      setDialogOpen(false);
      return;
    }

    const model = apiModel(activeId as ServerModule);
    const payload: Record<string, unknown> = activeId === 'cycles'
      ? {
          name:draft.title,
          startDate:draft.startDate,
          endDate:draft.dueDate,
          status:toStatusValue(draft.status),
          notes:draft.notes,
        }
      : activeId === 'tasks'
        ? {
            title:draft.title,
            owner:draft.owner || null,
            status:toStatusValue(draft.status),
            dueDate:draft.dueDate || null,
            nextAction:draft.notes || null,
          }
      : {
          name:draft.title,
          owner:draft.owner || null,
          status:toStatusValue(draft.status),
          endDate:draft.dueDate || null,
          description:draft.notes,
        };
    if (!payload.endDate) delete payload.endDate;
    if (!payload.startDate) delete payload.startDate;

    setSaving(true);
    try {
      const response = editingId
        ? await updateRecord(model, editingId, payload)
        : await createRecord(model, payload);
      setRecords((current) => ({
        ...current,
        [activeId]: editingId
          ? current[activeId].map((record) => record.id === editingId ? serverRecord(response.data, activeId as ServerModule) : record)
          : [serverRecord(response.data, activeId as ServerModule), ...(current[activeId] ?? [])],
      }));
      setDialogOpen(false);
      setFeedback(editingId ? 'Record updated successfully.' : 'Record saved successfully.');
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Unable to save the record');
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord(id: string) {
    if (!serverModules.has(activeId as ServerModule)) return;
    setApiError('');
    setFeedback('');
    const model = apiModel(activeId as ServerModule);
    setSaving(true);
    try {
      await deleteRecord(model, id);
      setRecords((current) => ({
        ...current,
        [activeId]: (current[activeId] ?? []).filter((record) => record.id !== id),
      }));
      setDialogOpen(false);
      setFeedback('Record deleted successfully.');
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Unable to delete the record');
    } finally {
      setSaving(false);
    }
  }

  if (showLogin) {
    return <LoginPage onContinueToPreview={() => setShowLogin(false)} />;
  }

  return (
    <div className="shell">
      <Sidebar
        activeId={activeId}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onNavigate={navigate}
      />
      {mobileOpen && (
        <button
          type="button"
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className="workspace">
        <Topbar
          activeLabel={activeModule.label}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed(!collapsed)}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="main">
          <PageHeading module={activeModule} onCreate={openCreateDialog} />
          {activeId === 'overview' ? (
            <DashboardPage records={records} onNavigate={navigate} />
          ) : activeId === 'assistant' ? (
            <>
              <div className="notice">
                <strong>Read-only Task lookup.</strong> Ask about Tasks by
                status, priority, owner, or due-date range. Development use
                only; no personal identity or authorization is available.
              </div>
              <AssistantPage onNavigate={navigate} />
            </>
          ) : (
            <WorkspacePage
              module={activeModule}
              records={activeRecords}
              onCreate={openCreateDialog}
              onEdit={openEditDialog}
              loading={loading}
              serverBacked={serverModules.has(activeId as ServerModule)}
              error={dialogOpen ? undefined : apiError}
              feedback={feedback}
            />
          )}
          <footer className="footer">
            <span>CXOA · 90 Days CEO AI Operating System</span>
            <span>
              {serverModules.has(activeId as ServerModule)
                ? 'Database-backed workspace · Development access only'
                : 'Prototype interface · Other workspaces remain local drafts'}
            </span>
          </footer>
        </main>
      </div>
      {dialogOpen && (
        <RecordDialog
          key={editingId ?? 'new'}
          module={activeModule}
          record={editingRecord}
          onClose={() => setDialogOpen(false)}
          onSave={saveRecord}
          onDelete={serverModules.has(activeId as ServerModule) ? removeRecord : undefined}
          saving={saving}
          error={apiError}
        />
      )}
    </div>
  );
}
