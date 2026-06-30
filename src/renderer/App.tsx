import { useState, type JSX } from 'react';
import { Editor } from './components/Editor';

export function App(): JSX.Element {
  const [, setContent] = useState('');

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Draggable title bar region */}
      <div className="title-bar">
        PromptPad
      </div>
      {/* Editor */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Editor onChange={setContent} />
      </div>
    </div>
  );
}
