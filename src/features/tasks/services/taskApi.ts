import type { Priority, Status, Task, TaskInput } from "../types";

const STORAGE_KEY = "tablio.tasks";

const statuses: Status[] = ["pending", "in_progress", "done"];
const priorities: Priority[] = ["low", "medium", "high"];

function isStatus(value: unknown): value is Status {
  return typeof value === "string" && statuses.includes(value as Status);
}

function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && priorities.includes(value as Priority);
}

function isDueDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "boardId" in value &&
    typeof value.boardId === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    (!("description" in value) || typeof value.description === "string") &&
    "status" in value &&
    isStatus(value.status) &&
    "priority" in value &&
    isPriority(value.priority) &&
    (!("dueDate" in value) ||
      (typeof value.dueDate === "string" && isDueDate(value.dueDate))) &&
    "order" in value &&
    typeof value.order === "number" &&
    Number.isFinite(value.order)
  );
}

function saveTasks(tasks: Task[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function readTasks(): Task[] {
  const storedTasks = window.localStorage.getItem(STORAGE_KEY);

  if (storedTasks === null) {
    saveTasks([]);
    return [];
  }

  const parsedTasks: unknown = JSON.parse(storedTasks);
  if (!Array.isArray(parsedTasks) || !parsedTasks.every(isTask)) {
    throw new Error("No se pudieron cargar las tareas guardadas.");
  }

  return parsedTasks;
}

function normalizeInput(input: TaskInput): TaskInput {
  const title = input.title.trim();
  if (!title) throw new Error("El título de la tarea es obligatorio.");
  if (!isStatus(input.status))
    throw new Error("La columna de la tarea no es válida.");
  if (!isPriority(input.priority))
    throw new Error("La prioridad de la tarea no es válida.");

  const description = input.description?.trim();
  const dueDate = input.dueDate?.trim();
  if (dueDate && !isDueDate(dueDate)) {
    throw new Error("La fecha de vencimiento no es válida.");
  }

  return {
    title,
    status: input.status,
    priority: input.priority,
    ...(description ? { description } : {}),
    ...(dueDate ? { dueDate } : {}),
  };
}

function nextOrder(tasks: Task[], boardId: string, status: Status): number {
  return (
    tasks
      .filter((task) => task.boardId === boardId && task.status === status)
      .reduce((highestOrder, task) => Math.max(highestOrder, task.order), -1) +
    1
  );
}

export function getTasks(): Task[] {
  return readTasks();
}

export function createTask(boardId: string, input: TaskInput): Task {
  if (!boardId) throw new Error("No se encontró el tablero de la tarea.");

  const tasks = readTasks();
  const normalizedInput = normalizeInput(input);
  const task: Task = {
    ...normalizedInput,
    id: crypto.randomUUID(),
    boardId,
    order: nextOrder(tasks, boardId, normalizedInput.status),
  };

  saveTasks([...tasks, task]);
  return task;
}

export function updateTask(taskId: string, input: TaskInput): Task {
  const tasks = readTasks();
  const currentTask = tasks.find((task) => task.id === taskId);
  if (!currentTask)
    throw new Error("No se encontró la tarea que quieres editar.");

  const normalizedInput = normalizeInput(input);
  const updatedTask: Task = {
    ...currentTask,
    ...normalizedInput,
    description: normalizedInput.description,
    dueDate: normalizedInput.dueDate,
    order:
      currentTask.status === normalizedInput.status
        ? currentTask.order
        : nextOrder(tasks, currentTask.boardId, normalizedInput.status),
  };

  saveTasks(tasks.map((task) => (task.id === taskId ? updatedTask : task)));
  return updatedTask;
}

export function moveTask(taskId: string, status: Status): Task {
  const tasks = readTasks();
  const currentTask = tasks.find((task) => task.id === taskId);
  if (!currentTask)
    throw new Error("No se encontró la tarea que quieres mover.");
  if (!isStatus(status)) throw new Error("La columna de destino no es válida.");

  if (currentTask.status === status) return currentTask;

  const destinationIndex = tasks.filter(
    (task) => task.boardId === currentTask.boardId && task.status === status,
  ).length;
  const updatedTasks = reorderTask(taskId, status, destinationIndex);
  return updatedTasks.find((task) => task.id === taskId)!;
}

export function reorderTask(
  taskId: string,
  destinationStatus: Status,
  destinationIndex: number,
): Task[] {
  const tasks = readTasks();
  const task = tasks.find((currentTask) => currentTask.id === taskId);
  if (!task) throw new Error("No se encontró la tarea que quieres reordenar.");
  if (!isStatus(destinationStatus)) {
    throw new Error("La columna de destino no es válida.");
  }
  if (!Number.isInteger(destinationIndex) || destinationIndex < 0) {
    throw new Error("La posición de destino no es válida.");
  }

  const sourceColumn = tasks
    .filter(
      (currentTask) =>
        currentTask.boardId === task.boardId &&
        currentTask.status === task.status &&
        currentTask.id !== taskId,
    )
    .sort((first, second) => first.order - second.order);
  const destinationColumn =
    task.status === destinationStatus
      ? sourceColumn
      : tasks
          .filter(
            (currentTask) =>
              currentTask.boardId === task.boardId &&
              currentTask.status === destinationStatus,
          )
          .sort((first, second) => first.order - second.order);

  const insertionIndex = Math.min(destinationIndex, destinationColumn.length);
  const reorderedColumn = [...destinationColumn];
  reorderedColumn.splice(insertionIndex, 0, {
    ...task,
    status: destinationStatus,
    order: insertionIndex,
  });

  const changedTasks = new Map<string, Task>(
    reorderedColumn.map((currentTask, index) => [
      currentTask.id,
      { ...currentTask, status: destinationStatus, order: index },
    ]),
  );
  if (task.status !== destinationStatus) {
    sourceColumn.forEach((currentTask, index) => {
      changedTasks.set(currentTask.id, { ...currentTask, order: index });
    });
  }
  const updatedTasks = tasks.map(
    (currentTask) => changedTasks.get(currentTask.id) ?? currentTask,
  );
  saveTasks(updatedTasks);
  return updatedTasks;
}

export function deleteTask(taskId: string): void {
  const tasks = readTasks();
  if (!tasks.some((task) => task.id === taskId)) {
    throw new Error("No se encontró la tarea que quieres borrar.");
  }

  saveTasks(tasks.filter((task) => task.id !== taskId));
}
