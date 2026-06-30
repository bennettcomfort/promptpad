import { useEffect, useRef, useState, type JSX } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { defaultKeymap } from '@codemirror/commands';

interface EditorProps {
  initialValue?: string;
  onChange?: (value: string) => void;
}

export function Editor({ initialValue = '', onChange }: EditorProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    if (!containerRef.current || viewRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const newValue = update.state.doc.toString();
        setValue(newValue);
        onChange?.(newValue);
      }
    });

    const state = EditorState.create({
      doc: initialValue,
      extensions: [
        markdown(),
        keymap.of(defaultKeymap),
        updateListener,
        EditorView.theme({
          '&': {
            fontSize: '14px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace',
          },
          '.cm-content': {
            padding: '12px 16px',
            lineHeight: '1.6',
          },
          // Headings
          '.cm-heading': {
            fontWeight: 'bold',
            color: '#1a1a1a',
          },
          '.cm-heading-1': { fontSize: '1.5em' },
          '.cm-heading-2': { fontSize: '1.3em' },
          '.cm-heading-3': { fontSize: '1.15em' },
          // Emphasis
          '.cm-emphasis': { fontStyle: 'italic' },
          '.cm-strong': { fontWeight: 'bold' },
          // Links
          '.cm-link': {
            color: '#2563eb',
            textDecoration: 'underline',
          },
          // Code inline
          '.cm-inline-code': {
            fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace',
            backgroundColor: 'rgba(0,0,0,0.05)',
            padding: '1px 4px',
            borderRadius: '3px',
            fontSize: '0.92em',
          },
          // Lists
          '.cm-list-bullet': {
            color: '#666',
          },
          // Fenced code block markers
          '.cm-code-block': {
            fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace',
          },
        }),
      ],
    });

    const view = new EditorView({
      state,
      parent: containerRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  // Update editor content when initialValue prop changes (e.g. loading a draft)
  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === initialValue) return;

    view.dispatch({
      changes: {
        from: 0,
        to: view.state.doc.length,
        insert: initialValue,
      },
    });
  }, [initialValue]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div
        ref={containerRef}
        style={{ flex: 1, overflow: 'auto' }}
      />
      <div
        style={{
          padding: '4px 12px',
          fontSize: '11px',
          color: '#999',
          borderTop: '1px solid rgba(0,0,0,0.06)',
          textAlign: 'right',
          userSelect: 'none',
        }}
      >
        {value.length} chars
      </div>
    </div>
  );
}
