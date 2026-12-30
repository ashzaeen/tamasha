import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';
import { confirmVoteOut, endDay, hostVoteOut, proxyStepIn, revealMayor, startDay, startNight, startVote, submitVotes } from './day';
import { redeal, setupGame } from './deal';
import { setWill } from './wills';
import { hostEliminate, hostRevive, remember, undo } from './host';
import { finishNight, recordMafiaKill, recordNightAction } from './night';
import type { MafiaSettings } from './settings';
import type { MafiaAction, MafiaState } from './types';
import { viewFor, type MafiaView } from './view';

/**
 * Mafia rules engine, stage 1: one phone with a human host (spec, "Build
 * order"). Pure: randomness comes from ctx.rng, nothing reads the clock.
 */
function step(state: MafiaState, action: MafiaAction, ctx: EngineContext): MafiaState {
  switch (action.type) {
    case 'redeal':
      return redeal(state, ctx);
    case 'start':
      if (state.phase.kind !== 'deal') throw new Error('The game has already started');
      return state.settings.houseRules.startsWith === 'night' ? startNight(state) : startDay(state);
    case 'night-action':
      return recordNightAction(state, action.actor, action.target, action.second, action.execute, action.mode, action.text);
    case 'mafia-kill':
      return recordMafiaKill(state, action.target);
    case 'resolve-night':
      return finishNight(state, ctx);
    case 'start-vote':
      return startVote(state);
    case 'submit-votes':
      return submitVotes(state, action.votes);
    case 'vote-out':
      return hostVoteOut(state, action.target);
    case 'proxy-step-in':
      return proxyStepIn(state, action.proxy);
    case 'confirm-vote-out':
      return confirmVoteOut(state);
    case 'reveal-mayor':
      return revealMayor(state, action.player);
    case 'end-day':
      return endDay(state);
    case 'host-eliminate':
      return hostEliminate(state, action.player);
    case 'host-revive':
      return hostRevive(state, action.player);
    case 'set-will':
      return setWill(state, action.player, action.text);
    case 'undo':
      return undo(state);
  }
}

export const mafiaEngine: GameEngine<MafiaState, MafiaAction, MafiaSettings, MafiaView> = {
  setup(settings: MafiaSettings, players: readonly Player[], ctx: EngineContext): MafiaState {
    return setupGame(settings, players, ctx);
  },
  reduce(state: MafiaState, action: MafiaAction, ctx: EngineContext): MafiaState {
    if (state.phase.kind === 'over' && action.type !== 'undo') throw new Error('The game is over');
    const next = step(state, action, ctx);
    return action.type === 'undo' ? next : remember(state, next);
  },
  view(state: MafiaState, viewer: Viewer): MafiaView {
    return viewFor(state, viewer);
  },
  isOver(state: MafiaState): boolean {
    return state.phase.kind === 'over';
  },
};

export { checkWin } from './win';
export { chooseKiller, detectiveReading, mafiaMayKill, nightScript, resolveNight, type NightResolution, type ScriptStep } from './night';
export { proxyCanStepIn, votingAllowedToday } from './day';
export { tallyVotes, shownWeight, voteWeight, votesThatCanBeCast, type Revealed, type Tally } from './voting';
export { dealRoles, initialPlayer, newGame, resolveDeck } from './deal';
export { UNDO_LIMIT } from './host';
export * from './roles';
export * from './settings';
export * from './setups';
export * from './types';
export * from './view';
