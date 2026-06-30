import { useEffect, useRef, useState, type JSX } from 'react';
import { EditorView, keymap } from '@codemirror/view';
import { EditorState, Compartment } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { defaultKeymap } from '@codemirror/commands';
import { LanguageDescription } from '@codemirror/language';
import { lightTheme, darkTheme, getSystemTheme } from '../theme';

interface EditorProps {
  initialValue?: string;
  onChange?: (value: string) => void;
}

/**
 * Lazy-load language support for fenced code blocks.
 * CodeMirror's markdown extension uses LanguageDescription objects
 * which can carry an async load() method.
 */
const codeLanguages = [
  LanguageDescription.of({
    name: 'javascript',
    alias: ['js'],
    async load() {
      const { javascript } = await import('@codemirror/lang-javascript');
      return javascript();
    },
  }),
  LanguageDescription.of({
    name: 'typescript',
    alias: ['ts'],
    async load() {
      const { javascript } = await import('@codemirror/lang-javascript');
      return javascript({ typescript: true });
    },
  }),
  LanguageDescription.of({
    name: 'python',
    alias: ['py'],
    async load() {
      const { python } = await import('@codemirror/lang-python');
      return python();
    },
  }),
  LanguageDescription.of({
    name: 'json',
    async load() {
      const { json } = await import('@codemirror/lang-json');
      return json();
    },
  }),

];

export function Editor({ initialValue = '', onChange }: EditorProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const [value, setValue] = useState(initialValue);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(getSystemTheme);

  // Compartment for dynamic theme reconfiguration
  const themeCompartment = useRef(new Compartment()).current;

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
        markdown({ codeLanguages }),
        keymap.of(defaultKeymap),
        updateListener,
        themeCompartment.of(themeMode === 'dark' ? darkTheme : lightTheme),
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

  // Update editor content when initialValue prop changes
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

  // Listen for system theme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setThemeMode(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Apply theme change to the editor via compartment reconfiguration
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;

    view.dispatch({
      effects: themeCompartment.reconfigure(
        themeMode === 'dark' ? darkTheme : lightTheme,
      ),
    });
  }, [themeMode]);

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
        {value.length} chars · {themeMode} mode
      </div>
    </div>
  );
}
