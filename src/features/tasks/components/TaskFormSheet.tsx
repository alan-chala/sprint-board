import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Priority, Status, Task, TaskInput } from "../types";

interface TaskFormSheetProps {
  task: Task | null;
  initialStatus: Status;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onSave: (input: TaskInput) => boolean;
  onDelete: (taskId: string) => boolean;
}

const statuses: { value: Status; label: string }[] = [
  { value: "pending", label: "Pendiente" },
  { value: "in_progress", label: "En progreso" },
  { value: "done", label: "Completada" },
];

const priorities: { value: Priority; label: string }[] = [
  { value: "low", label: "Baja" },
  { value: "medium", label: "Media" },
  { value: "high", label: "Alta" },
];

function isStatus(value: FormDataEntryValue | null): value is Status {
  return statuses.some((status) => status.value === value);
}

function isPriority(value: FormDataEntryValue | null): value is Priority {
  return priorities.some((priority) => priority.value === value);
}

export function TaskFormSheet({
  task,
  initialStatus,
  error,
  onOpenChange,
  onSave,
  onDelete,
}: TaskFormSheetProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    const status = formData.get("status");
    const priority = formData.get("priority");

    if (!title) {
      setValidationError("El título de la tarea es obligatorio.");
      return;
    }
    if (!isStatus(status) || !isPriority(priority)) {
      setValidationError("Selecciona una columna y una prioridad válidas.");
      return;
    }

    const description = String(formData.get("description") ?? "").trim();
    const dueDate = String(formData.get("dueDate") ?? "");
    const input: TaskInput = {
      title,
      status,
      priority,
      ...(description ? { description } : {}),
      ...(dueDate ? { dueDate } : {}),
    };

    if (onSave(input)) onOpenChange(false);
  }

  function handleDelete() {
    if (task && onDelete(task.id)) onOpenChange(false);
  }

  return (
    <Sheet open onOpenChange={onOpenChange}>
      <SheetContent
        className="w-full overflow-y-auto bg-white text-[#1c1c1e] sm:max-w-xl"
        side="right"
      >
        <SheetHeader className="border-b border-[#e7e7e9] px-6 py-5">
          <SheetTitle className="pr-10 text-xl font-semibold">
            {task ? "Editar tarea" : "Nueva tarea"}
          </SheetTitle>
          <SheetDescription>
            {task
              ? "Actualiza los detalles de esta tarea."
              : "Completa los datos para añadir una tarea al tablero."}
          </SheetDescription>
        </SheetHeader>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-title">
                Título
              </label>
              <Input
                autoFocus
                className="h-12 rounded-lg px-3 text-base placeholder:text-sm"
                defaultValue={task?.title ?? ""}
                id="task-title"
                name="title"
                placeholder="Escribe un título"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-description">
                Descripción
              </label>
              <textarea
                className="min-h-32 w-full resize-y rounded-lg border border-input bg-transparent px-3 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground placeholder:text-sm focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                defaultValue={task?.description ?? ""}
                id="task-description"
                name="description"
                placeholder="Añade detalles (opcional)"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-status">
                Columna
              </label>
              <select
                className="h-12 w-full cursor-pointer rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                defaultValue={task?.status ?? initialStatus}
                id="task-status"
                name="status"
              >
                {statuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-priority">
                Prioridad
              </label>
              <select
                className="h-12 w-full cursor-pointer rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/50"
                defaultValue={task?.priority ?? "medium"}
                id="task-priority"
                name="priority"
              >
                {priorities.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="task-due-date">
                Fecha de vencimiento
              </label>
              <Input
                className="h-12 rounded-lg px-3 text-base"
                defaultValue={task?.dueDate ?? ""}
                id="task-due-date"
                name="dueDate"
                type="date"
              />
            </div>

            {(validationError || error) && (
              <p className="text-sm text-red-600" role="alert">
                {validationError ?? error}
              </p>
            )}
          </div>

          <SheetFooter className="border-t border-[#e7e7e9] px-6 py-5 sm:flex-col">
            <Button
              className="h-11 w-full cursor-pointer rounded-lg text-sm"
              type="submit"
            >
              {task ? "Guardar cambios" : "Crear tarea"}
            </Button>
            {task && (
              <Button
                className="h-11 w-full cursor-pointer rounded-lg text-sm"
                onClick={handleDelete}
                type="button"
                variant="outline"
              >
                <Trash2 size={16} />
                Borrar tarea
              </Button>
            )}
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
