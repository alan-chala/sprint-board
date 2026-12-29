import { CalendarDays, Flag, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Priority } from "../types";

export type PriorityFilter = Priority | "all";
export type DueDateFilter = "all" | "overdue" | "this_week" | "no_date";

interface TaskFiltersProps {
  query: string;
  priority: PriorityFilter;
  dueDate: DueDateFilter;
  onQueryChange: (query: string) => void;
  onPriorityChange: (priority: PriorityFilter) => void;
  onDueDateChange: (filter: DueDateFilter) => void;
}

const priorityOptions: { value: PriorityFilter; label: string }[] = [
  { value: "all", label: "Todas las prioridades" },
  { value: "low", label: "Baja" },
  { value: "medium", label: "Media" },
  { value: "high", label: "Alta" },
];

const dueDateOptions: { value: DueDateFilter; label: string }[] = [
  { value: "all", label: "Todas las fechas" },
  { value: "overdue", label: "Vencidas" },
  { value: "this_week", label: "Esta semana" },
  { value: "no_date", label: "Sin fecha" },
];

export function TaskFilters({
  query,
  priority,
  dueDate,
  onQueryChange,
  onPriorityChange,
  onDueDateChange,
}: TaskFiltersProps) {
  const selectedPriority =
    priorityOptions.find((option) => option.value === priority)?.label ??
    "Prioridad";
  const selectedDueDate =
    dueDateOptions.find((option) => option.value === dueDate)?.label ??
    "Vencimiento";

  return (
    <div className="flex flex-wrap gap-2">
      <div className="relative min-w-52 flex-1">
        <Search
          aria-hidden="true"
          className="absolute top-1/2 left-3 -translate-y-1/2 text-[#777780]"
          size={17}
        />
        <Input
          aria-label="Buscar tareas por título o descripción"
          className="h-10 rounded-lg bg-white pl-10 text-sm"
          onChange={(event) => onQueryChange(event.currentTarget.value)}
          placeholder="Buscar tareas"
          type="search"
          value={query}
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              className="h-10 cursor-pointer gap-2 rounded-lg bg-white px-3 text-sm"
              variant="outline"
            >
              <Flag size={16} />
              {selectedPriority === "Todas las prioridades"
                ? "Prioridad"
                : selectedPriority}
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            {priorityOptions.map((option) => (
              <DropdownMenuItem
                className="cursor-pointer"
                key={option.value}
                onClick={() => onPriorityChange(option.value)}
              >
                {option.label}
                {priority === option.value && (
                  <span aria-hidden="true" className="ml-auto">
                    ✓
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              className="h-10 cursor-pointer gap-2 rounded-lg bg-white px-3 text-sm"
              variant="outline"
            >
              <CalendarDays size={16} />
              {selectedDueDate === "Todas las fechas"
                ? "Vencimiento"
                : selectedDueDate}
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuGroup>
            {dueDateOptions.map((option) => (
              <DropdownMenuItem
                className="cursor-pointer"
                key={option.value}
                onClick={() => onDueDateChange(option.value)}
              >
                {option.label}
                {dueDate === option.value && (
                  <span aria-hidden="true" className="ml-auto">
                    ✓
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
