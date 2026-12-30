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
