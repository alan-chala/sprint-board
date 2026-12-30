import { useCallback, useState } from "react";
import {
  createTask as createTaskRequest,
  deleteTask as deleteTaskRequest,
  getTasks,
  moveTask as moveTaskRequest,
  reorderTask as reorderTaskRequest,
  updateTask as updateTaskRequest,
} from "../services/taskApi";
import type { Status, Task, TaskInput } from "../types";

interface InitialTaskState {
  tasks: Task[];
  error: string | null;
}

interface UseTasksResult extends InitialTaskState {
  createTask: (boardId: string, input: TaskInput) => boolean;
  updateTask: (taskId: string, input: TaskInput) => boolean;
  moveTask: (taskId: string, status: Status) => boolean;
  reorderTask: (
    taskId: string,
    status: Status,
    destinationIndex: number,
  ) => boolean;
  deleteTask: (taskId: string) => boolean;
  clearError: () => void;
}

function loadInitialState(): InitialTaskState {
  try {
    return { tasks: getTasks(), error: null };
  } catch (cause) {
    return {
      tasks: [],
      error:
        cause instanceof Error
          ? cause.message
          : "Ocurrió un error al cargar las tareas.",
    };
  }
}

function getErrorMessage(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : "No se pudo completar la operación de la tarea.";
}

export function useTasks(): UseTasksResult {
  const [initialState] = useState(loadInitialState);
  const [tasks, setTasks] = useState(initialState.tasks);
  const [error, setError] = useState<string | null>(initialState.error);

  const createTask = useCallback((boardId: string, input: TaskInput) => {
    try {
      const task = createTaskRequest(boardId, input);
      setTasks((currentTasks) => [...currentTasks, task]);
      setError(null);
      return true;
    } catch (cause) {
      setError(getErrorMessage(cause));
      return false;
    }
  }, []);

  const updateTask = useCallback((taskId: string, input: TaskInput) => {
    try {
      const updatedTask = updateTaskRequest(taskId, input);
      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? updatedTask : task)),
      );
      setError(null);
      return true;
    } catch (cause) {
      setError(getErrorMessage(cause));
      return false;
    }
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    try {
      deleteTaskRequest(taskId);
      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );
      setError(null);
      return true;
    } catch (cause) {
      setError(getErrorMessage(cause));
      return false;
    }
  }, []);

  const moveTask = useCallback((taskId: string, status: Status) => {
    try {
      const movedTask = moveTaskRequest(taskId, status);
      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === taskId ? movedTask : task)),
      );
      setError(null);
      return true;
    } catch (cause) {
      setError(getErrorMessage(cause));
      return false;
    }
  }, []);

  const reorderTask = useCallback(
    (taskId: string, status: Status, destinationIndex: number) => {
      try {
        setTasks(reorderTaskRequest(taskId, status, destinationIndex));
        setError(null);
        return true;
      } catch (cause) {
        setError(getErrorMessage(cause));
        return false;
      }
    },
    [],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    tasks,
    error,
    createTask,
    updateTask,
    moveTask,
    reorderTask,
    deleteTask,
    clearError,
  };
}
