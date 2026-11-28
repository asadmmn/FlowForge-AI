import { useCallback, useEffect, useState, type FormEvent } from 'react';
import WorkflowBuilder from './WorkflowBuilder';
import { api, type Execution, type User, type Workflow } from './api';

type BuilderDraft = { name: string; steps: Array<{ id: number; kind: 'trigger' | 'action' | 'ai'; title: string; x: number; y: number }>; edges: Array<{ from: number; to: number }> };


function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const user = mode === 'login' ? await api.login({ email, password }) : await api.register({ name, email, password });
      onAuthenticated(user);
    } catch (e) { setError(e instanceof Error ? e.message : 'Authentication failed.'); }
    finally { setBusy(false); }
  };
  return <div className="auth-shell"><div className="auth-card">
    <a className="brand auth-brand" href="#"><span className="brand-mark"><i className="bi bi-diagram-3-fill" /></span><span>flowforge<span className="brand-ai">.ai</span></span></a>
    <div className="eyebrow"><span className="live-dot" /> SECURE WORKSPACE</div>
    <h1>{mode === 'login' ? 'Welcome back' : 'Create your workspace'}</h1>
    <p>Sign in to manage your workflows and execution history.</p>
    <form onSubmit={submit}>
      {mode === 'register' && <label>Your name<input required value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></label>}
      <label>Email address<input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
      <label>Password<input required type="password" minLength={mode === 'register' ? 10 : 1} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'register' ? 'At least 10 characters' : 'Your password'} /></label>
      {error && <div className="alert alert-danger">{error}</div>}
      <button className="btn-create auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    </form>
    <div className="auth-switch">{mode === 'login' ? "New to FlowForge?" : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>{mode === 'login' ? 'Create account' : 'Sign in'}</button></div>
    <small className="auth-security">API access uses expiring bearer tokens. Your password is never stored in the browser.</small>
  </div></div>;
}

