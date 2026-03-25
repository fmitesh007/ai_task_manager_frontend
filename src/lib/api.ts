import axios, { AxiosError } from "axios";

const PRODUCTION_API = "https://ai-task-manager-7ax0.onrender.com/api";

/** Dev: same-origin `/api` → Vite proxy → local backend. Prod or override: full URL via env. */
export const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (import.meta.env.DEV ? "/api" : PRODUCTION_API);

/** Full backend URL for resources like avatars (uploads folder). */
export const BACKEND_URL =
  import.meta.env.VITE_API_BASE_URL?.replace("/api", "") ||
  (import.meta.env.DEV ? "http://127.0.0.1:3000" : PRODUCTION_API.replace("/api", ""));

// Axios instance with retry + cold-start handling
const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

// Token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Retry interceptor for cold-start / network errors
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const config = error.config as any;
    if (!config) return Promise.reject(error);

    config._retryCount = config._retryCount || 0;
    const isRetryable =
      !error.response || // network error / cold start
      error.response.status === 502 ||
      error.response.status === 503 ||
      error.response.status === 504;

    if (isRetryable && config._retryCount < 3) {
      config._retryCount += 1;
      // Emit cold-start event on first retry
      if (config._retryCount === 1) {
        window.dispatchEvent(new CustomEvent("api:cold-start"));
      }
      await new Promise((r) => setTimeout(r, config._retryCount * 2000));
      return api(config);
    }

    // Clear cold-start
    window.dispatchEvent(new CustomEvent("api:cold-start-done"));

    // Extract error message
    const msg =
      (error.response?.data as any)?.message ||
      error.message ||
      "Request failed";
    return Promise.reject(new Error(msg));
  },
);

// Success interceptor: clear cold-start
api.interceptors.response.use((res) => {
  window.dispatchEvent(new CustomEvent("api:cold-start-done"));
  return res;
});

// Helper to extract data
function extract<T>(res: { data: T }): T {
  return res.data;
}

// ──────────────── Auth ────────────────

export async function register(name: string, email: string, password: string) {
  return extract(await api.post("/auth/register", { name, email, password }));
}

export async function login(email: string, password: string) {
  return extract(await api.post("/auth/login", { email, password }));
}

export async function logoutApi() {
  return extract(await api.post("/auth/logout"));
}

export async function getCurrentUser() {
  return extract(await api.get("/auth/profile"));
}

export async function updateAuthUser(data: {
  name?: string;
  email?: string;
  password?: string;
  avatar?: string;
}) {
  return extract(await api.put("/auth/profile/update", data));
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not authenticated");
  const res = await fetch(`${API_BASE}/auth/avatar`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Upload failed");
  return json;
}

export async function resetPassword(email: string) {
  return extract(await api.post("/auth/resetpassword", { email }));
}

// ──────────────── Tasks ────────────────

export async function createTask(data: {
  title: string;
  description: string;
  dueDate: string;
  priority: string;
  status?: string;
}) {
  const res = extract<any>(await api.post("/user/tasks", data));
  return res;
}

export async function getAllTasks() {
  const res = extract<any>(await api.get("/alltasks"));
  return res;
}

export async function getUserTasks() {
  const res = extract<any>(await api.get("/user/tasks"));
  return res;
}

export async function getTaskById(id: string) {
  const res = extract<any>(await api.get(`/user/tasks/${id}`));
  return res;
}

export async function updateTask(
  id: string,
  data: Partial<{
    title: string;
    description: string;
    dueDate: string;
    priority: string;
    status: string;
  }>,
) {
  const res = extract<any>(await api.put(`/user/tasks/${id}`, data));
  return res;
}

export async function deleteTask(id: string) {
  const res = extract<any>(await api.delete(`/user/tasks/${id}`));
  return res;
}

export async function updateTaskStatus(id: string, status: string) {
  return updateTask(id, { status });
}

export async function updateTaskPriority(id: string, priority: string) {
  return updateTask(id, { priority });
}

export async function searchTasks(q: string) {
  // Client-side search fallback — backend may not have dedicated endpoint
  const res = await getUserTasks();
  const tasks = res.tasks || res || [];
  if (!q.trim()) return { tasks };
  const lower = q.toLowerCase();
  return {
    tasks: tasks.filter(
      (t: any) =>
        t.title?.toLowerCase().includes(lower) ||
        t.description?.toLowerCase().includes(lower),
    ),
  };
}

// ──────────────── AI Features ────────────────

export async function generateSubtasks(id: string) {
  const res = extract<any>(await api.post(`/tasks/${id}/generate-subtasks`));
  // response.data.message → array of subtasks
  return { subtasks: res.message || res.subtasks || [] };
}

export async function rewriteTask(id: string) {
  const res = extract<any>(await api.post(`/tasks/${id}/rewrite`));
  // response.data.message → { title, description }
  return { rewritten: res.message || res };
}

export async function estimateTask(id: string) {
  const res = extract<any>(await api.post(`/tasks/${id}/estimate`));
  // response.data.message → { complexity_level, confidence, estimated_total_minutes, breakdown, risks, assumptions }
  return { estimate: res.message || res };
}

export async function getTasksSummary() {
  const res = extract<any>(await api.get("/tasks/summary"));
  // response.data.message → summary string
  return { summary: res.message || res.summary || res };
}

// Legacy aliases
export const aiSummarize = getTasksSummary;

// ──────────────── Profile (uses auth routes) ────────────────

export async function getProfile() {
  return getCurrentUser();
}

export async function updateProfile(data: { name?: string; email?: string }) {
  return updateAuthUser(data);
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
) {
  return updateAuthUser({ password: newPassword });
}
