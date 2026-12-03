import {CheckCircle2, Clock, LayoutDashboard, ListChecks, Plus, X} from 'lucide-react';
import {DashboardSection} from '../types/task';

interface SidebarProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
  onOpenAddModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeSection,
  onSelectSection,
  counts,
  onOpenAddModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const completionRate =
    counts.all > 0 ? Math.round((counts.completed / counts.all) * 100) : 0;

  const navItems: Array<{
    id: DashboardSection;
    label: string;
    count: number;
    icon: typeof LayoutDashboard;
    activeSurface: string;
  }> = [
    {
      id: 'overview',
      label: 'Dashboard',
      count: counts.all,
      icon: LayoutDashboard,
      activeSurface: 'bg-[#EEF2FF] text-[#312E81]',
    },
    {
      id: 'all',
      label: 'All Tasks',
      count: counts.all,
      icon: ListChecks,
      activeSurface: 'bg-[#EEF2FF] text-[#312E81]',
    },
    {
      id: 'pending',
      label: 'Pending Tasks',
      count: counts.pending,
      icon: Clock,
      activeSurface: 'bg-[#FFF4E8] text-[#9A3412]',
    },
    {
      id: 'completed',
      label: 'Completed Tasks',
      count: counts.completed,
      icon: CheckCircle2,
      activeSurface: 'bg-[#ECFDF5] text-[#065F46]',
    },
  ];

  const handleSelect = (id: DashboardSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6 border-r border-[#E6EAF2]">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <span className="font-display text-lg font-bold tracking-tight text-[#1E2433] whitespace-nowrap shrink-0">
            My To-Do List
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenAddModal();
          }}
          className="mb-6 flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#4338CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add New Task</span>
        </button>

        <nav aria-label="Task sections" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer ${
                  isActive
                    ? item.activeSurface
                    : 'text-[#475569] hover:bg-[#F4F6FB] hover:text-[#1E2433]'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'font-semibold opacity-90' : 'text-[#64748B]'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-8 rounded-xl border border-[#E6EAF2] bg-[#F8F9FC] p-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-semibold text-[#334155]">Study Progress</span>
          <span className="font-mono text-xs font-semibold tabular-nums text-[#312E81]">
            {completionRate}%
          </span>
        </div>
        <div
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
          role="progressbar"
          aria-valuenow={completionRate}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Task completion progress"
        >
          <div
            className="h-full rounded-full bg-[#4F46E5] transition-transform duration-200 origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${completionRate / 100})`,
            }}
          />
        </div>
        <p className="mt-2.5 text-xs text-[#64748B] tabular-nums">
          {counts.completed} of {counts.all} {counts.all === 1 ? 'task' : 'tasks'} completed
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-[260px] lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-[#0F172A]/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
