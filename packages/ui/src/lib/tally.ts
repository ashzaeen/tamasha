/** Chalk tally marks, gully-cricket style: groups of five (four bars and a slash). */
export function tallyGroups(score: number, maxGroups = 6): number[] {
  const n = Math.max(0, Math.floor(score));
  const groups: number[] = [];
  for (let left = n; left > 0 && groups.length < maxGroups; left -= 5) groups.push(Math.min(5, left));
  return groups;
}

/** True when the score has more marks than the wall shows. */
export function tallyOverflows(score: number, maxGroups = 6): boolean {
  return Math.floor(score) > maxGroups * 5;
}
