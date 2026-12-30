import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  TaskFilters,
  type DueDateFilter,
  type PriorityFilter,
} from "./TaskFilters";
import { TaskBoard } from "./TaskBoard";
import { TaskFormSheet } from "./TaskFormSheet";
import { useTasks } from "../hooks/useTasks";
import type { Status, Task, TaskInput } from "../types";
import {
  isTaskDueThisWeek,
  isTaskOverdue,
  normalizeTaskSearch,
} from "../utils";

interface TaskWorkspaceProps {
  boardId: string;
}

type TaskSheetState =
  | { mode: "create"; status: Status }
  | { mode: "edit"; task: Task }
  | null;

export function TaskWorkspace({ boardId }: TaskWorkspaceProps) {
  const {
    tasks,
    error,
    createTask,
    updateTask,
    moveTask,
    reorderTask,
    deleteTask,
    clearError,
  } = useTasks();
  const [taskSheet, setTaskSheet] = useState<TaskSheetState>(null);
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>("all");
  const boardTasks = useMemo(
    () => tasks.filter((task) => task.boardId === boardId),
    [boardId, tasks],
  );
  const visibleTasks = useMemo(() => {
    const normalizedQuery = normalizeTaskSearch(query);

    return boardTasks.filter((task) => {
      const matchesQuery =
        !normalizedQuery ||
        normalizeTaskSearch(`${task.title} ${task.description ?? ""}`).includes(
          normalizedQuery,
        );
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      const matchesDueDate =
        dueDateFilter === "all" ||
        (dueDateFilter === "overdue" && isTaskOverdue(task)) ||
        (dueDateFilter === "this_week" && isTaskDueThisWeek(task)) ||
        (dueDateFilter === "no_date" && !task.dueDate);

      return matchesQuery && matchesPriority && matchesDueDate;
    });
  }, [boardTasks, dueDateFilter, priorityFilter, query]);
  const completedTaskCount = boardTasks.filter(
    (task) => task.status === "done",
  ).length;
  const completionPercent =
    boardTasks.length === 0
      ? 0
      : Math.round((completedTaskCount / boardTasks.length) * 100);

  function openCreateTask(status: Status = "pending") {
    clearError();
    setTaskSheet({ mode: "create", status });
  }

  function openEditTask(task: Task) {
    clearError();
    setTaskSheet({ mode: "edit", task });
  }

  function handleSave(input: TaskInput): boolean {
    return taskSheet?.mode === "edit"
      ? updateTask(taskSheet.task.id, input)
      : createTask(boardId, input);
  }

  function handleDelete(taskId: string): boolean {
    const deleted = deleteTask(taskId);
    if (deleted) setTaskSheet(null);
    return deleted;
  }

  function handleMoveTask(taskId: string, status: Status) {
    moveTask(taskId, status);
  }

  function handleReorderTask(
    taskId: string,
    status: Status,
    destinationIndex: number,
  ) {
    reorderTask(taskId, status, destinationIndex);
  }

  function handleSheetOpenChange(open: boolean) {
    if (!open) {
      setTaskSheet(null);
      clearError();
    }
  }

  return (
    <section aria-label="Tareas del tablero" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            aria-label={`${completionPercent}% de tareas completadas`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={completionPercent}
            className="h-2 w-44 overflow-hidden rounded-full bg-[#e5e5e7]"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-orange-500 transition-[width]"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <p className="text-xs text-[#65656d]">
            {completedTaskCount} de {boardTasks.length} completadas
          </p>
        </div>
        <Button
          className="h-10 cursor-pointer gap-2 rounded-lg px-4 text-sm"
          onClick={() => openCreateTask()}
        >
          <Plus size={17} />
          Nueva tarea
        </Button>
      </div>

      {error && (
        <div
          className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
          <button
            aria-label="Cerrar mensaje"
            className="ml-3 cursor-pointer"
            onClick={clearError}
            type="button"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <TaskFilters
        dueDate={dueDateFilter}
        onDueDateChange={setDueDateFilter}
        onPriorityChange={setPriorityFilter}
        onQueryChange={setQuery}
        priority={priorityFilter}
        query={query}
      />

      <TaskBoard
        allTasks={boardTasks}
        onCreateTask={openCreateTask}
        onEditTask={openEditTask}
        onMoveTask={handleMoveTask}
        onReorderTask={handleReorderTask}
        tasks={visibleTasks}
      />

      {taskSheet && (
        <TaskFormSheet
          key={
            taskSheet.mode === "edit"
              ? taskSheet.task.id
              : `new-${taskSheet.status}`
          }
          error={error}
          initialStatus={
            taskSheet.mode === "create" ? taskSheet.status : "pending"
          }
          onDelete={handleDelete}
          onOpenChange={handleSheetOpenChange}
          onSave={handleSave}
          task={taskSheet.mode === "edit" ? taskSheet.task : null}
        />
      )}
    </section>
  );
}
