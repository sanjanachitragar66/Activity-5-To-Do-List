import {Plus} from 'lucide-react';
import {ReactNode} from 'react';
import {Task} from '../types/task';
import {TaskItem} from './TaskItem';

interface TaskSectionProps {
  id?: string;
  title: string;
  subtitle: string;
  tasks: Task[];
  tone: 'all' | 'pending' | 'completed';
  emptyTitle: string;
  emptyDescription: string;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAddTask?: () => void;
  headerAction?: ReactNode;
}

const TONE_STYLES: Record<
  TaskSectionProps['tone'],
  {
    headerBg: string;
    headerBorder: string;
    titleInk: string;
    countInk: string;
  }
> = {
  all: {
    headerBg: 'bg-[#EEF2FF]',
    headerBorder: 'border-[#DDE4FF]',
    titleInk: 'text-[#312E81]',
    countInk: 'text-[#3730A3]',
  },
  pending: {
    headerBg: 'bg-[#FFF4E8]',
    headerBorder: 'border-[#FDE2C8]',
    titleInk: 'text-[#7C2D12]',
    countInk: 'text-[#9A3412]',
  },
  completed: {
    headerBg: 'bg-[#ECFDF5]',
    headerBorder: 'border-[#CBEFE0]',
    titleInk: 'text-[#064E3B]',
    countInk: 'text-[#065F46]',
  },
};

export function TaskSection({
  id,
  title,
  subtitle,
  tasks,
  tone,
  emptyTitle,
  emptyDescription,
  onToggleStatus,
  onEdit,
  onDelete,
  onAddTask,
  headerAction,
}: TaskSectionProps) {
  const style = TONE_STYLES[tone];

  return (
    <section
      id={id}
      aria-labelledby={`${id || tone}-heading`}
      className="flex flex-col overflow-hidden rounded-2xl border border-[#E6EAF2] bg-white"
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 ${style.headerBg} ${style.headerBorder}`}
      >
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <h2
              id={`${id || tone}-heading`}
              className={`font-display text-base font-bold ${style.titleInk}`}
            >
              {title}
            </h2>
            <span className={`font-mono text-xs font-semibold tabular-nums ${style.countInk}`}>
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#475569]">{subtitle}</p>
        </div>

        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      <div className="flex-1 p-4 sm:p-5 bg-[#FAFBFD]">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE2EE] bg-white px-4 py-10 text-center">
            <p className="text-sm font-semibold text-[#334155]">{emptyTitle}</p>
            <p className="mt-1 max-w-xs text-xs text-[#64748B] leading-relaxed">
              {emptyDescription}
            </p>
            {onAddTask && (
              <button
                type="button"
                onClick={onAddTask}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#EEF2FF] px-4 py-2 text-xs font-semibold text-[#312E81] transition-colors hover:bg-[#E0E7FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Task</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleStatus={onToggleStatus}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
