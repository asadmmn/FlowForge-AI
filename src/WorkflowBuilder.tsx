import { useEffect, useMemo, useState, type DragEvent } from 'react';
import type { Workflow } from './api';

type Kind = 'trigger' | 'action' | 'ai';
type Step = { id: number; kind: Kind; title: string; x: number; y: number };
type Edge = { from: number; to: number };
const meta: Record<Kind, { icon: string; label: string }> = {
  trigger: { icon: 'bi-lightning-charge-fill', label: 'TRIGGER' },
  action: { icon: 'bi-box-arrow-up-right', label: 'ACTION' },
  ai: { icon: 'bi-stars', label: 'AI STEP' },
};

type DraftPayload = { name: string; steps: Step[]; edges: Edge[] };
type Props = { initialWorkflow?: Workflow | null; onSave: (draft: DraftPayload) => void; saving?: boolean };

export default function WorkflowBuilder({ initialWorkflow, onSave, saving = false }: Props) {
  const [name, setName] = useState('New lead enrichment');
  const [steps, setSteps] = useState<Step[]>([
    { id: 1, kind: 'trigger', title: 'New form submission', x: 55, y: 80 },
    { id: 2, kind: 'ai', title: 'Enrich lead with AI', x: 355, y: 80 },
    { id: 3, kind: 'action', title: 'Create CRM contact', x: 655, y: 80 },
  ]);
  const [edges, setEdges] = useState<Edge[]>([{ from: 1, to: 2 }, { from: 2, to: 3 }]);
  const [selected, setSelected] = useState<number | null>(1);
  const [connectFrom, setConnectFrom] = useState<number | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);
  const [message, setMessage] = useState('Select an output port, then choose another step to connect.');
  useEffect(() => {
    if (!initialWorkflow) return;
    setName(initialWorkflow.name);
    setSteps(initialWorkflow.definition.steps.map((step) => ({
      id: Number(step.id), kind: step.type, title: step.name,
      x: Number(step.config?.x ?? 55), y: Number(step.config?.y ?? 80),
    })));
    setEdges(initialWorkflow.definition.edges.map((edge) => ({ from: Number(edge.from), to: Number(edge.to) })));
    setSelected(initialWorkflow.definition.steps.length ? Number(initialWorkflow.definition.steps[0].id) : null);
    setMessage('Loaded saved workflow from the API.');
  }, [initialWorkflow]);
  const current = steps.find((step) => step.id === selected) || null;
  const issues = useMemo(() => {
    const result: string[] = [];
    if (!steps.some((step) => step.kind === 'trigger')) result.push('Add a trigger to start the workflow.');
    if (!steps.some((step) => step.kind === 'action')) result.push('Add at least one action.');
    if (steps.length > 1 && edges.length === 0) result.push('Connect your workflow steps.');
    return result;
  }, [steps, edges]);

  const addStep = (kind: Kind) => {
    const id = Math.max(0, ...steps.map((step) => step.id)) + 1;
    const title = kind === 'trigger' ? 'New webhook trigger' : kind === 'ai' ? 'Generate AI response' : 'Send HTTP request';
    setSteps((items) => [...items, { id, kind, title, x: 75 + ((items.length % 3) * 285), y: 255 + (Math.floor(items.length / 3) * 145) }]);
    setSelected(id);
    setMessage('Step added. Select its output port to create a connection.');
  };

  const chooseStep = (id: number) => {
    if (connectFrom !== null && connectFrom !== id) {
      if (!edges.some((edge) => edge.from === connectFrom && edge.to === id)) {
        setEdges((items) => [...items, { from: connectFrom, to: id }]);
        setMessage('Connection created.');
      }
      setConnectFrom(null);
    }
    setSelected(id);
  };

  const dropStep = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (dragId === null) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(15, Math.min(rect.width - 245, event.clientX - rect.left - 110));
    const y = Math.max(15, Math.min(rect.height - 105, event.clientY - rect.top - 35));
    setSteps((items) => items.map((step) => step.id === dragId ? { ...step, x, y } : step));
    setDragId(null);
  };

  return (
    <section className="builder-shell">
      <header className="builder-toolbar">
        <div className="builder-name-wrap"><i className="bi bi-arrow-left" /><div><input value={name} onChange={(e) => setName(e.target.value)} aria-label="Workflow name" /><small>{initialWorkflow ? 'Saved workflow · editing' : 'New draft workflow'}</small></div></div>
        <div className="builder-toolbar-actions"><button onClick={() => setMessage(issues.length ? issues[0] : 'Workflow structure validated successfully.')}> <i className="bi bi-check2-circle" /> Validate</button><button className="builder-save" onClick={() => { if (issues.length) { setMessage(issues[0]); return; } onSave({ name, steps, edges }); }} disabled={saving}> <i className="bi bi-cloud-arrow-up" /> {saving ? 'Saving…' : 'Save to database'}</button></div>
      </header>
      <div className="builder-layout">
        <aside className="builder-library">
          <div className="builder-overline">STEP LIBRARY</div><p>Add a step to your workflow.</p>
          {(['trigger', 'action', 'ai'] as Kind[]).map((kind) => <button className="builder-library-item" key={kind} onClick={() => addStep(kind)}><span className={'builder-icon ' + kind}><i className={'bi ' + meta[kind].icon} /></span><span><strong>{kind === 'ai' ? 'AI step' : kind[0].toUpperCase() + kind.slice(1)} </strong><small>{kind === 'trigger' ? 'Start automation' : kind === 'action' ? 'Perform an operation' : 'Use an AI model'}</small></span><i className="bi bi-plus-lg" /></button>)}
          <div className="builder-tip"><i className="bi bi-lightbulb" /><strong> Quick tip</strong><p>Click an output port, then click the destination step to connect them.</p></div>
        </aside>
        <main className="builder-center">
          <div className="builder-canvas-header"><span><i /> CANVAS · {steps.length} STEPS</span><button onClick={() => { setSteps([]); setEdges([]); setSelected(null); setMessage('Canvas cleared. Add a trigger to begin.'); }}><i className="bi bi-trash3" /> Clear</button></div>
          <div className="builder-canvas" onDragOver={(e) => e.preventDefault()} onDrop={dropStep}>
            <svg className="builder-edges" aria-hidden="true">
              {edges.map((edge) => {
                const a = steps.find((step) => step.id === edge.from);
                const b = steps.find((step) => step.id === edge.to);
                if (!a || !b) return null;
                const x1 = a.x + 218; const y1 = a.y + 43; const x2 = b.x; const y2 = b.y + 43; const mid = (x1 + x2) / 2;
                return <g key={edge.from + '-' + edge.to}><path d={'M ' + x1 + ' ' + y1 + ' C ' + mid + ' ' + y1 + ', ' + mid + ' ' + y2 + ', ' + x2 + ' ' + y2} /><circle cx={x2} cy={y2} r="4" /></g>;
              })}
            </svg>
            {steps.map((step) => <article key={step.id} className={'builder-node ' + step.kind + (selected === step.id ? ' selected' : '')} style={{ left: step.x, top: step.y }} draggable onDragStart={() => setDragId(step.id)} onClick={() => chooseStep(step.id)}>
              <div className="builder-node-top"><span className={'builder-icon ' + step.kind}><i className={'bi ' + meta[step.kind].icon} /></span><small>{meta[step.kind].label}</small><i className="bi bi-three-dots" /></div>
              <strong>{step.title}</strong><small>{step.kind === 'trigger' ? 'Trigger · Webhook' : step.kind === 'ai' ? 'AI step · Prompt' : 'Action · HTTP request'}</small>
              <button className="builder-port input" aria-label="Input port" onClick={(e) => { e.stopPropagation(); if (connectFrom !== null) chooseStep(step.id); }} />
              <button className="builder-port output" aria-label="Output port" onClick={(e) => { e.stopPropagation(); setConnectFrom(step.id); setSelected(step.id); setMessage('Now click the destination step.'); }} />
            </article>)}
            {steps.length === 0 && <div className="builder-empty"><i className="bi bi-diagram-3" /><strong>Your canvas is empty</strong><span>Add a trigger from the step library.</span></div>}
            <div className="builder-canvas-hint"><i className="bi bi-arrows-move" /> Drag nodes to arrange · Connect using the side ports</div>
          </div>
          <div className="builder-canvas-foot"><span>{message}</span><span>{edges.length} connections</span></div>
        </main>
        <aside className="builder-inspector">
          <div className="builder-overline">CONFIGURATION</div><h3>{current ? 'Step settings' : 'Workflow check'}</h3>
          {current ? <><div className={'builder-kind-label ' + current.kind}>{meta[current.kind].label}</div><label>Step name</label><input value={current.title} onChange={(e) => setSteps((items) => items.map((step) => step.id === current.id ? { ...step, title: e.target.value } : step))} /><label>Step type</label><div className="builder-static-field">{current.kind === 'ai' ? 'AI prompt' : current.kind === 'trigger' ? 'Webhook trigger' : 'HTTP request'}</div><button className="builder-remove" onClick={() => { setSteps((items) => items.filter((step) => step.id !== current.id)); setEdges((items) => items.filter((edge) => edge.from !== current.id && edge.to !== current.id)); setSelected(null); }}> <i className="bi bi-trash3" /> Remove step</button></> : <p className="builder-muted">Select a step on the canvas to edit its settings.</p>}
          <div className="builder-validation"><strong><i className="bi bi-shield-check" /> VALIDATION</strong>{issues.length ? issues.map((issue) => <p key={issue}>{issue}</p>) : <p className="builder-valid"><i className="bi bi-check-circle-fill" /> Workflow structure looks good.</p>}</div>
        </aside>
      </div>
    </section>
  );
}
