import { useState } from 'react';
import WorkflowBuilder from './WorkflowBuilder';

type Workflow = {
  name: string;
  trigger: string;
  updated: string;
  status: 'Active' | 'Draft' | 'Paused';
  runs: string;
  icon: string;
  tone: string;
};

const initialWorkflows: Workflow[] = [
  { name: 'New lead enrichment', trigger: 'When a form is submitted', updated: '4 min ago', status: 'Active', runs: '1,284', icon: 'bi-person-plus', tone: 'violet' },
  { name: 'Support ticket triage', trigger: 'When a ticket is created', updated: '18 min ago', status: 'Active', runs: '856', icon: 'bi-headset', tone: 'blue' },
  { name: 'Weekly team digest', trigger: 'Every Monday at 9:00 AM', updated: 'Yesterday', status: 'Draft', runs: '12', icon: 'bi-envelope-paper', tone: 'amber' },
];

function App() {
  const [activeNav, setActiveNav] = useState('Overview');
  const [workflows, setWorkflows] = useState(initialWorkflows);
  const [query, setQuery] = useState('');

  const filtered = workflows.filter((workflow) =>
    workflow.name.toLowerCase().includes(query.toLowerCase()),
  );

  const createWorkflow = () => {
    const name = window.prompt('Name your workflow');
    if (!name?.trim()) return;
    setWorkflows((items) => [
      { name: name.trim(), trigger: 'Choose a trigger to get started', updated: 'Just now', status: 'Draft', runs: '0', icon: 'bi-stars', tone: 'violet' },
      ...items,
    ]);
    setActiveNav('Workflows');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark"><i className="bi bi-diagram-3-fill" /></span><span>flowforge<span className="brand-ai">.ai</span></span></a>
        <div className="workspace-switch"><div className="workspace-avatar">F</div><div><strong>Flowforge Studio</strong><small>Free workspace</small></div><i className="bi bi-chevron-expand ms-auto" /></div>
        <div className="nav-label">WORKSPACE</div>
        {['Overview', 'Workflows', 'Builder', 'Executions', 'Integrations'].map((item) => (
          <button key={item} className={`nav-link ${activeNav === item ? 'active' : ''}`} onClick={() => setActiveNav(item)}>
            <i className={`bi ${item === 'Overview' ? 'bi-grid-1x2' : item === 'Workflows' || item === 'Builder' ? 'bi-diagram-3' : item === 'Executions' ? 'bi-clock-history' : 'bi-plug'}`} />{item}
            {item === 'Workflows' && <span className="nav-count">{workflows.length}</span>}
          </button>
        ))}
        <div className="nav-label mt-4">BUILD</div>
        {['Templates', 'AI playground'].map((item) => <button key={item} className={`nav-link ${activeNav === item ? 'active' : ''}`} onClick={() => setActiveNav(item)}><i className={item === 'Templates' ? 'bi bi-collection' : 'bi bi-stars'} />{item}</button>)}
        <div className="sidebar-bottom"><div className="usage-card"><div className="d-flex justify-content-between"><span>Monthly runs</span><strong>2,152 / 5,000</strong></div><div className="usage-track"><span /></div><small>Resets in 12 days</small></div><div className="profile-row"><div className="profile-avatar">AQ</div><div><strong>Workspace Admin</strong><small>admin@flowforge.ai</small></div><i className="bi bi-three-dots ms-auto" /></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar"><div className="breadcrumb-text">Workspace <i className="bi bi-chevron-right" /> <strong>{activeNav}</strong></div><div className="top-actions"><button className="icon-button" aria-label="Help"><i className="bi bi-question-circle" /></button><button className="icon-button" aria-label="Notifications"><i className="bi bi-bell" /><span /></button><div className="top-avatar">AQ</div></div></header>
        <div className="page-content">
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> YOUR AUTOMATION HQ</div><h1>{activeNav === 'Overview' ? 'Good morning, Admin' : activeNav}</h1><p>Here's what's happening across your workflows today.</p></div><button className="btn-create" onClick={createWorkflow}><i className="bi bi-plus-lg" /> Create workflow</button></section>
          {activeNav === 'Builder' ? <WorkflowBuilder /> : <><section className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Total executions</span><i className="bi bi-lightning-charge" /></div><div className="stat-value">2,152</div><div className="stat-foot positive"><i className="bi bi-arrow-up-right" /> 18.6% <span>vs last month</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>Active workflows</span><i className="bi bi-diagram-3" /></div><div className="stat-value">{workflows.filter((w) => w.status === 'Active').length.toString().padStart(2, '0')}</div><div className="stat-foot"><span>Across your workspace</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>Success rate</span><i className="bi bi-check2-circle" /></div><div className="stat-value">98.4<span className="stat-unit">%</span></div><div className="stat-foot positive"><i className="bi bi-arrow-up-right" /> 2.4% <span>vs last month</span></div></article>
            <article className="stat-card"><div className="stat-top"><span>Time saved</span><i className="bi bi-hourglass-split" /></div><div className="stat-value">46.5<span className="stat-unit">h</span></div><div className="stat-foot"><span>This month</span></div></article>
          </section>
          <section className="content-grid">
            <article className="panel workflow-panel"><div className="panel-heading"><div><h2>Recent workflows</h2><p>Your latest automations at a glance</p></div><button className="text-action" onClick={() => setActiveNav('Workflows')}>View all <i className="bi bi-arrow-up-right" /></button></div><div className="workflow-toolbar"><div className="search-box"><i className="bi bi-search" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search workflows..." /></div><button className="filter-button"><i className="bi bi-sliders" /> Filter</button></div><div className="workflow-list">{filtered.map((workflow) => <div className="workflow-row" key={workflow.name}><div className={`workflow-icon ${workflow.tone}`}><i className={`bi ${workflow.icon}`} /></div><div className="workflow-info"><strong>{workflow.name}</strong><small>{workflow.trigger}</small></div><div className="workflow-runs"><strong>{workflow.runs}</strong><small>Runs</small></div><span className={`status-pill ${workflow.status.toLowerCase()}`}><span />{workflow.status}</span><span className="workflow-updated">{workflow.updated}</span><button className="row-more" aria-label={`More options for ${workflow.name}`}><i className="bi bi-three-dots" /></button></div>)}{filtered.length === 0 && <div className="empty-state">No workflows match your search.</div>}</div><button className="new-workflow-link" onClick={createWorkflow}><i className="bi bi-plus-circle" /> Create a new workflow</button></article>
            <article className="panel activity-panel"><div className="panel-heading"><div><h2>Execution activity</h2><p>Live workspace overview</p></div><span className="activity-live"><span /> LIVE</span></div><div className="activity-chart"><div className="chart-y-labels"><span>120</span><span>90</span><span>60</span><span>30</span><span>0</span></div><div className="chart-main"><div className="chart-gridlines"><span /><span /><span /><span /><span /></div><svg viewBox="0 0 420 180" preserveAspectRatio="none" role="img" aria-label="Illustrative workflow executions chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#7667f8" stopOpacity=".22" /><stop offset="100%" stopColor="#7667f8" stopOpacity="0" /></linearGradient></defs><path d="M0 135 C25 120 35 130 55 112 S95 118 112 95 S150 110 170 78 S210 94 230 72 S270 84 290 54 S330 73 350 43 S390 52 420 25 L420 180 L0 180Z" fill="url(#chartFill)" /><path d="M0 135 C25 120 35 130 55 112 S95 118 112 95 S150 110 170 78 S210 94 230 72 S270 84 290 54 S330 73 350 43 S390 52 420 25" fill="none" stroke="#7869f6" strokeWidth="2.5" /></svg><div className="chart-x-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div><div className="chart-legend"><span><i className="legend-dot" /> Successful runs</span><span><i className="legend-dot muted" /> Failed runs</span></div><div className="activity-summary"><div><strong>2,152</strong><small>Total runs</small></div><div><strong>34</strong><small>Failed</small></div><div><strong>12.8s</strong><small>Avg. duration</small></div></div></article>
          </section>
          <section className="bottom-grid"><article className="panel quick-panel"><div className="panel-heading"><div><h2>Start building</h2><p>Pick up where your ideas begin</p></div></div><div className="quick-actions"><button onClick={createWorkflow}><span className="quick-icon violet"><i className="bi bi-diagram-3" /></span><span><strong>Blank workflow</strong><small>Start from scratch</small></span><i className="bi bi-arrow-up-right ms-auto" /></button><button onClick={() => setActiveNav('Templates')}><span className="quick-icon amber"><i className="bi bi-grid" /></span><span><strong>Explore templates</strong><small>Use a pre-built flow</small></span><i className="bi bi-arrow-up-right ms-auto" /></button><button onClick={() => setActiveNav('AI playground')}><span className="quick-icon blue"><i className="bi bi-stars" /></span><span><strong>Try AI assistant</strong><small>Build with natural language</small></span><i className="bi bi-arrow-up-right ms-auto" /></button></div></article><article className="tip-card"><div className="tip-glow" /><div className="tip-label"><i className="bi bi-stars" /> FLOWFORGE AI TIP</div><h3>Let AI handle the busywork.</h3><p>Turn repetitive tasks into reliable workflows. Start with one small process and scale from there.</p><button onClick={() => setActiveNav('AI playground')}>Explore AI features <i className="bi bi-arrow-right" /></button><div className="tip-decoration"><i className="bi bi-magic" /></div></article></section>
          <footer className="footer"><span>© 2026 FlowForge AI</span><span>Build smarter. Flow faster.</span><span><i className="bi bi-circle-fill" /> All systems operational</span></footer></>}
        </div>
      </main>
    </div>
  );
}

export default App;
