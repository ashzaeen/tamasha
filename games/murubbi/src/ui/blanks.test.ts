import { describe, expect, it } from 'vitest';
import { blankFill, filledLine, promptPieces } from './blanks';

// Spec, "Ending and edge cases": the best answers replay as they were played.
describe('Best answers replay inside the prompt', () => {
  it('drops a one-blank answer into the blank', () => {
    expect(blankFill('Nani found ____ in my bag.', 'a love letter')).toEqual(['a love letter']);
  });
  it('splits a two-blank answer into both blanks', () => {
    expect(blankFill('____ is better than ____.', 'Biryani / a wedding')).toEqual(['Biryani', 'a wedding']);
  });
  it('keeps an answer whole when it cannot be split cleanly', () => {
    expect(blankFill('____ beats ____.', 'one / two / three')).toEqual(['one / two / three']);
  });
  it('gives nothing to fill when the prompt has no blank', () => {
    expect(blankFill('Say something nice.', 'no')).toEqual([]);
    expect(promptPieces('Say something nice.')).toHaveLength(1);
  });
});

// Spec, "Ending and edge cases": the shareable top answer.
describe('filled line', () => {
  it('reads the prompt with the answer in its blanks', () => {
    expect(filledLine('Nani found ____ in my bag.', 'a love letter')).toBe('Nani found a love letter in my bag.');
    expect(filledLine('____ beats ____.', 'Biryani / a wedding')).toBe('Biryani beats a wedding.');
    expect(filledLine('Say something.', 'no')).toBe('Say something. no');
  });
});
