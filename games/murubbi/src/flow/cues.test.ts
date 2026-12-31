import { describe, expect, it } from 'vitest';
import { Game } from '../engine/test-kit';
import type { MurubbiView, ResultView } from '../engine';
import { cueFor, entranceKey } from './cues';

const base = new Game().view('public');
const v = (patch: Partial<MurubbiView>): MurubbiView => ({ ...base, ...patch });
const result = (nalish: ResultView['nalish']): ResultView => ({ winners: [], auntyWon: false, nalish, deltas: {}, missed: [], shamed: [], rishta: null });

describe('sound cues (DECISIONS #36)', () => {
  it('starts silent: no cue without an earlier view or while paused', () => {
    expect(cueFor(null, v({ phase: 'ashche' }), 'table')).toBeNull();
    expect(cueFor(v({ phase: 'submitting' }), v({ phase: 'ashche', paused: 'host' }), 'table')).toBeNull();
  });

  it('coughs on every phone when Murubbi Ashche! starts (spec, Twists: "A cough sounds")', () => {
    for (const scope of ['table', 'player'] as const) {
      expect(cueFor(v({ phase: 'submitting' }), v({ phase: 'ashche' }), scope)).toBe('cough');
    }
    expect(cueFor(v({ phase: 'ashche' }), v({ phase: 'ashche' }), 'table')).toBeNull();
  });

  it("rings time-up when the answer timer closes on someone still choosing (spec, \"Timer\")", () => {
    const pending = [base.players[1]!.id];
    expect(cueFor(v({ phase: 'submitting', pending }), v({ phase: 'reveal', pending: [] }), 'table')).toBe('time-up');
    expect(cueFor(v({ phase: 'submitting', pending: [] }), v({ phase: 'reveal' }), 'table')).toBeNull();
    // A skipped prompt starts a new round: no alarm.
    expect(cueFor(v({ phase: 'submitting', pending }), v({ phase: 'submitting', roundNumber: base.roundNumber + 1 }), 'table')).toBeNull();
  });

  it('marks a Nalish: a gasp when it lands, a boo when it misses', () => {
    const by = base.players[0]!.id;
    const accused = base.players[1]!.id;
    expect(cueFor(v({ phase: 'nalish' }), v({ phase: 'result', result: result({ by, accused, correct: true }) }), 'table')).toBe('gasp');
    expect(cueFor(v({ phase: 'nalish' }), v({ phase: 'result', result: result({ by, accused, correct: false }) }), 'table')).toBe('boo');
  });

  it('claps for the writer reveal and rolls the drums for the end', () => {
    expect(cueFor(v({ phase: 'pick' }), v({ phase: 'result', result: result(null) }), 'table')).toBe('clap');
    expect(cueFor(v({ phase: 'result' }), v({ phase: 'over' }), 'table')).toBe('drumroll');
  });

  it("keeps a player's own phone to the twist sounds, so the room is not a chorus", () => {
    expect(cueFor(v({ phase: 'pick' }), v({ phase: 'result', result: result(null) }), 'player')).toBeNull();
  });
});

describe('twist entrance timing (spec, "Tutorial and twist entrances")', () => {
  const twist = (id: NonNullable<MurubbiView['twist']>['id']) => ({ id, blackout: false, exposed: null, rishta: null });
  it('bursts in once per round while answers are chosen', () => {
    expect(entranceKey(v({ phase: 'submitting', roundNumber: 2, twist: twist('bua') }))).toBe('2:bua');
    expect(entranceKey(v({ phase: 'reveal', twist: twist('bua') }))).toBeNull();
    expect(entranceKey(v({ phase: 'submitting', twist: null }))).toBeNull();
    expect(entranceKey(v({ phase: 'submitting', twist: twist('bua'), paused: 'host' }))).toBeNull();
  });

  it('keeps Murubbi Ashche! a surprise until the cough', () => {
    expect(entranceKey(v({ phase: 'submitting', twist: twist('murubbi-ashche') }))).toBeNull();
    expect(entranceKey(v({ phase: 'ashche', roundNumber: 3, twist: twist('murubbi-ashche') }))).toBe('3:murubbi-ashche');
  });
});
