import {ArrowUpDown, Menu, Plus, RotateCcw, Search, X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Sidebar} from './components/Sidebar';
import {TaskModal} from './components/TaskModal';
import {TaskSection} from './components/TaskSection';
import {useTasks} from './hooks/useTasks';
import {DashboardSection, SortOption, Task, TaskFormData} from './types/task';

export default function App() {
  const {
    tasks,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    restoreTask,
    clearCompleted,
  } = useTasks();

  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [recentlyDeleted, setRecentlyDeleted] = useState<Task | null>(null);

  useEffect(() => {
    if (!recentlyDeleted) return;
    const timer = window.setTimeout(() => {
      setRecentlyDeleted(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [recentlyDeleted]);

  const counts = useMemo(() => {
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.length - completed;
    return {
      all: tasks.length,
      pending,
      completed,
    };
  }, [tasks]);

  const filteredAndSortedTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? tasks.filter(
          (t) =>
            t.title.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query),
        )
      : tasks;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt);
      }
      // sortBy === 'dueDate': tasks with dates come first chronologically, then undated
      if (a.dueDate && b.dueDate) {
        const cmp = a.dueDate.localeCompare(b.dueDate);
        if (cmp !== 0) return cmp;
      } else if (a.dueDate && !b.dueDate) {
        return -1;
      } else if (!a.dueDate && b.dueDate) {
        return 1;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, searchQuery, sortBy]);

  const pendingTasks = useMemo(
    () => filteredAndSortedTasks.filter((t) => t.status === 'pending'),
    [filteredAndSortedTasks],
  );

  const completedTasks = useMemo(
    () => filteredAndSortedTasks.filter((t) => t.status === 'completed'),
    [filteredAndSortedTasks],
  );

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleModalSubmit = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask(data);
    }
  };

  const handleDeleteTask = (id: string) => {
    const removed = deleteTask(id);
    if (removed) {
      setRecentlyDeleted(removed);
    }
  };

  const handleUndoDelete = () => {
    if (recentlyDeleted) {
      restoreTask(recentlyDeleted);
      setRecentlyDeleted(null);
    }
  };

  const sectionHeadingMap: Record<DashboardSection, string> = {
    overview: 'Student Task Dashboard',
    all: 'All Tasks',
    pending: 'Pending Tasks',
    completed: 'Completed Tasks',
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#1E2433] flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        counts={counts}
        onOpenAddModal={handleOpenAddModal}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[#E6EAF2] bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6EAF2] bg-[#FAFBFD] text-[#334155] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1E2433] truncate">
                  {sectionHeadingMap[activeSection]}
                </h1>
                <p className="text-xs text-[#64748B] truncate">
                  {todayFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#4338CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>Add Task</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 space-y-6">
          {/* Task Counter Summary Strip */}
          <section aria-label="Task counters" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveSection('all')}
              className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
                activeSection === 'all'
                  ? 'border-[#818CF8] bg-[#EEF2FF]'
                  : 'border-[#DDE4FF] bg-[#F4F6FF] hover:border-[#A5B4FC]'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#3730A3]">Total Tasks</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#1E1B4B]">
                  {counts.all}
                </p>
                <p className="mt-1 text-xs text-[#4338CA]">All scheduled items</p>
              </div>
              <span className="text-xs font-medium text-[#3730A3] whitespace-nowrap">
                View all
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('pending')}
              className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                activeSection === 'pending'
                  ? 'border-[#FB923C] bg-[#FFF4E8]'
                  : 'border-[#FDE2C8] bg-[#FFF8F1] hover:border-[#FDBA74]'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#9A3412]">Pending Tasks</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#431407]">
                  {counts.pending}
                </p>
                <p className="mt-1 text-xs text-[#9A3412]">Remaining to complete</p>
              </div>
              <span className="text-xs font-medium text-[#9A3412] whitespace-nowrap">
                Filter pending
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('completed')}
              className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] ${
                activeSection === 'completed'
                  ? 'border-[#34D399] bg-[#ECFDF5]'
                  : 'border-[#CBEFE0] bg-[#F2FCF7] hover:border-[#6EE7B7]'
              }`}
            >
              <div>
                <p className="text-xs font-semibold text-[#065F46]">Completed Tasks</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#022C22]">
                  {counts.completed}
                </p>
                <p className="mt-1 text-xs text-[#047857]">Finished assignments</p>
              </div>
              <span className="text-xs font-medium text-[#065F46] whitespace-nowrap">
                Filter done
              </span>
            </button>
          </section>

          {/* Controls Toolbar: Section Switcher + Search + Sort */}
          <section
            aria-label="Task filtering and search"
            className="flex flex-col gap-3 rounded-2xl border border-[#E6EAF2] bg-white p-3.5 sm:p-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div
              role="tablist"
              aria-label="Task view sections"
              className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[#F4F6FB] p-1"
            >
              {(
                [
                  {id: 'overview', label: 'All Sections'},
                  {id: 'all', label: `All Tasks (${counts.all})`},
                  {id: 'pending', label: `Pending (${counts.pending})`},
                  {id: 'completed', label: `Completed (${counts.completed})`},
                ] as const
              ).map((tab) => {
                const selected = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveSection(tab.id)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#4F46E5] ${
                      selected
                        ? 'bg-white text-[#1E2433] shadow-xs'
                        : 'text-[#475569] hover:text-[#1E2433]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  aria-label="Search tasks by title or description"
                  className="w-full min-h-[40px] rounded-xl border border-[#DCE2EE] bg-[#FAFBFD] pl-9 pr-8 py-2 text-sm text-[#1E2433] placeholder:text-[#94A3B8] transition-colors focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#1E2433] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="sort-tasks-select" className="sr-only">
                  Sort tasks
                </label>
                <div className="relative flex items-center">
                  <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#64748B]" />
                  <select
                    id="sort-tasks-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="min-h-[40px] rounded-xl border border-[#DCE2EE] bg-[#FAFBFD] pl-8 pr-7 py-2 text-xs font-medium text-[#334155] transition-colors focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 cursor-pointer"
                  >
                    <option value="dueDate">Sort: Due Date</option>
                    <option value="newest">Sort: Recently Added</option>
                    <option value="title">Sort: Title (A–Z)</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          {/* Task Sections */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 items-start">
                <TaskSection
                  id="pending-tasks"
                  title="Pending Tasks"
                  subtitle="Assignments and study goals left to finish"
                  tasks={pendingTasks}
                  tone="pending"
                  emptyTitle={hasSearch ? 'No matching pending tasks' : 'All caught up'}
                  emptyDescription={
                    hasSearch
                      ? 'Try adjusting your search keywords to find pending tasks.'
                      : 'You have no pending tasks right now. Add a new task to plan your study schedule.'
                  }
                  onToggleStatus={toggleTaskStatus}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  onAddTask={hasSearch ? undefined : handleOpenAddModal}
                />

                <TaskSection
                  id="completed-tasks"
                  title="Completed Tasks"
                  subtitle="Finished work kept for your daily record"
                  tasks={completedTasks}
                  tone="completed"
                  emptyTitle={
                    hasSearch ? 'No matching completed tasks' : 'No completed tasks yet'
                  }
                  emptyDescription={
                    hasSearch
                      ? 'No completed tasks match your current search filter.'
                      : 'Check off any task from your list once you finish it to see it recorded here.'
                  }
                  onToggleStatus={toggleTaskStatus}
                  onEdit={handleOpenEditModal}
                  onDelete={handleDeleteTask}
                  headerAction={
                    completedTasks.length > 0 && !hasSearch ? (
                      <button
                        type="button"
                        onClick={clearCompleted}
                        className="min-h-[34px] rounded-lg border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] cursor-pointer whitespace-nowrap"
                      >
                        Clear Completed
                      </button>
                    ) : null
                  }
                />
              </div>

              <TaskSection
                id="all-tasks"
                title="All Tasks"
                subtitle="Complete list of all pending and completed tasks"
                tasks={filteredAndSortedTasks}
                tone="all"
                emptyTitle={hasSearch ? 'No tasks match your search' : 'Your task list is empty'}
                emptyDescription={
                  hasSearch
                    ? 'Clear the search box or try a different keyword.'
                    : 'Create your first study task with a title, notes, and due date.'
                }
                onToggleStatus={toggleTaskStatus}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onAddTask={hasSearch ? undefined : handleOpenAddModal}
              />
            </div>
          )}

          {activeSection === 'all' && (
            <TaskSection
              id="all-tasks-view"
              title="All Tasks"
              subtitle="Complete list of all pending and completed tasks"
              tasks={filteredAndSortedTasks}
              tone="all"
              emptyTitle={hasSearch ? 'No tasks match your search' : 'Your task list is empty'}
              emptyDescription={
                hasSearch
                  ? 'Clear the search box or try a different keyword.'
                  : 'Create your first study task with a title, notes, and due date.'
              }
              onToggleStatus={toggleTaskStatus}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTask}
              onAddTask={hasSearch ? undefined : handleOpenAddModal}
            />
          )}

          {activeSection === 'pending' && (
            <TaskSection
              id="pending-tasks-view"
              title="Pending Tasks"
              subtitle="Assignments and study goals left to finish"
              tasks={pendingTasks}
              tone="pending"
              emptyTitle={hasSearch ? 'No matching pending tasks' : 'All caught up'}
              emptyDescription={
                hasSearch
                  ? 'Try adjusting your search keywords to find pending tasks.'
                  : 'You have no pending tasks right now. Add a new task to plan your study schedule.'
              }
              onToggleStatus={toggleTaskStatus}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTask}
              onAddTask={hasSearch ? undefined : handleOpenAddModal}
            />
          )}

          {activeSection === 'completed' && (
            <TaskSection
              id="completed-tasks-view"
              title="Completed Tasks"
              subtitle="Finished work kept for your daily record"
              tasks={completedTasks}
              tone="completed"
              emptyTitle={
                hasSearch ? 'No matching completed tasks' : 'No completed tasks yet'
              }
              emptyDescription={
                hasSearch
                  ? 'No completed tasks match your current search filter.'
                  : 'Check off any task from your list once you finish it to see it recorded here.'
              }
              onToggleStatus={toggleTaskStatus}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTask}
              headerAction={
                completedTasks.length > 0 && !hasSearch ? (
                  <button
                    type="button"
                    onClick={clearCompleted}
                    className="min-h-[34px] rounded-lg border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#D1FAE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669] cursor-pointer whitespace-nowrap"
                  >
                    Clear Completed
                  </button>
                ) : null
              }
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={modalOpen}
        editingTask={editingTask}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleModalSubmit}
      />

      {recentlyDeleted && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-xl border border-[#CBD5E1] bg-[#1E2433] px-4 py-3 text-sm text-white shadow-lg"
        >
          <span className="max-w-[220px] truncate">
            Deleted &ldquo;{recentlyDeleted.title}&rdquo;
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#4F46E5] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#4338CA] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setRecentlyDeleted(null)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-[#94A3B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
