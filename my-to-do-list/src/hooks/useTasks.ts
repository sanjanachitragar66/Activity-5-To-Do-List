import {useCallback, useEffect, useState} from 'react';
import {getOffsetDateString, Task, TaskFormData} from '../types/task';

const STORAGE_KEY = 'my_todo_list_tasks_v1';
const INIT_KEY = 'my_todo_list_initialized_v1';

function createInitialTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'task-seed-1',
      title: 'Biology Lab Report: Cellular Respiration',
      description: 'Finalize observation tables, plot oxygen consumption graph, and proofread conclusion.',
      dueDate: getOffsetDateString(0),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-seed-2',
      title: 'Calculus II Problem Set 4',
      description: 'Complete integration by parts exercises 1 through 14 from Chapter 7.',
      dueDate: getOffsetDateString(1),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-seed-3',
      title: 'History Essay Outline & Sources',
      description: 'Compile three primary sources from the university archive and draft thesis statement.',
      dueDate: getOffsetDateString(4),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-seed-4',
      title: 'Weekly Reading Summary: Microeconomics',
      description: 'Read Chapter 5 on elasticity and upload 300-word reflection to course portal.',
      dueDate: getOffsetDateString(-1),
      status: 'completed',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function loadTasksFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const initialized = localStorage.getItem(INIT_KEY);

    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is Task =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string' &&
            typeof item.title === 'string' &&
            (item.status === 'pending' || item.status === 'completed'),
        );
      }
    }

    if (!initialized) {
      const seeded = createInitialTasks();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      localStorage.setItem(INIT_KEY, 'true');
      return seeded;
    }

    return [];
  } catch {
    return [];
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      localStorage.setItem(INIT_KEY, 'true');
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [tasks]);

  const addTask = useCallback((data: TaskFormData): Task => {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: data.title.trim(),
      description: data.description.trim(),
      dueDate: data.dueDate.trim(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, data: TaskFormData) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              title: data.title.trim(),
              description: data.description.trim(),
              dueDate: data.dueDate.trim(),
              updatedAt: now,
            }
          : task,
      ),
    );
  }, []);

  const toggleTaskStatus = useCallback((id: string) => {
    const now = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              status: task.status === 'pending' ? 'completed' : 'pending',
              updatedAt: now,
            }
          : task,
      ),
    );
  }, []);

  const deleteTask = useCallback((id: string): Task | undefined => {
    let removed: Task | undefined;
    setTasks((prev) => {
      removed = prev.find((t) => t.id === id);
      return prev.filter((t) => t.id !== id);
    });
    return removed;
  }, []);

  const restoreTask = useCallback((task: Task) => {
    setTasks((prev) => {
      if (prev.some((t) => t.id === task.id)) return prev;
      return [task, ...prev];
    });
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => t.status !== 'completed'));
  }, []);

  return {
    tasks,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    restoreTask,
    clearCompleted,
  };
}
