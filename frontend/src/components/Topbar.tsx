import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

type TopbarProps = {
  activeLabel: string;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onOpenMobileNav: () => void;
};

export default function Topbar({
  activeLabel,
  collapsed,
  onToggleCollapsed,
  onOpenMobileNav,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="top-left">
        <button
          type="button"
          className="icon-btn desktop-toggle"
          aria-label="Toggle navigation"
          onClick={onToggleCollapsed}
        >
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <button
          type="button"
          className="icon-btn mobile-toggle"
          aria-label="Open navigation"
          onClick={onOpenMobileNav}
        >
          <PanelLeftOpen size={19} />
        </button>
        <span className="crumb">CXOA</span>
        <ChevronRight size={14} />
        <span className="crumb-current">{activeLabel}</span>
      </div>
      <div className="top-right">
        <span className="environment">
          <span className="live-dot" /> UI preview
        </span>
        <span className="avatar">SR</span>
      </div>
    </header>
  );
}
