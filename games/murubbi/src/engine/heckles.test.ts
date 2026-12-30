import { describe, expect, it } from 'vitest';
import { HECKLE_COUNT, HECKLE_GAP_MS, HECKLES_KEPT } from './heckles';
import { Game } from './test-kit';

// Spec, "Screen flow (own phones)", Waiting: live status and heckle reactions.
describe('Waiting: heckle reactions', () => {
  it('the Murubbi and players who answered can heckle; players still choosing cannot', () => {
    const g = new Game({ mode: 'own-phones' });
    const [a, b] = g.answerers;
    g.do({ type: 'heckle', playerId: g.murubbi, heckle: 0 });
    expect(() => g.do({ type: 'heckle', playerId: a, heckle: 1 })).toThrow(/Answer first/);
    g.submitFor(a);
    g.do({ type: 'heckle', playerId: a, heckle: 1 });
    expect(g.view(b).heckles.map((h) => h.heckle)).toEqual([0, 1]);
  });

  it('the Murubbi cannot heckle while judging; everyone else can', () => {
    const g = new Game({ mode: 'own-phones' });
    g.submitAll();
    expect(() => g.do({ type: 'heckle', playerId: g.murubbi, heckle: 0 })).toThrow(/busy/);
    g.do({ type: 'heckle', playerId: g.answerers[0], heckle: 2 });
    expect(g.view('public').heckles).toHaveLength(1);
  });

  it('refuses an unknown heckle and a heckle too soon after the last', () => {
    const g = new Game({ mode: 'own-phones' });
    expect(() => g.do({ type: 'heckle', playerId: g.murubbi, heckle: HECKLE_COUNT })).toThrow();
    g.do({ type: 'heckle', playerId: g.murubbi, heckle: 0 });
    expect(() => g.do({ type: 'heckle', playerId: g.murubbi, heckle: 0 })).toThrow(/Slow down/);
    g.now += HECKLE_GAP_MS;
    g.do({ type: 'heckle', playerId: g.murubbi, heckle: 0 });
  });

  it('keeps only the newest few, and clears with the round', () => {
    const g = new Game({ mode: 'own-phones' });
    for (let i = 0; i < HECKLES_KEPT + 2; i++) {
      g.now += HECKLE_GAP_MS;
      g.do({ type: 'heckle', playerId: g.murubbi, heckle: i % HECKLE_COUNT });
    }
    expect(g.view('host').heckles).toHaveLength(HECKLES_KEPT);
    g.playRound();
    expect(g.view('host').heckles).toEqual([]);
  });

  it('never carries anything but who heckled, which heckle and when (hidden information)', () => {
    const g = new Game({ mode: 'own-phones' });
    g.submitFor(g.answerers[0]);
    g.do({ type: 'heckle', playerId: g.answerers[0], heckle: 3 });
    for (const h of g.view('public').heckles) expect(Object.keys(h).sort()).toEqual(['at', 'by', 'heckle']);
  });
});
