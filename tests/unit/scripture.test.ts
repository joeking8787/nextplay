import { describe, expect, it } from 'vitest';

import { displayText, missingTextLine, verseLabel } from '../../src/content/scripture';

const passage = 'All will know that it is not by sword or spear that the LORD saves.';

describe('scripture display', () => {
  it('shows the whole passage without an excerpt', () => {
    expect(displayText(passage)).toBe(passage);
  });
  it('adds … where words are cut on both sides', () => {
    expect(displayText(passage, 'not by sword or spear')).toBe('…not by sword or spear…');
  });
  it('no leading … at the start of the passage', () => {
    expect(displayText(passage, 'All will know')).toBe('All will know…');
  });
  it('no trailing … when only punctuation follows', () => {
    expect(displayText(passage, 'the LORD saves')).toBe('…the LORD saves');
  });
  it('returns null for missing text', () => {
    expect(displayText('  ')).toBeNull();
  });
  it('labels and fallback', () => {
    expect(verseLabel('2 Timothy 1:7')).toBe('2 Timothy 1:7 · BSB');
    expect(missingTextLine('Open your Bible to {ref}.', '2 Timothy 1:7')).toBe(
      'Open your Bible to 2 Timothy 1:7.',
    );
  });
});
