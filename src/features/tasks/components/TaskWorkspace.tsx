import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskBoard } from "./TaskBoard";
import { TaskFormSheet } from "./TaskFormSheet";
import { useTasks } from "../hooks/useTasks";
import type { Status, Task, TaskInput } from "../types";

interface TaskWorkspaceProps {
  boardId: string;
}

type TaskSheetState =
  | { mode: "create"; status: Status }
  | { mode: "edit"; task: Task }
  | null;

export function TaskWorkspace({ boardId }: TaskWorkspaceProps) {
  const { tasks, error, createTask, updateTask, deleteTask, clearError } =
    useTasks();
  const [taskSheet, setTaskSheet] = useState<TaskSheetState>(null);
  const boardTasks = tasks.filter((task) => task.boardId === boardId);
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

      <TaskBoard
        onCreateTask={openCreateTask}
        onEditTask={openEditTask}
        tasks={boardTasks}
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