function App() {
  const [activeNav, setActiveNav] = useState('Overview');
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selected, setSelected] = useState<Workflow | null>(null);
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try { setWorkflows(await api.workflows()); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load workflows.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (!api.hasToken()) { setAuthLoading(false); return; }
    api.me().then(setUser).catch(() => api.setToken(null)).finally(() => setAuthLoading(false));
  }, []);
  useEffect(() => { if (user) void refresh(); }, [refresh, user]);
  const openExecutions = async (workflow: Workflow) => {
    setSelected(workflow);
    setActiveNav('Executions');
    try { setExecutions(await api.executions(workflow.id)); setError(''); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load execution history.'); }
  };
  const saveDraft = async (draft: BuilderDraft) => {
    if (!draft.name.trim() || draft.steps.length === 0) { setError('Give the workflow a name and add at least one step.'); return; }
    const definition = {
      steps: draft.steps.map((step) => ({ id: String(step.id), type: step.kind, name: step.title, config: { x: step.x, y: step.y } })),
      edges: draft.edges.map((edge) => ({ from: String(edge.from), to: String(edge.to) })),
    };
    setBusy(true); setError('');
    try {
      const saved = selected
        ? await api.updateWorkflow(selected.id, { name: draft.name, definition })
        : await api.createWorkflow({ name: draft.name, status: 'draft', definition });
      setSelected(saved); await refresh(); setNotice('Workflow saved to the database.'); setActiveNav('Workflows');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save workflow.'); }
    finally { setBusy(false); }
  };
  const toggleStatus = async (workflow: Workflow) => {
    try { await api.updateWorkflow(workflow.id, { status: workflow.status === 'active' ? 'paused' : 'active' }); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not update workflow.'); }
  };
  const runWorkflow = async (workflow: Workflow) => {
    setBusy(true); setError('');
    try { await api.execute(workflow.id); await openExecutions(workflow); setNotice('Execution completed and history refreshed.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Execution failed.'); }
    finally { setBusy(false); }
  };
  const removeWorkflow = async (workflow: Workflow) => {
    if (!window.confirm(`Delete "${workflow.name}"?`)) return;
    try { await api.deleteWorkflow(workflow.id); if (selected?.id === workflow.id) setSelected(null); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not delete workflow.'); }
  };
  const filtered = workflows.filter((w) => w.name.toLowerCase().includes(query.toLowerCase()));

  if (authLoading) return <div className="auth-loading">Loading secure workspace…</div>;
  if (!user) return <AuthScreen onAuthenticated={setUser} />;

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#"><span className="brand-mark"><i className="bi bi-diagram-3-fill" /></span><span>flowforge<span className="brand-ai">.ai</span></span></a>
      <div className="workspace-switch"><div className="workspace-avatar">F</div><div><strong>Flowforge Studio</strong><small>API connected workspace</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {['Overview', 'Workflows', 'Builder', 'Executions'].map((item) => <button key={item} className={`nav-link ${activeNav === item ? 'active' : ''}`} onClick={() => { setActiveNav(item); if (item === 'Builder') setSelected(null); }}><i className={`bi ${item === 'Overview' ? 'bi-grid-1x2' : item === 'Workflows' || item === 'Builder' ? 'bi-diagram-3' : 'bi-clock-history'}`} />{item}{item === 'Workflows' && <span className="nav-count">{workflows.length}</span>}</button>)}
      <div className="sidebar-bottom"><div className="usage-card"><strong>Persistent workspace</strong><small>Workflows and runs are stored by Laravel.</small></div><div className="profile-row"><div className="profile-avatar">AQ</div><div><strong>Workspace Admin</strong><small>Local API session</small></div></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb-text">Workspace <i className="bi bi-chevron-right" /> <strong>{activeNav}</strong></div><div className="top-actions"><span className="activity-live"><span /> API CONNECTED</span><span className="signed-in-user">{user.name}</span><button className="filter-button" onClick={async () => { await api.logout(); setUser(null); setWorkflows([]); }}>Sign out</button></div></header>
      <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> WORKFLOW AUTOMATION</div><h1>{activeNav === 'Overview' ? 'Your automation workspace' : activeNav}</h1><p>Manage saved workflows and inspect real execution records.</p></div><button className="btn-create" onClick={() => { setSelected(null); setActiveNav('Builder'); }}><i className="bi bi-plus-lg" /> Create workflow</button></section>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        {notice && <div className="alert alert-success" role="status">{notice}<button className="btn-close float-end" onClick={() => setNotice('')} aria-label="Dismiss" /></div>}
        {activeNav === 'Builder' ? <WorkflowBuilder key={selected?.id ?? 'new'} initialWorkflow={selected} onSave={saveDraft} saving={busy} /> :
        activeNav === 'Executions' ? <section className="panel workflow-panel"><div className="panel-heading"><div><h2>{selected ? selected.name : 'Execution history'}</h2><p>Recorded runs and per-step results from the API</p></div><button className="text-action" onClick={() => selected && void openExecutions(selected)}>Refresh</button></div>
          {!selected ? <div className="empty-state">Choose a workflow from the Workflows page to inspect its runs.</div> : executions.length === 0 ? <div className="empty-state">No executions recorded yet.</div> : executions.map((run) => <div className="workflow-row" key={run.id}><div className="workflow-icon blue"><i className="bi bi-lightning-charge" /></div><div className="workflow-info"><strong>Run #{run.id}</strong><small>{new Date(run.created_at).toLocaleString()}</small></div><span className={`status-pill ${run.status === 'succeeded' ? 'active' : run.status === 'failed' ? 'paused' : 'draft'}`}>{run.status}</span><div className="workflow-info">{run.logs?.map((log, i) => <small key={i}>{log.step || log.type}: {log.message}</small>)}</div></div>)}
        </section> :
        <><section className="stats-grid">
          <article className="stat-card"><div className="stat-top"><span>Saved workflows</span><i className="bi bi-diagram-3" /></div><div className="stat-value">{workflows.length}</div><div className="stat-foot">Persisted in Laravel</div></article>
          <article className="stat-card"><div className="stat-top"><span>Active workflows</span><i className="bi bi-play-circle" /></div><div className="stat-value">{workflows.filter((w) => w.status === 'active').length}</div><div className="stat-foot">Ready for manual runs</div></article>
          <article className="stat-card"><div className="stat-top"><span>Draft workflows</span><i className="bi bi-file-earmark" /></div><div className="stat-value">{workflows.filter((w) => w.status === 'draft').length}</div><div className="stat-foot">Not yet activated</div></article>
          <article className="stat-card"><div className="stat-top"><span>API status</span><i className="bi bi-hdd-network" /></div><div className="stat-value" style={{fontSize: '1.5rem'}}>Connected</div><div className="stat-foot">Live API response</div></article>
        </section>
        <section className="panel workflow-panel"><div className="panel-heading"><div><h2>{activeNav === 'Overview' ? 'Your workflows' : 'All workflows'}</h2><p>Saved workflow definitions from the database</p></div><button className="text-action" onClick={() => void refresh()}>Refresh <i className="bi bi-arrow-clockwise" /></button></div>
          <div className="workflow-toolbar"><div className="search-box"><i className="bi bi-search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search workflows..." /></div></div>
          {loading ? <div className="empty-state">Loading workflows…</div> : filtered.length === 0 ? <div className="empty-state">No saved workflows yet. Create your first workflow.</div> : filtered.map((workflow) => <div className="workflow-row" key={workflow.id}><div className="workflow-icon violet"><i className="bi bi-diagram-3" /></div><div className="workflow-info"><strong>{workflow.name}</strong><small>{workflow.definition.steps.length} steps · Updated {new Date(workflow.updated_at).toLocaleString()}</small></div><span className={`status-pill ${workflow.status === 'active' ? 'active' : workflow.status === 'paused' ? 'paused' : 'draft'}`}>{workflow.status}</span><button className="filter-button" onClick={() => { setSelected(workflow); setActiveNav('Builder'); }}>Edit</button><button className="filter-button" onClick={() => void toggleStatus(workflow)}>{workflow.status === 'active' ? 'Pause' : 'Activate'}</button><button className="filter-button" disabled={workflow.status !== 'active' || busy} onClick={() => void runWorkflow(workflow)}>Run</button><button className="row-more" aria-label={`Delete ${workflow.name}`} onClick={() => void removeWorkflow(workflow)}><i className="bi bi-trash3" /></button><button className="text-action" onClick={() => void openExecutions(workflow)}>History</button></div>)}
        </section></>}
        <footer className="footer"><span>© 2026 FlowForge AI</span><span>Real data · Laravel API</span><span><i className="bi bi-circle-fill" /> API connection active</span></footer>
      </div>
    </main>
  </div>;
}
export default App;
