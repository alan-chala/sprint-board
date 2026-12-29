export type Status = "pending" | "in_progress" | "done";

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  boardId: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  dueDate?: string;
  order: number;
}

export interface TaskInput {
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  dueDate?: string;
}
