// Display rules for Scripture (SPEC §7, Scripture text). Never alters verse text.

const ELLIPSIS = '…';
const hasWords = (s: string) => /[\p{L}\p{N}]/u.test(s);

/**
 * The text a card shows: the excerpt (with … where words are cut) if given,
 * otherwise the whole passage. Returns null when the passage text is missing.
 */
export function displayText(passage: string, excerpt?: string): string | null {
  if (!passage.trim()) return null;
  if (!excerpt) return passage;
  const at = passage.indexOf(excerpt);
  if (at < 0) return passage; // content:check prevents this; never show a non-exact excerpt
  const before = passage.slice(0, at);
  const after = passage.slice(at + excerpt.length);
  return `${hasWords(before) ? ELLIPSIS : ''}${excerpt}${hasWords(after) ? ELLIPSIS : ''}`;
}

/** "2 Timothy 1:7 · BSB" */
export function verseLabel(ref: string): string {
  return `${ref} · BSB`;
}

/** "Open your Bible to 2 Timothy 1:7." from config.scripture.fallbackWhenTextMissing. */
export function missingTextLine(template: string, ref: string): string {
  return template.replace('{ref}', ref);
}
