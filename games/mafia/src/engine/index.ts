import type { EngineContext, GameEngine, Player, Viewer } from '@tamasha/core';
import { confirmVoteOut, endDay, hostVoteOut, proxyStepIn, revealMayor, startDay, startNight, startVote, submitVotes } from './day';
import { phoneReady, redeal, setupGame } from './deal';
import { setWill } from './wills';
import { readyToVote, setDayTimer } from './earlyVote';
import { lateJoin } from './lateJoin';
import { triggerBlackout, triggerSilentDay } from './events';
import { sendChat } from './chats';
import { ghostBet, ghostChat, ghostReact } from './lounge';
import { castVote, closeVote } from './phoneVotes';
import { forcedMafiaKill, phoneMafiaGuess, phoneMafiaPick, phoneNightAction, phonePeek, pendingActors } from './phones';
import { hostEliminate, hostRevive, remember, undo } from './host';
import { finishNight, recordMafiaKill, recordNightAction, ruleFreeText } from './night';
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
    case 'phone-ready':
      return phoneReady(state, action.from);
    case 'ready-to-vote':
      return readyToVote(state, action.from);
    case 'set-day-timer':
      return setDayTimer(state, action.endsAt);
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
    case 'phone-night-action':
      return phoneNightAction(state, action.from, action);
    case 'phone-mafia-pick':
      return phoneMafiaPick(state, action.from, action.target);
    case 'phone-peek':
      return phonePeek(state, action.from, action.seconds, ctx, action.holding ?? true);
    case 'phone-mafia-guess':
      return phoneMafiaGuess(state, action.from, action.guess);
    case 'force-end-night': {
      const missing = pendingActors(state);
      const night = state.nightCount;
      const resolved = finishNight(forcedMafiaKill(state, ctx), ctx);
      return { ...resolved, events: [...resolved.events, { kind: 'night-forced', visibility: 'host', night, missing }] };
    }
    case 'chat':
      return sendChat(state, action.from, action.channel, action.text, action.preset, ctx.now);
    case 'ghost-chat':
      return ghostChat(state, action.from, action.text, ctx.now);
    case 'ghost-react':
      return ghostReact(state, action.from, action.reaction, ctx.now);
    case 'ghost-bet':
      return ghostBet(state, action.from, action.suspects);
    case 'cast-vote':
      return castVote(state, action.from, action.choice);
    case 'close-vote':
      return closeVote(state);
    case 'trigger-blackout':
      return triggerBlackout(state, action.random ?? false, ctx);
    case 'trigger-silent-day':
      return triggerSilentDay(state);
    case 'rule-free-text':
      return ruleFreeText(state, action.player, action.ruling);
    case 'set-will':
      return setWill(state, action.player, action.text);
    case 'undo':
      return undo(state);
  }
}

export const mafiaEngine: GameEngine<MafiaState, MafiaAction, MafiaSettings, MafiaView> = {
  setup(settings: MafiaSettings, players: readonly Player[], ctx: EngineContext): MafiaState {
    // A human host on everyone's phones sits in the room but is not dealt in (spec "Modes": the host does not play).
    return setupGame(settings, settings.hostId === undefined ? players : players.filter((p) => p.id !== settings.hostId), ctx);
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
  join: lateJoin,
};

export { lateJoin } from './lateJoin';
export { dayEndsAt, voteReadyToday } from './earlyVote';
export { checkWin } from './win';
export { chooseKiller, detectiveReading, freeTextTasks, mafiaMayKill, nightScript, resolveNight, type NightResolution, type ScriptStep } from './night';
export * from './phones';
export { CHAT_MAX, CHAT_PRESETS, channelMembers, chatsFor, type ChatView } from './chats';
export * from './lounge';
export * from './replay';
export * from './balance';
export { BLACKOUT_CHANCE } from './events';
export { barredVoters, liveVoteView, type LiveVoteView } from './phoneVotes';
export * from './wills';
export { proxyCanStepIn, votingAllowedToday } from './day';
export { tallyVotes, shownWeight, voteWeight, votesThatCanBeCast, type Revealed, type Tally } from './voting';
export { dealCards, dealRoles, type DealtCard, initialPlayer, newGame, resolveDeck } from './deal';
export { UNDO_LIMIT } from './host';
export * from './roles';
export * from './cards';
export * from './settings';
export * from './setups';
export * from './types';
export * from './view';
