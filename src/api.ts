const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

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
type Page<T> = { data: T[]; current_page: number; last_page: number; total: number };
type Envelope<T> = { data: T };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const validation = body.errors ? Object.values(body.errors).flat().join(' ') : '';
    throw new Error(validation || body.message || `API request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  workflows: async () => (await request<Page<Workflow>>('/workflows')).data,
  workflow: async (id: number) => (await request<Envelope<Workflow>>(`/workflows/${id}`)).data,
  createWorkflow: async (payload: Pick<Workflow, 'name' | 'definition'> & { status?: Workflow['status'] }) =>
    (await request<Envelope<Workflow>>('/workflows', { method: 'POST', body: JSON.stringify(payload) })).data,
  updateWorkflow: async (id: number, payload: Partial<Pick<Workflow, 'name' | 'status' | 'definition'>>) =>
    (await request<Envelope<Workflow>>(`/workflows/${id}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteWorkflow: (id: number) => request<void>(`/workflows/${id}`, { method: 'DELETE' }),
  execute: async (id: number) => (await request<Envelope<Execution>>(`/workflows/${id}/execute`, { method: 'POST', body: JSON.stringify({ input: {} }) })).data,
  executions: async (id: number) => (await request<Page<Execution>>(`/workflows/${id}/executions`)).data,
};
