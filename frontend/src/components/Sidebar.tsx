import { modules, moduleGroups } from '../data/modules';

type SidebarProps = {
  activeId: string;
  collapsed: boolean;
  mobileOpen: boolean;
  onNavigate: (id: string) => void;
};

export default function Sidebar({
  activeId,
  collapsed,
  mobileOpen,
  onNavigate,
}: SidebarProps) {
  const serverBacked = ['cycles', 'projects', 'tasks'].includes(activeId);
  const className = [
    'sidebar',
    collapsed ? 'compact' : '',
    mobileOpen ? 'mobile-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <aside className={className}>
      <div className="brand">
        <div className="brand-icon">
          C<span>✦</span>
        </div>
        {!collapsed && (
          <div>
            <strong>CXOA</strong>
            <small>CEO operating system</small>
          </div>
        )}
      </div>
      <div className="nav-scroll">
        {moduleGroups.map((group) => (
          <div className="nav-group" key={group}>
            {!collapsed && <div className="nav-caption">{group}</div>}
            {modules
              .filter((module) => module.group === group)
              .map((module) => (
                <button
                  type="button"
                  title={module.label}
                  className={`nav-link ${activeId === module.id ? 'selected' : ''}`}
                  key={module.id}
                  onClick={() => onNavigate(module.id)}
                >
                  <module.icon size={18} strokeWidth={1.8} />
                  {!collapsed && <span>{module.label}</span>}
                </button>
              ))}
          </div>
        ))}
      </div>
      <div className="sidebar-bottom">
        <span className="live-dot" />
        {!collapsed && (
          <span>
            Local prototype
            <small>{serverBacked ? 'Backend connected' : 'Frontend-only preview'}</small>
          </span>
        )}
      </div>
    </aside>
  );
}
