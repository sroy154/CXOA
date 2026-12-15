import { Plus } from 'lucide-react';
import type { WorkspaceModule } from '../types/workspace';

type PageHeadingProps = {
  module: WorkspaceModule;
  onCreate: () => void;
};

export default function PageHeading({ module, onCreate }: PageHeadingProps) {
  const showCreate = module.id !== 'overview' && module.id !== 'assistant';
  const createLabel = module.label
    .toLowerCase()
    .replace(' & weekly execution', '')
    .replace(' & risks', '');

  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          {module.group.toUpperCase()} / 90-DAY OPERATING SYSTEM
        </div>
        <h1>{module.label}</h1>
        <p>{module.description}</p>
      </div>
      {showCreate && (
        <button type="button" className="primary-btn" onClick={onCreate}>
          <Plus size={17} /> New {createLabel}
        </button>
      )}
    </div>
  );
}
