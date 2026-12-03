import {Calendar, X} from 'lucide-react';
import {FormEvent, useEffect, useRef, useState} from 'react';
import {getOffsetDateString, Task, TaskFormData} from '../types/task';

interface TaskModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
}

export function TaskModal({isOpen, editingTask, onClose, onSubmit}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description);
        setDueDate(editingTask.dueDate);
      } else {
        setTitle('');
        setDescription('');
        setDueDate(getOffsetDateString(0));
      }
      setError('');
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 20);
    }
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title before saving.');
      titleInputRef.current?.focus();
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate,
    });
    onClose();
  };

  const todayStr = getOffsetDateString(0);
  const tomorrowStr = getOffsetDateString(1);
  const nextWeekStr = getOffsetDateString(7);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#E6EAF2] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF1F7]">
          <h2
            id="task-modal-title"
            className="font-display text-xl font-bold text-[#1E2433]"
          >
            {editingTask ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F4F6FB] hover:text-[#1E2433] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-semibold text-[#334155] mb-1.5"
            >
              Task Title <span className="text-[#DC2626]" aria-hidden="true">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Review Chemistry Chapter 6 Notes"
              maxLength={120}
              className={`w-full min-h-[44px] rounded-xl border px-3.5 py-2.5 text-sm text-[#1E2433] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 ${
                error
                  ? 'border-[#DC2626] bg-[#FEF2F2] focus:ring-[#DC2626]/20'
                  : 'border-[#DCE2EE] bg-[#FAFBFD] focus:border-[#4F46E5] focus:bg-white focus:ring-[#4F46E5]/15'
              }`}
              required
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#DC2626]" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description-input"
              className="block text-sm font-semibold text-[#334155] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add assignment details, chapters, or study notes..."
              maxLength={500}
              className="w-full rounded-xl border border-[#DCE2EE] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#1E2433] placeholder:text-[#94A3B8] transition-colors focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15 resize-y"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="task-duedate-input"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155]"
              >
                <Calendar className="h-4 w-4 text-[#64748B]" />
                <span>Due Date</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDueDate(todayStr)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    dueDate === todayStr
                      ? 'bg-[#EEF2FF] text-[#312E81]'
                      : 'bg-[#F4F6FB] text-[#475569] hover:bg-[#E8ECF6]'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(tomorrowStr)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    dueDate === tomorrowStr
                      ? 'bg-[#EEF2FF] text-[#312E81]'
                      : 'bg-[#F4F6FB] text-[#475569] hover:bg-[#E8ECF6]'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(nextWeekStr)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    dueDate === nextWeekStr
                      ? 'bg-[#EEF2FF] text-[#312E81]'
                      : 'bg-[#F4F6FB] text-[#475569] hover:bg-[#E8ECF6]'
                  }`}
                >
                  +7 Days
                </button>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="rounded-lg px-2 py-1 text-xs font-medium text-[#64748B] hover:bg-[#F4F6FB] hover:text-[#1E2433] cursor-pointer whitespace-nowrap"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <input
              id="task-duedate-input"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#DCE2EE] bg-[#FAFBFD] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#1E2433] transition-colors focus:border-[#4F46E5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EEF1F7]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-[#DCE2EE] bg-white px-4 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F4F6FB] hover:text-[#1E2433] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] rounded-xl bg-[#4F46E5] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] cursor-pointer whitespace-nowrap shrink-0"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
