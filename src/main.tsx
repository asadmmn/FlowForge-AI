import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './styles.css';
import './builder.css';
import App from './App';

class AppErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FlowForge AI render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#0b1020', color: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
          <section style={{ width: 'min(100%, 620px)', padding: 28, border: '1px solid #334155', borderRadius: 18, background: '#111a2e' }}>
            <p style={{ color: '#f87171', fontWeight: 700, letterSpacing: 2, fontSize: 12 }}>FLOWFORGE AI · RENDER ERROR</p>
            <h1 style={{ fontSize: 26, marginBottom: 12 }}>The workspace couldn't load</h1>
            <p style={{ color: '#cbd5e1' }}>A frontend error stopped the application from rendering. Refresh the page; if it continues, share the diagnostic message below.</p>
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', padding: 14, borderRadius: 10, background: '#080d18', color: '#fca5a5', fontSize: 12 }}>{this.state.error.message}</pre>
            <button onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 9, padding: '11px 16px', background: '#8b5cf6', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Reload application</button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  document.body.innerHTML = '<main style="padding:24px;font:16px system-ui;color:#b91c1c">FlowForge AI could not find its application root element.</main>';
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>,
  );
}
