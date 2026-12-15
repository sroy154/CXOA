import { useState } from 'react';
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

export default function App() {
  const [showLogin, setShowLogin] = useState(true);
  const [activeId, setActiveId] = useState('overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [records, setRecords] = useState<Record<string, RecordItem[]>>(loadDrafts);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const activeModule =
    modules.find((module) => module.id === activeId) ?? modules[0];
  const activeRecords = records[activeId] ?? [];
  const editingRecord = activeRecords.find((record) => record.id === editingId);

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

  function saveRecord(draft: RecordDraft) {
    const updatedRecords = editingId
      ? activeRecords.map((record) =>
          record.id === editingId ? { ...draft, id: editingId } : record,
        )
      : [{ ...draft, id: crypto.randomUUID() }, ...activeRecords];
    const updatedState = { ...records, [activeId]: updatedRecords };
    saveDrafts(updatedState);
    setRecords(updatedState);
    setDialogOpen(false);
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
                <strong>Frontend preview.</strong> The assistant is not
                connected to a backend.
              </div>
              <AssistantPage onNavigate={navigate} />
            </>
          ) : (
            <WorkspacePage
              module={activeModule}
              records={activeRecords}
              onCreate={openCreateDialog}
              onEdit={openEditDialog}
            />
          )}
          <footer className="footer">
            <span>CXOA · 90 Days CEO AI Operating System</span>
            <span>Prototype interface · No live data connection</span>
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
        />
      )}
    </div>
  );
}
