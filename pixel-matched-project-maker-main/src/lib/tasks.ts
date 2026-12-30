export interface Task {
  id: string;
  text: string;
  done: boolean;
}

export type TaskFilter = "all" | "active" | "completed";

export function readTasks(serialized: string | null): Task[] {
  if (!serialized) return [];

  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item: unknown) => {
      if (typeof item !== "object" || item === null) return [];
      const record = item as Record<string, unknown>;
      if (
        typeof record["id"] !== "string" ||
        typeof record["text"] !== "string" ||
        typeof record["done"] !== "boolean"
      ) {
        return [];
      }
      return [{ id: record["id"], text: record["text"], done: record["done"] }];
    });
  } catch {
    return [];
  }
}

export function addTask(tasks: Task[], text: string, id: string): Task[] {
  const trimmedText = text.trim();
  if (!trimmedText) return tasks;
  return [...tasks, { id, text: trimmedText, done: false }];
}

export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function clearCompletedTasks(tasks: Task[]): Task[] {
  return tasks.filter((task) => !task.done);
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  if (filter === "active") return tasks.filter((task) => !task.done);
  if (filter === "completed") return tasks.filter((task) => task.done);
  return tasks;
}

export function countTasks(tasks: Task[]) {
  const completed = tasks.filter((task) => task.done).length;
  return { total: tasks.length, completed, pending: tasks.length - completed };
}