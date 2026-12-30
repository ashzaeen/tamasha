import { playerId, type Locale, type PlayerId } from '@tamasha/core';
import { DEFAULT_SETTINGS, newGame, type BuiltRoleId, type MafiaSettings, type MafiaState } from '../engine';
import { PRACTICE_LINES, PRACTICE_NAMES, type PracticeStepId } from '../lines/practice';
import { act } from './game';

/**
 * Practice game (spec "Beginners": a two-minute guided round). A scripted
 * five-player round played through the real engine, so what the coach says is
 * what the rules do: the Mafia picks, the Doctor saves, the Detective reads the
 * Mafia, nobody dies, the vote finds the Mafia, the Town wins. Every card is
 * open: this is the one screen where that is fine, since nobody is playing.
 */
export interface PracticeStep {
  readonly id: PracticeStepId;
  /** The game as it stands at this step, from the engine. */
  readonly state: MafiaState;
  /** Players the step is about, for the screen to light up. */
  readonly focus: readonly PlayerId[];
}

const ROLES: readonly BuiltRoleId[] = ['doctor', 'goon', 'vanilla-townie', 'detective', 'vanilla-townie'];
const p = (n: number) => playerId(`practice-${n}`);
const DOCTOR = p(0);
const MAFIA = p(1);
const TARGET = p(2);
const DETECTIVE = p(3);

/** One seconds budget per step; the whole round fits the spec's two minutes. */
export const PRACTICE_STEP_SECONDS = 12;

export function practiceRound(locale: Locale): PracticeStep[] {
  const deck: Partial<Record<BuiltRoleId, number>> = {};
  for (const r of ROLES) deck[r] = (deck[r] ?? 0) + 1;
  const settings: MafiaSettings = { ...DEFAULT_SETTINGS, setup: { kind: 'custom', roles: deck } };
  const players = PRACTICE_NAMES.map((n, i) => ({ id: p(i), name: n[locale] }));
  const run = (s: MafiaState, action: Parameters<typeof act>[1]) => act(s, action, 1, 0);

  const dealt = newGame(settings, players, deck, ROLES);
  const night = run(dealt, { type: 'start' });
  const mafia = run(night, { type: 'mafia-kill', target: TARGET });
  const doctor = run(mafia, { type: 'night-action', actor: DOCTOR, target: TARGET });
  const detective = run(doctor, { type: 'night-action', actor: DETECTIVE, target: MAFIA });
  const morning = run(detective, { type: 'resolve-night' });
  const voting = run(morning, { type: 'start-vote' });
  const out = run(run(voting, { type: 'vote-out', target: MAFIA }), { type: 'confirm-vote-out' });
  const over = out.phase.kind === 'over' ? out : run(out, { type: 'end-day' });

  return [
    { id: 'intro', state: dealt, focus: [] },
    { id: 'deal', state: dealt, focus: [MAFIA] },
    { id: 'night', state: night, focus: [] },
    { id: 'mafia', state: mafia, focus: [MAFIA, TARGET] },
    { id: 'doctor', state: doctor, focus: [DOCTOR, TARGET] },
    { id: 'detective', state: detective, focus: [DETECTIVE, MAFIA] },
    { id: 'morning', state: morning, focus: [] },
    { id: 'talk', state: morning, focus: [DETECTIVE, MAFIA] },
    { id: 'vote', state: out, focus: [MAFIA] },
    { id: 'end', state: over, focus: [] },
  ];
}

/** The coach's line for a step, with the sample names filled in. */
export function coachText(step: PracticeStep, locale: Locale): { title: string; coach: string } {
  const name = (id: PlayerId) => step.state.players.find((x) => x.id === id)?.name ?? '';
  const fill = (t: string) =>
    t.replaceAll('{mafia}', name(MAFIA)).replaceAll('{doctor}', name(DOCTOR)).replaceAll('{detective}', name(DETECTIVE)).replaceAll('{target}', name(TARGET));
  const lines = PRACTICE_LINES[step.id];
  return { title: fill(lines.title[locale]), coach: fill(lines.coach[locale]) };
}
