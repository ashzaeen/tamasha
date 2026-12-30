const BLANK = /_{3,}/g;

/** The prompt split around its blanks, so answers can be dropped in. */
export function promptPieces(text: string): string[] {
  return text.split(BLANK);
}

/**
 * The answers for a prompt's blanks, from a winning line as the history keeps
 * it (two-blank answers are joined with " / "). Empty when the prompt has no blank.
 */
export function blankFill(promptText: string, answer: string): string[] {
  const blanks = promptPieces(promptText).length - 1;
  if (blanks <= 0) return [];
  if (blanks === 1) return [answer];
  const parts = answer.split(' / ');
  return parts.length === blanks ? parts : [answer];
}

/** The prompt read aloud with its answers in the blanks; the answer is added after a prompt with no blank. */
export function filledLine(promptText: string, answer: string): string {
  const pieces = promptPieces(promptText);
  const fill = blankFill(promptText, answer);
  if (fill.length === 0) return `${promptText} ${answer}`;
  return pieces.map((p, i) => p + (i < pieces.length - 1 ? (fill[i] ?? fill[0] ?? '') : '')).join('');
}
