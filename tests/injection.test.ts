import { describe, it, expect } from 'vitest';
import { activateAppScript, PASTE_SCRIPT, GET_FRONTAPP_SCRIPT } from '../src/main/applescript/scripts';

describe('AppleScript builders — security invariants', () => {
  describe('activateAppScript', () => {
    it('produces a script with the app name quoted', () => {
      const script = activateAppScript('Google Chrome');
      expect(script).toBe('tell application "Google Chrome" to activate');
    });

    it('escapes double quotes in the app name', () => {
      const script = activateAppScript('App "With" Quotes');
      expect(script).toBe('tell application "App \\"With\\" Quotes" to activate');
    });

    it('escapes backslashes in the app name', () => {
      const script = activateAppScript('App\\With\\Backslashes');
      expect(script).toBe('tell application "App\\\\With\\\\Backslashes" to activate');
    });

    it('does NOT contain any user text interpolation pattern', () => {
      // The script should only contain the app name inside tell "...activate".
      // It must NOT interleave user text into a keystroke or do shell script.
      const script = activateAppScript('Safari');
      expect(script).not.toContain('keystroke');
      expect(script).not.toContain('do shell script');
      expect(script).toContain('activate');
    });

    it('handles empty app name gracefully', () => {
      const script = activateAppScript('');
      expect(script).toBe('tell application "" to activate');
    });
  });

  describe('PASTE_SCRIPT', () => {
    it('is a fixed string — no parameters, no interpolation', () => {
      expect(PASTE_SCRIPT).toBe(
        'tell application "System Events"\n  keystroke "v" using command down\nend tell',
      );
    });

    it('does NOT contain any placeholder for user text', () => {
      expect(PASTE_SCRIPT).not.toContain('%s');
      expect(PASTE_SCRIPT).not.toContain('${');
      expect(PASTE_SCRIPT).not.toContain('{{');
      expect(PASTE_SCRIPT).not.toContain('REPLACE');
    });

    it('only sends Cmd+V (no raw text typing)', () => {
      expect(PASTE_SCRIPT).toContain('keystroke "v"');
      // Should not contain any keystroke with custom text
      expect(PASTE_SCRIPT.match(/keystroke/g)).toHaveLength(1);
    });
  });

  describe('GET_FRONTAPP_SCRIPT', () => {
    it('is a fixed string', () => {
      expect(GET_FRONTAPP_SCRIPT).toBe(
        'tell application "System Events" to get name of first application process whose frontmost is true',
      );
    });

    it('does not take any parameters', () => {
      expect(GET_FRONTAPP_SCRIPT).not.toContain('%s');
      expect(GET_FRONTAPP_SCRIPT).not.toContain('${');
    });
  });
});
