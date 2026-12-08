import {
  LayoutDashboard,
  BarChart3,
  Network,
  Compass,
  Sparkles,
  Info,
  ChevronLeft,
  ChevronRight,
  X,
  Database,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
  { id: 'eda', label: 'Exploratory Analysis', icon: BarChart3, badge: '14' },
  { id: 'ml', label: 'ML & Clustering', icon: Network, badge: 'k=7' },
  { id: 'explorer', label: 'Content Explorer', icon: Compass, badge: '7,787' },
  { id: 'similarity', label: 'Similar Discovery', icon: Sparkles, badge: 'TF-IDF' },
  { id: 'about', label: 'About Project', icon: Info, badge: null },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const navContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#0E0E11]/95 border-r border-white/[0.08] backdrop-blur-xl">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.07] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectTab('overview');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left group min-w-0"
        >
          {!collapsed || isMobile ? (
            <div className="flex flex-col">
              <img
                src="/assets/netflix-wordmark.svg"
                alt="Netflix wordmark"
                className="h-5 w-auto object-contain object-left"
              />
              <span className="text-[10px] font-semibold tracking-[0.22em] text-zinc-400 uppercase mt-1">
                Content Intelligence
              </span>
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#E50914] flex items-center justify-center font-display text-xl text-white tracking-wider shadow-redGlow mx-auto">
              N
            </div>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation items */}
      <nav aria-label="Primary navigation" className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                if (isMobile) onCloseMobile();
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`w-full relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-[#E50914]/20 via-[#E50914]/10 to-transparent text-white border border-[#E50914]/35'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05] border border-transparent'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#E50914]" />
              )}
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#E50914]' : 'text-zinc-400'
                }`}
              />
              {(!collapsed || isMobile) && (
                <>
                  <span className="truncate flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                        active
                          ? 'bg-[#E50914]/25 text-red-200'
                          : 'bg-white/[0.06] text-zinc-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom disclaimer / snapshot card */}
      <div className="p-3 border-t border-white/[0.07] shrink-0">
        {!collapsed || isMobile ? (
          <div className="rounded-xl p-3 bg-white/[0.03] border border-white/[0.06] space-y-1.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-zinc-200">
              <Database className="w-3.5 h-3.5 text-[#E50914]" />
              <span>Historical Snapshot</span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              7,787 titles (up to 2021). Independent Labmentix ML internship project — not affiliated with Netflix.
            </p>
          </div>
        ) : (
          <div
            title="Independent educational project • Historical dataset (7,787 titles)"
            className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-zinc-400"
          >
            <Database className="w-4 h-4" />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 sticky top-0 h-screen z-30 ${
          collapsed ? 'w-[72px]' : 'w-[272px]'
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            {navContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
