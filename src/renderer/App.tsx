import { useState, useCallback, type JSX } from 'react';
import { Editor } from './components/Editor';

export function App(): JSX.Element {
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const handleInject = useCallback(async () => {
    if (!content.trim()) {
      setStatus('Nothing to inject');
      return;
    }

    setStatus('Injecting…');

    try {
      const result = await window.api.inject(content);
      if (result.ok) {
        setStatus('Injected ✓');
        setTimeout(() => window.api.hideWindow(), 200);
      } else {
        setStatus(`Failed: ${result.error}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setStatus(`Error: ${msg}`);
    }
  }, [content]);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Title bar */}
      <div className="title-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>PromptPad</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {status && (
            <span style={{ fontSize: 11, color: '#999' }}>{status}</span>
          )}
          <button
            style={{
              background: 'none',
              border: '1px solid #ccc',
              borderRadius: 3,
              padding: '2px 10px',
              fontSize: 11,
              cursor: 'pointer',
              color: '#555',
            }}
            onClick={handleInject}
            title="Inject (⌘Enter)"
          >
            Inject
          </button>
        </div>
      </div>
      {/* Editor */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Editor onChange={setContent} onInject={handleInject} />
      </div>
    </div>
  );
}
