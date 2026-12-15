import { ArrowUpRight, BrainCircuit } from 'lucide-react';

type AssistantPageProps = {
  onNavigate: (id: string) => void;
};

export default function AssistantPage({ onNavigate }: AssistantPageProps) {
  return (
    <div className="empty-panel assistant-panel">
      <BrainCircuit size={32} />
      <h2>CEO intelligence, without guesswork.</h2>
      <p>
        The AI orchestrator is not connected yet. When the backend is ready,
        this workspace will use validated tools and evidence from PostgreSQL,
        not hard-coded recommendations.
      </p>
      <button onClick={() => onNavigate('kpis')} className="outline-btn">
        Explore KPI scorecard <ArrowUpRight size={16} />
      </button>
    </div>
  );
}
