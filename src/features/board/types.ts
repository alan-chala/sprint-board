export type Status = "pending" | "in_progress" | "done";

export type Priority = "low" | "medium" | "high";

export interface Board {
  id: string;
  name: string;
}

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
