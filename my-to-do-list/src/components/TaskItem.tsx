import {AlertCircle, Calendar, Check, Pencil, Trash2} from 'lucide-react';
import {getDueDateInfo, Task} from '../types/task';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({task, onToggleStatus, onEdit, onDelete}: TaskItemProps) {
  const isCompleted = task.status === 'completed';
  const dueInfo = getDueDateInfo(task.dueDate, task.status);

  return (
    <article className="group flex items-start justify-between gap-3 rounded-xl border border-[#E6EAF2] bg-white p-3.5 sm:p-4 transition-colors duration-150 hover:border-[#CBD5E1]">
      <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => onToggleStatus(task.id)}
          aria-label={
            isCompleted
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          aria-pressed={isCompleted}
          className="-ml-1.5 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
              isCompleted
                ? 'border-[#10B981] bg-[#D1FAE5] text-[#065F46]'
                : 'border-[#94A3B8] bg-white text-transparent group-hover:border-[#4F46E5]'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.75]" />
          </span>
        </button>

        <div className="min-w-0 flex-1 pt-0.5">
          <h3
            className={`text-[15px] font-semibold leading-snug break-words transition-colors ${
              isCompleted ? 'line-through text-[#64748B]' : 'text-[#1E2433]'
            }`}
          >
            {task.title}
          </h3>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed break-words ${
                isCompleted ? 'text-[#94A3B8]' : 'text-[#475569]'
              }`}
            >
              {task.description}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span
              className={`font-medium ${
                isCompleted ? 'text-[#065F46]' : 'text-[#9A3412]'
              }`}
            >
              {isCompleted ? 'Completed' : 'Pending'}
            </span>

            <span aria-hidden="true" className="text-[#CBD5E1]">
              ·
            </span>

            <span
              className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                dueInfo.urgency === 'overdue'
                  ? 'font-medium text-[#B91C1C]'
                  : dueInfo.urgency === 'today'
                    ? 'font-medium text-[#3730A3]'
                    : 'text-[#64748B]'
              }`}
            >
              {dueInfo.urgency === 'overdue' ? (
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Calendar className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{dueInfo.label}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#475569] transition-colors duration-150 hover:bg-[#EEF2FF] hover:text-[#312E81] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer whitespace-nowrap"
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Edit</span>
        </button>

        <button
          type="button"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#64748B] transition-colors duration-150 hover:bg-[#FEE2E2] hover:text-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline">Delete</span>
        </button>
      </div>
    </article>
  );
}
