import type { ReactNode } from "react";
import {
  DragDropProvider,
  KeyboardSensor,
  PointerSensor,
} from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import type { DragEndEvent } from "@dnd-kit/react";
import type { Status, Task } from "../types";

interface TaskBoardDndProviderProps {
  tasks: Task[];
  allTasks: Task[];
  onReorderTask: (
    taskId: string,
    status: Status,
    destinationIndex: number,
  ) => void;
  children: ReactNode;
}

const keyboardSensor = KeyboardSensor.configure({
  offset: { x: 50, y: 50 },
});

export function TaskBoardDndProvider({
  tasks,
  allTasks,
  onReorderTask,
  children,
}: TaskBoardDndProviderProps) {
  function handleDragEnd(event: DragEndEvent) {
    if (event.canceled) return;

    const { source, target } = event.operation;
    if (!source || !target) return;

    const taskId = source.data.taskId;
    if (typeof taskId !== "string") return;

    const targetStatus = target.data.status;
    if (
      targetStatus !== "pending" &&
      targetStatus !== "in_progress" &&
      targetStatus !== "done"
    ) {
      return;
    }

    const destinationIndex = isSortable(target)
      ? target.index
      : target.data.index;
    if (typeof destinationIndex !== "number") return;

    const visibleDestinationTasks = tasks
      .filter((task) => task.status === targetStatus && task.id !== taskId)
      .sort((first, second) => first.order - second.order);
    const allDestinationTasks = allTasks
      .filter((task) => task.status === targetStatus && task.id !== taskId)
      .sort((first, second) => first.order - second.order);
    const nextVisibleTask = visibleDestinationTasks[destinationIndex];
    const insertionIndex = nextVisibleTask
      ? allDestinationTasks.findIndex(
          (task) => task.id === nextVisibleTask.id,
        )
      : visibleDestinationTasks.length > 0
        ? allDestinationTasks.findIndex(
            (task) =>
              task.id ===
              visibleDestinationTasks[visibleDestinationTasks.length - 1].id,
          ) + 1
        : allDestinationTasks.length;

    if (source.data.status !== targetStatus) {
      window.setTimeout(
        () => onReorderTask(taskId, targetStatus, insertionIndex),
        0,
      );
      return;
    }

    onReorderTask(taskId, targetStatus, insertionIndex);
  }

  return (
    <DragDropProvider
      onDragEnd={handleDragEnd}
      sensors={[PointerSensor, keyboardSensor]}
    >
      {children}
    </DragDropProvider>
  );
}
