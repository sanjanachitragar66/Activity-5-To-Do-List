export type TaskStatus = 'pending' | 'completed';

export type DashboardSection = 'overview' | 'all' | 'pending' | 'completed';

export type SortOption = 'dueDate' | 'newest' | 'title';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD format or empty string
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: string;
}

/**
 * Formats a Date object as local YYYY-MM-DD string.
 */
export function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a local Date object offset by days from today.
 */
export function getOffsetDateString(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return toLocalDateInputValue(d);
}

/**
 * Parses YYYY-MM-DD in local time to avoid UTC off-by-one errors.
 */
export function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

export interface DueDateInfo {
  label: string;
  urgency: 'overdue' | 'today' | 'upcoming' | 'none';
}

export function getDueDateInfo(dueDate: string, status: TaskStatus): DueDateInfo {
  const parsed = parseLocalDate(dueDate);
  if (!parsed) {
    return {label: 'No due date', urgency: 'none'};
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffMs = parsed.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const formatted = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: parsed.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });

  if (status === 'completed') {
    return {label: `Due ${formatted}`, urgency: 'none'};
  }

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: `Overdue (${overdueDays === 1 ? '1 day' : `${overdueDays} days`}) · ${formatted}`,
      urgency: 'overdue',
    };
  }

  if (diffDays === 0) {
    return {label: `Due today · ${formatted}`, urgency: 'today'};
  }

  if (diffDays === 1) {
    return {label: `Due tomorrow · ${formatted}`, urgency: 'upcoming'};
  }

  return {label: `Due ${formatted}`, urgency: 'upcoming'};
}
