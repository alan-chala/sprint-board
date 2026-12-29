import {
  CalendarDays,
  Circle,
  CircleCheck,
  Clock3,
  Ellipsis,
  Flag,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Priority, Status, Task } from "../types";
import { isTaskOverdue } from "../utils";

interface TaskBoardProps {
  tasks: Task[];
  onCreateTask: (status: Status) => void;
  onEditTask: (task: Task) => void;
  onMoveTask: (taskId: string, status: Status) => void;
}

const columns: {
  status: Status;
  title: string;
  icon: LucideIcon;
  color: string;
  iconColor: string;
}[] = [
  {
    status: "pending",
    title: "Pendiente",
    icon: Circle,
    color: "bg-[#fff7e3]",
    iconColor: "text-amber-600",
  },
  {
    status: "in_progress",
    title: "En progreso",
    icon: Clock3,
    color: "bg-[#edf3ff]",
    iconColor: "text-blue-600",
  },
  {
    status: "done",
    title: "Completada",
    icon: CircleCheck,
    color: "bg-[#eafbf2]",
    iconColor: "text-emerald-600",
  },
];

const priorityLabels: Record<Priority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
};

const priorityStyles: Record<Priority, string> = {
  low: "border-transparent bg-sky-100 text-sky-800",
  medium: "border-transparent bg-amber-100 text-amber-800",
  high: "border-transparent bg-rose-100 text-rose-800",
};

function formatDueDate(dueDate: string): string {
  return new Intl.DateTimeFormat("es", {
    day: "numeric",
    month: "short",
  }).format(new Date(`${dueDate}T00:00:00`));
}

function TaskCard({
  task,
  onEdit,
  onMove,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onMove: (taskId: string, status: Status) => void;
}) {
  const overdue = isTaskOverdue(task);

  return (
    <article
      className={`rounded-xl bg-white shadow-sm ring-1 transition-shadow hover:shadow-md ${
        overdue ? "ring-rose-300" : "ring-[#e6e6e9]"
      }`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-3 p-3">
        <button
          aria-label={`Editar tarea: ${task.title}`}
          className="col-start-1 row-start-1 w-full min-w-0 cursor-pointer rounded-lg py-1 text-left"
          onClick={() => onEdit(task)}
          type="button"
        >
          <span className="block truncate text-sm font-semibold text-[#252529]">
            {task.title}
          </span>
          {task.description && (
            <span className="mt-1 block truncate text-xs text-[#696971]">
              {task.description}
            </span>
          )}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Mover tarea: ${task.title}`}
            className="col-start-2 row-start-1 flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#73737b] hover:bg-[#f3f3f4] hover:text-[#19191b]"
          >
            <Ellipsis size={18} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-40">
            <DropdownMenuGroup>
              {columns
                .filter((column) => column.status !== task.status)
                .map((column) => (
                  <DropdownMenuItem
                    className="cursor-pointer"
                    key={column.status}
                    onClick={() => onMove(task.id, column.status)}
                  >
                    Mover a {column.title.toLocaleLowerCase("es")}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="col-span-2 row-start-2 flex w-full items-center justify-between gap-3">
          <Badge
            className={`shrink-0 rounded-full px-2 ${priorityStyles[task.priority]}`}
            variant="outline"
          >
            <Flag aria-hidden="true" />
            {priorityLabels[task.priority]}
          </Badge>
          <span
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap text-xs ${
              overdue ? "font-medium text-rose-600" : "text-[#65656d]"
            }`}
          >
            <CalendarDays aria-hidden="true" size={14} />
            {overdue
              ? "Vencida"
              : task.dueDate
                ? formatDueDate(task.dueDate)
                : "Sin fecha"}
          </span>
        </div>
      </div>
    </article>
  );
}

export function TaskBoard({
  tasks,
  onCreateTask,
  onEditTask,
  onMoveTask,
}: TaskBoardProps) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
      {columns.map((column) => {
        const columnTasks = tasks
          .filter((task) => task.status === column.status)
          .sort((first, second) => first.order - second.order);
        const ColumnIcon = column.icon;

        return (
          <section
            aria-label={`${column.title}, ${columnTasks.length} ${
              columnTasks.length === 1 ? "tarea" : "tareas"
            }`}
            className={`flex min-h-72 flex-col rounded-2xl p-3 ${column.color}`}
            key={column.status}
          >
            <header className="mb-3 flex items-center justify-between px-1">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ColumnIcon
                  aria-hidden="true"
                  className={column.iconColor}
                  size={18}
                />
                {column.title}
              </h2>
              <span
                aria-label={`${columnTasks.length} ${
                  columnTasks.length === 1 ? "tarea" : "tareas"
                }`}
                className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold"
              >
                {columnTasks.length}
              </span>
            </header>

            <div className="flex flex-col gap-3">
              {columnTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  onEdit={onEditTask}
                  onMove={onMoveTask}
                  task={task}
                />
              ))}
            </div>

            {columnTasks.length === 0 && (
              <p className="px-1 py-5 text-center text-xs text-[#777780]">
                Sin tareas
              </p>
            )}

            <Button
              className="mt-2 w-full cursor-pointer rounded-lg text-sm text-[#51515a]"
              onClick={() => onCreateTask(column.status)}
              variant="ghost"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                +
              </span>
              Agregar tarea
            </Button>
          </section>
        );
      })}
    </div>
  );
}
