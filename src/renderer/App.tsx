import type { JSX } from 'react';

export function App(): JSX.Element {
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Draggable title bar region */}
      <div className="title-bar">
        PromptPad
      </div>
      {/* Main content */}
      <div style={{ flex: 1, padding: '16px', overflow: 'auto' }}>
        PromptPad
      </div>
    </div>
  );
}
