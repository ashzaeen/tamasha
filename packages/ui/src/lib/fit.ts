/**
 * Shrinks a font size for long strings in fixed-size art (posters, signs),
 * where adjustsFontSizeToFit is not available (web) or not enough. English
 * often runs longer than Bangla.
 */
export function fitFont(text: string, base: number, fitsChars: number, min = 12): number {
  if (text.length <= fitsChars) return base;
  return Math.max(min, Math.floor((base * fitsChars) / text.length));
}
