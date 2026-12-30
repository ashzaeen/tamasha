import { describe, expect, it } from 'vitest';
import { ROLE_CATALOG } from '../engine';
import { ROLE_HELP } from './roles';

describe('Role help (spec: Beginners, Role help)', () => {
  it('every role in the catalogue has power text and a tip in both languages', () => {
    for (const id of Object.keys(ROLE_CATALOG)) {
      const help = ROLE_HELP[id as keyof typeof ROLE_HELP];
      expect(help, id).toBeDefined();
      for (const t of [help.power, help.play]) {
        expect(t.bn.trim(), id).not.toBe('');
        expect(t.en.trim(), id).not.toBe('');
      }
    }
  });
  it('Bangla copy never calls a game খেলা', () => {
    for (const [id, help] of Object.entries(ROLE_HELP)) {
      expect(help.power.bn + help.play.bn, id).not.toMatch(/খেলা/);
    }
  });
});

import { HOW_TO_PLAY } from './howToPlay';

describe('How to play copy', () => {
  it('has both languages and never calls a game খেলা', () => {
    for (const sec of HOW_TO_PLAY) {
      for (const t of [sec.title, sec.body]) {
        expect(t.bn.trim() && t.en.trim()).toBeTruthy();
        expect(t.bn).not.toMatch(/খেলা/);
      }
    }
  });
});

describe('reaction faces (spec "Player screens": Out of the game)', () => {
  it('every engine reaction has an emoji and a label in both languages', async () => {
    const { REACTIONS } = await import('../engine');
    const { REACTION_FACES } = await import('./reactions');
    for (const r of REACTIONS) {
      expect(REACTION_FACES[r].emoji.length).toBeGreaterThan(0);
      expect(REACTION_FACES[r].label.bn.length * REACTION_FACES[r].label.en.length).toBeGreaterThan(0);
    }
  });
});
