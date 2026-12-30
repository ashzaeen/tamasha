import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { ctx, id, players, settingsWith } from './testkit';
import type { MafiaState } from './types';

const dealt = (): MafiaState => mafiaEngine.setup(settingsWith(), players(6), ctx(4));

describe('Ready gate (spec, "Dealing on everyone\'s phones" 4)', () => {
  it('a phone taps Ready while dealing; tapping again changes nothing', () => {
    let s = mafiaEngine.reduce(dealt(), { type: 'phone-ready', from: id(1) }, ctx());
    s = mafiaEngine.reduce(s, { type: 'phone-ready', from: id(1) }, ctx());
    expect(s.ready).toEqual([id(1)]);
  });

  it('every view shows who is ready, and nothing about cards', () => {
    const s = mafiaEngine.reduce(dealt(), { type: 'phone-ready', from: id(2) }, ctx());
    const pub = mafiaEngine.view(s, { kind: 'public' });
    const mine = mafiaEngine.view(s, { kind: 'player', playerId: id(3) });
    expect(pub.kind === 'public' && pub.ready).toEqual([id(2)]);
    expect(mine.kind === 'player' && mine.ready).toEqual([id(2)]);
  });

  it('a redeal clears Ready: everyone looks at their new card', () => {
    const s = mafiaEngine.reduce(mafiaEngine.reduce(dealt(), { type: 'phone-ready', from: id(1) }, ctx()), { type: 'redeal' }, ctx(9));
    expect(s.ready ?? []).toEqual([]);
  });

  it('Ready is refused once play starts, and from someone not in the game', () => {
    const started = mafiaEngine.reduce(dealt(), { type: 'start' }, ctx());
    expect(() => mafiaEngine.reduce(started, { type: 'phone-ready', from: id(1) }, ctx())).toThrow();
    expect(() => mafiaEngine.reduce(dealt(), { type: 'phone-ready', from: id(99) }, ctx())).toThrow();
    expect(mafiaEngine.view(started, { kind: 'public' }).kind === 'public' && (mafiaEngine.view(started, { kind: 'public' }) as { ready: unknown }).ready).toEqual([]);
  });
});
