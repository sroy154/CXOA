import {
  ArrowUpRight,
  CheckCircle2,
  Database,
} from 'lucide-react';
import { modules } from '../data/modules';
import type { RecordItem } from '../types/workspace';

type DashboardPageProps = {
  records: Record<string, RecordItem[]>;
  onNavigate: (id: string) => void;
};

export default function DashboardPage({
  records,
  onNavigate,
}: DashboardPageProps) {
  const allRecords = Object.values(records).flat();
  const openRecords = allRecords.filter((record) => record.status !== 'Completed');
  const overdueRecords = openRecords.filter(
    (record) =>
      record.dueDate && record.dueDate < new Date().toISOString().slice(0, 10),
  );
  const shortcuts = ['cycles', 'priorities', 'tasks', 'kpis', 'decisions', 'assistant'];

  return (
    <>
      <div className="notice">
        <Database size={17} />
        <span>
          <strong>Frontend preview.</strong> Draft records are stored only in
          this browser. PostgreSQL and Prisma are not connected yet. No business
          metrics are invented.
        </span>
      </div>
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="pulse" /> EXECUTIVE WORKSPACE
          </div>
          <h2>
            Make the next 90 days <em>count.</em>
          </h2>
          <p>
            Turn strategic intent into clear ownership, measurable execution
            and timely decisions. Start with a cycle, then work through
            priorities and weekly tasks.
          </p>
          <button onClick={() => onNavigate('cycles')} className="hero-btn">
            Set up a planning cycle <ArrowUpRight size={17} />
          </button>
        </div>
        <div className="orbit" aria-hidden="true">
          <div className="orbit-ring">
            <span className="orbit-core">
              90<span>DAYS</span>
            </span>
          </div>
          <span className="orbit-label top">PLAN</span>
          <span className="orbit-label right">EXECUTE</span>
          <span className="orbit-label bottom">REVIEW</span>
        </div>
      </section>
      <div className="stats">
        <div className="stat">
          <span>Draft records</span>
          <strong>{allRecords.length}</strong>
          <small>Saved in this browser</small>
        </div>
        <div className="stat">
          <span>Open items</span>
          <strong>{openRecords.length}</strong>
          <small>Not yet completed</small>
        </div>
        <div className="stat">
          <span>Overdue items</span>
          <strong>{overdueRecords.length}</strong>
          <small>Need a new due date or action</small>
        </div>
        <div className="stat">
          <span>Completed items</span>
          <strong>{allRecords.length - openRecords.length}</strong>
          <small>Local preview only</small>
        </div>
      </div>
      <div className="section-title">
        <div>
          <span className="eyebrow">OPERATING RHYTHM</span>
          <h3>Your core workspaces</h3>
        </div>
        <span>Start small. Build the system as you use it.</span>
      </div>
      <div className="quick-grid">
        {shortcuts.map((id) => {
          const module = modules.find((candidate) => candidate.id === id);
          if (!module) return null;
          return (
            <button
              key={module.id}
              className="quick-card"
              onClick={() => onNavigate(module.id)}
            >
              <span className="quick-icon"><module.icon size={21} /></span>
              <strong>{module.label}</strong>
              <p>{module.description}</p>
              <span className="card-link">
                Open workspace <ArrowUpRight size={16} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="bottom-note">
        <CheckCircle2 size={18} />
        <div>
          <strong>Ready for backend integration</strong>
          <p>
            UI workspaces follow the Prisma model names. The backend will own
            validation, audit, KPI calculations and AI actions.
          </p>
        </div>
      </div>
    </>
  );
}
