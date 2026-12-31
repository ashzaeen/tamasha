import type { EngineContext, Player } from '@tamasha/core';
import { hasUniqueNames } from '@tamasha/core';
import { allowedCards, cardPoolErrors, newPile } from './deck';
import type { MurubbiSettings } from './settings';
import { validateSettings } from './settings';
import { startRound } from './round';
import type { MurubbiState } from './state';
import { MAX_PLAYERS, MIN_PLAYERS } from './state';
import { newPlayerState } from './membership';
import { nextTwistGap } from './twists';

/** Start a game: validate, deal and open round 1. The game master has already chosen a deck language. */
export function setup(settings: MurubbiSettings, players: readonly Player[], ctx: EngineContext): MurubbiState {
  const errors = validateSettings(settings);
  if (errors.length > 0) throw new Error(errors[0]);
  // A host-only game master has no hand, no score and never takes a turn.
  const playing = players.filter((p) => !(settings.hostRole === 'host-only' && p.id === settings.hostId));
  if (playing.length < MIN_PLAYERS || playing.length > MAX_PLAYERS) {
    throw new Error(`Murubbi Shune Felbe needs ${MIN_PLAYERS}-${MAX_PLAYERS} players.`);
  }
  if (!hasUniqueNames(playing)) throw new Error('Names must be different.');
  if (new Set(playing.map((p) => p.id)).size !== playing.length) throw new Error('Player ids must be different.');

  const poolErrors = cardPoolErrors(settings, playing.length);
  if (poolErrors.length > 0) throw new Error(poolErrors[0]);
  const cards = allowedCards(settings);

  const state: MurubbiState = {
    settings: JSON.parse(JSON.stringify(settings)) as MurubbiSettings,
    pendingSettings: null,
    players: [],
    pendingJoins: [],
    phase: 'submitting',
    roundNumber: 0,
    round: null,
    prompts: newPile(cards.prompts, ctx.rng),
    answers: newPile(cards.answers, ctx.rng),
    lastMurubbiId: null,
    history: [],
    twistsIn: nextTwistGap(settings.twists.frequency, ctx.rng),
    lastTwist: null,
    pause: null,
    suddenDeath: null,
    result: null,
  };
  // One at a time, so a second player wearing the same join avatar comes in without it (DECISIONS #38).
  for (const p of playing) state.players.push(newPlayerState(state, p, 0));
  startRound(state, ctx);
  return state;
}
