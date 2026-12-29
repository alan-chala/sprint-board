import type { Task } from "./types";

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function normalizeTaskSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
}

export function isTaskOverdue(task: Task, now = new Date()): boolean {
  return (
    task.status !== "done" &&
    task.dueDate !== undefined &&
    task.dueDate < toLocalDateString(now)
  );
}

export function isTaskDueThisWeek(task: Task, now = new Date()): boolean {
  if (!task.dueDate) return false;

  const startOfWeek = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const daysSinceMonday = (startOfWeek.getDay() + 6) % 7;
  startOfWeek.setDate(startOfWeek.getDate() - daysSinceMonday);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);

  return (
    task.dueDate >= toLocalDateString(startOfWeek) &&
    task.dueDate <= toLocalDateString(endOfWeek)
  );
}
