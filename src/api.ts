const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'flowforge_session_token';

export type StepKind = 'trigger' | 'action' | 'ai';
export type WorkflowStep = { id: string; type: StepKind; name: string; config?: Record<string, unknown> };
export type Workflow = {
  id: number; name: string; description: string | null; status: 'draft' | 'active' | 'paused';
  definition: { steps: WorkflowStep[]; edges: Array<{ from: string; to: string }> };
  created_at: string; updated_at: string;
};
export type ExecutionLog = { step?: string; type?: string; status: string; duration_ms?: number; message?: string };
export type Execution = {
  id: number; workflow_id: number; status: 'running' | 'succeeded' | 'failed';
  input: Record<string, unknown> | null; output: Record<string, unknown> | null;
  logs: ExecutionLog[]; started_at: string | null; finished_at: string | null; created_at: string;
};
export type User = { id: number; name: string; email: string };
type Page<T> = { data: T[]; current_page: number; last_page: number; total: number };
type Envelope<T> = { data: T };

function readSessionToken(): string | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage.getItem(TOKEN_KEY) : null;
  } catch {
    return null;
  }
}

let sessionToken = readSessionToken();
export const api = {
  setToken(token: string | null) {
    sessionToken = token;
    try {
      if (typeof window !== 'undefined') {
        if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
        else window.sessionStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // Keep the in-memory session usable when browser storage is unavailable.
    }
  },
  hasToken: () => Boolean(sessionToken),
  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json', ...(init.headers as Record<string, string> || {}) };
    if (sessionToken) headers.Authorization = `Bearer ${sessionToken}`;
    const response = await fetch(`${API_BASE}${path}`, { ...init, headers });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const validation = body.errors ? Object.values(body.errors).flat().join(' ') : '';
      if (response.status === 401 && path !== '/auth/login' && path !== '/auth/register') api.setToken(null);
      throw new Error(validation || body.message || `API request failed (${response.status})`);
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  },
  async register(payload: { name: string; email: string; password: string }) {
    const result = await this.request<Envelope<{ user: User; token: string }>>('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    this.setToken(result.data.token); return result.data.user;
  },
  async login(payload: { email: string; password: string }) {
    const result = await this.request<Envelope<{ user: User; token: string }>>('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
    this.setToken(result.data.token); return result.data.user;
  },
  me: async () => (await api.request<Envelope<User>>('/auth/me')).data,
  logout: async () => { try { await api.request('/auth/logout', { method: 'POST' }); } finally { api.setToken(null); } },
  workflows: async () => (await api.request<Page<Workflow>>('/workflows')).data,
  workflow: async (id: number) => (await api.request<Envelope<Workflow>>(`/workflows/${id}`)).data,
  createWorkflow: async (payload: Pick<Workflow, 'name' | 'definition'> & { status?: Workflow['status'] }) =>
    (await api.request<Envelope<Workflow>>('/workflows', { method: 'POST', body: JSON.stringify(payload) })).data,
  updateWorkflow: async (id: number, payload: Partial<Pick<Workflow, 'name' | 'status' | 'definition'>>) =>
    (await api.request<Envelope<Workflow>>(`/workflows/${id}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteWorkflow: (id: number) => api.request<void>(`/workflows/${id}`, { method: 'DELETE' }),
  execute: async (id: number) => (await api.request<Envelope<Execution>>(`/workflows/${id}/execute`, { method: 'POST', body: JSON.stringify({ input: {} }) })).data,
  executions: async (id: number) => (await api.request<Page<Execution>>(`/workflows/${id}/executions`)).data,
};
