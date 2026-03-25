export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "TODO" | "IN_PROGRESS" | "DONE";
  user: string;
  subtasks?: Subtask[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Subtask {
  title: string;
  description?: string;
}

export interface AuthResponse {
  token: string;
  user?: User;
  message?: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status?: "TODO" | "IN_PROGRESS" | "DONE";
}

export interface AIEstimate {
  complexity: string;
  estimatedTime: string;
  reasoning: string;
}

export interface AISummary {
  summary: string;
}
