import { EditorView } from '@codemirror/view';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { type Extension } from '@codemirror/state';

// ── Editor chrome (background, cursor, gutters, selection) ──

const lightChrome = EditorView.theme({
  '&': {
    backgroundColor: '#ffffff',
    color: '#1a1a1a',
  },
  '.cm-content': {
    caretColor: '#000',
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: '#000',
  },
  '&.cm-focused .cm-selectionBackground': {
    backgroundColor: '#b3d7ff',
  },
  '.cm-selectionBackground': {
    backgroundColor: '#d7e7f5',
  },
  '.cm-gutters': {
    backgroundColor: '#f8f9fa',
    color: '#999',
    borderRight: '1px solid #eee',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#f0f0f0',
  },
});

const darkChrome = EditorView.theme({
  '&': {
    backgroundColor: '#1e1e1e',
    color: '#d4d4d4',
  },
  '.cm-content': {
    caretColor: '#fff',
  },
  '&.cm-focused .cm-cursor': {
    borderLeftColor: '#fff',
  },
  '&.cm-focused .cm-selectionBackground': {
    backgroundColor: '#264f78',
  },
  '.cm-selectionBackground': {
    backgroundColor: '#3a3d41',
  },
  '.cm-gutters': {
    backgroundColor: '#252526',
    color: '#858585',
    borderRight: '1px solid #333',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#2a2d2e',
  },
});

// ── Syntax highlighting (token-level) ──

const lightHighlight = HighlightStyle.define([
  // Markdown structure
  { tag: tags.heading1, color: '#1a1a1a', fontWeight: 'bold', fontSize: '1.6em' },
  { tag: tags.heading2, color: '#1a1a1a', fontWeight: 'bold', fontSize: '1.4em' },
  { tag: tags.heading3, color: '#1a1a1a', fontWeight: 'bold', fontSize: '1.2em' },
  { tag: tags.heading4, color: '#1a1a1a', fontWeight: 'bold', fontSize: '1.1em' },
  { tag: tags.heading5, color: '#1a1a1a', fontWeight: 'bold', fontSize: '1.05em' },
  { tag: tags.heading6, color: '#666', fontWeight: 'bold' },
  { tag: tags.strong, fontWeight: 'bold' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.link, color: '#2563eb', textDecoration: 'underline' },
  { tag: tags.url, color: '#2563eb' },
  { tag: tags.monospace, fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace', backgroundColor: 'rgba(0,0,0,0.04)', padding: '2px 4px', borderRadius: '3px', fontSize: '0.92em' },
  { tag: tags.quote, color: '#666', borderLeft: '3px solid #ddd', paddingLeft: '8px' },
  { tag: tags.list, color: '#1a1a1a' },
  { tag: tags.processingInstruction, color: '#bbb' },
  { tag: tags.comment, color: '#999', fontStyle: 'italic' },
  // Fenced code language info
  { tag: tags.labelName, color: '#999', fontStyle: 'italic' },
  // Programming-language tokens (for code blocks)
  { tag: tags.keyword, color: '#d73a49', fontWeight: 'bold' },
  { tag: tags.string, color: '#032f62' },
  { tag: tags.number, color: '#005cc5' },
  { tag: tags.variableName, color: '#e36209' },
  { tag: tags.function(tags.variableName), color: '#6f42c1' },
  { tag: tags.typeName, color: '#6f42c1' },
  { tag: tags.operator, color: '#d73a49' },
  { tag: tags.punctuation, color: '#24292e' },
  { tag: tags.propertyName, color: '#005cc5' },
  { tag: tags.tagName, color: '#22863a' },
  { tag: tags.attributeName, color: '#6f42c1' },
]);

const darkHighlight = HighlightStyle.define([
  // Markdown structure
  { tag: tags.heading1, color: '#d4d4d4', fontWeight: 'bold', fontSize: '1.6em' },
  { tag: tags.heading2, color: '#d4d4d4', fontWeight: 'bold', fontSize: '1.4em' },
  { tag: tags.heading3, color: '#d4d4d4', fontWeight: 'bold', fontSize: '1.2em' },
  { tag: tags.heading4, color: '#d4d4d4', fontWeight: 'bold', fontSize: '1.1em' },
  { tag: tags.heading5, color: '#d4d4d4', fontWeight: 'bold', fontSize: '1.05em' },
  { tag: tags.heading6, color: '#999', fontWeight: 'bold' },
  { tag: tags.strong, fontWeight: 'bold' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.link, color: '#4fc1ff', textDecoration: 'underline' },
  { tag: tags.url, color: '#4fc1ff' },
  { tag: tags.monospace, fontFamily: 'SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace', backgroundColor: 'rgba(255,255,255,0.06)', padding: '2px 4px', borderRadius: '3px', fontSize: '0.92em' },
  { tag: tags.quote, color: '#999', borderLeft: '3px solid #444', paddingLeft: '8px' },
  { tag: tags.list, color: '#d4d4d4' },
  { tag: tags.processingInstruction, color: '#666' },
  { tag: tags.comment, color: '#6a9955', fontStyle: 'italic' },
  // Fenced code language info
  { tag: tags.labelName, color: '#888', fontStyle: 'italic' },
  // Programming-language tokens (for code blocks)
  { tag: tags.keyword, color: '#569cd6', fontWeight: 'bold' },
  { tag: tags.string, color: '#ce9178' },
  { tag: tags.number, color: '#b5cea8' },
  { tag: tags.variableName, color: '#9cdcfe' },
  { tag: tags.function(tags.variableName), color: '#dcdcaa' },
  { tag: tags.typeName, color: '#4ec9b0' },
  { tag: tags.operator, color: '#d4d4d4' },
  { tag: tags.punctuation, color: '#d4d4d4' },
  { tag: tags.propertyName, color: '#9cdcfe' },
  { tag: tags.tagName, color: '#569cd6' },
  { tag: tags.attributeName, color: '#9cdcfe' },
]);

// ── Composed theme extensions ──

export const lightTheme: Extension = [
  lightChrome,
  syntaxHighlighting(lightHighlight, { fallback: true }),
];

export const darkTheme: Extension = [
  darkChrome,
  syntaxHighlighting(darkHighlight, { fallback: true }),
];

/**
 * Returns the current system color scheme preference.
 */
export function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
