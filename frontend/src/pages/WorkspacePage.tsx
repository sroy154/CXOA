import { useMemo, useState } from 'react';
import { ArrowUpRight, Database, Search } from 'lucide-react';
import type { RecordItem, WorkspaceModule } from '../types/workspace';

type WorkspacePageProps = {
  module: WorkspaceModule;
  records: RecordItem[];
  onCreate: () => void;
  onEdit: (record: RecordItem) => void;
};

const dateLabel = (value: string) =>
  value
    ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Not scheduled';

export default function WorkspacePage({
  module,
  records,
  onCreate,
  onEdit,
}: WorkspacePageProps) {
  const [query, setQuery] = useState('');
  const filteredRecords = useMemo(
    () =>
      records.filter((record) =>
        [record.title, record.owner, record.status, record.notes]
          .join(' ')
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [records, query],
  );
  const Icon = module.icon;

  return (
    <>
      <div className="notice">
        <Database size={17} />
        <span>
          <strong>Frontend preview.</strong> Draft records are stored only in
          this browser. PostgreSQL and Prisma are not connected yet.
        </span>
      </div>
      <div className="table-toolbar">
        <div className="search-wrap">
          <Search size={17} />
          <input
            aria-label="Search records"
            placeholder={`Search ${module.label.toLowerCase()}…`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <span>
          {filteredRecords.length}{' '}
          {filteredRecords.length === 1 ? 'record' : 'records'}
        </span>
      </div>
      {filteredRecords.length > 0 ? (
        <div className="record-list">
          <div className="record-head">
            <span>Record</span>
            <span>Owner</span>
            <span>Status</span>
            <span>Due</span>
            <span />
          </div>
          {filteredRecords.map((record) => (
            <button
              type="button"
              className="record-row"
              key={record.id}
              onClick={() => onEdit(record)}
            >
              <span className="record-title">
                {record.title}
                <small>{record.notes || 'No notes added'}</small>
              </span>
              <span>{record.owner || 'Unassigned'}</span>
              <span>
                <i
                  className={`status ${record.status
                    .toLowerCase()
                    .replaceAll(' ', '-')}`}
                >
                  {record.status}
                </i>
              </span>
              <span>{dateLabel(record.dueDate)}</span>
              <ArrowUpRight size={16} />
            </button>
          ))}
        </div>
      ) : (
        <div className="empty-panel">
          <div className="empty-icon"><Icon size={27} /></div>
          <h2>{query ? 'No matching records' : 'Start with one clear record'}</h2>
          <p>
            {query
              ? 'Try a different search term.'
              : 'Create a draft to shape this workspace. Records stay in your browser until the API is connected.'}
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => (query ? setQuery('') : onCreate())}
          >
            {query ? 'Clear search' : 'Create first record'}{' '}
            <ArrowUpRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
