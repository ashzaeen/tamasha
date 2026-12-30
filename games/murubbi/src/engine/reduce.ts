import type { EngineContext } from '@tamasha/core';
import type { MurubbiAction } from './actions';
import { setAvatar } from './avatars';
import { heckle } from './heckles';
import * as host from './host';
import { callNalish, closeNalish, closeRishta, closeVoting, evaluateEnd, endConditionMet, pick, revealNext, rishtaVote, vote } from './judging';
import { approve, join, pauseGame, resumeGame, setPresence } from './membership';
import { ghush, innocentSwap, openBlank, startRound, submit, swap, tickSubmitting, upcomingMurubbi } from './round';
import type { MurubbiState } from './state';
import { clone, present, requireNotPaused, requirePhase } from './state';

/** Spec: never mutates. Works on a copy and returns it; throws on an illegal action. */
export function reduce(state: MurubbiState, action: MurubbiAction, ctx: EngineContext): MurubbiState {
  const s = clone(state);
  switch (action.type) {
    case 'submit':
      submit(s, ctx, action.playerId, action.plays);
      break;
    case 'swap':
      swap(s, ctx, action.playerId, action.cardIds);
      break;
    case 'ghush':
      ghush(s, ctx, action.playerId);
      break;
    case 'openBlank':
      openBlank(s, ctx, action.playerId);
      break;
    case 'innocentSwap':
      innocentSwap(s, ctx, action.playerId, action.plays);
      break;
    case 'revealNext':
      revealNext(s, ctx, action.by);
      break;
    case 'pick':
      pick(s, ctx, action.playerId, action.answerId);
      break;
    case 'vote':
      vote(s, ctx, action.playerId, action.answerId);
      break;
    case 'heckle':
      heckle(s, ctx, action.playerId, action.heckle);
      break;
    case 'setAvatar':
      setAvatar(s, action.playerId, action.avatar);
      break;
    case 'closeVoting':
      requireNotPaused(s);
      closeVoting(s, ctx);
      break;
    case 'nalish':
      callNalish(s, ctx, action.playerId, action.accused);
      break;
    case 'rishtaVote':
      rishtaVote(s, ctx, action.playerId, action.vote);
      break;
    case 'nextRound': {
      requireNotPaused(s);
      requirePhase(s, 'result');
      // "The next Murubbi taps to start."
      const next = upcomingMurubbi(s);
      if (action.by !== undefined) {
        if (!present(s).some((p) => p.id === action.by)) throw new Error('Only a player in the game can start the round.');
        if (s.settings.judging === 'murubbi' && s.suddenDeath === null && next !== null && action.by !== next) {
          throw new Error('The next Murubbi starts the round.');
        }
      }
      if (s.suddenDeath === null && endConditionMet(s)) evaluateEnd(s);
      else startRound(s, ctx);
      break;
    }
    case 'chooseDare':
      host.chooseDare(s, action.playerId, action.dare);
      break;
    case 'tick':
      tick(s, ctx);
      break;
    case 'join':
      join(s, ctx, action.player);
      break;
    case 'approve':
      approve(s, ctx, action.playerId, action.accept);
      break;
    case 'disconnect':
      setPresence(s, ctx, action.playerId, 'disconnected');
      break;
    case 'rejoin':
      setPresence(s, ctx, action.playerId, 'active');
      break;
    case 'leave':
      setPresence(s, ctx, action.playerId, 'left');
      break;
    case 'pause':
      pauseGame(s, ctx, 'host');
      break;
    case 'resume':
      resumeGame(s, ctx);
      break;
    case 'skipPrompt':
      host.skipPrompt(s, ctx);
      break;
    case 'restartRound':
      host.restartRound(s, ctx);
      break;
    case 'extendTimer':
      host.extendTimer(s, action.ms);
      break;
    case 'adjustScore':
      host.adjustScore(s, action.playerId, action.delta);
      break;
    case 'fireTwist':
      host.fireTwist(s, ctx, action.twist);
      break;
    case 'removeCard':
      host.removeCard(s, ctx, action.cardId);
      break;
    case 'updateSettings':
      host.updateSettings(s, action.changes);
      break;
    case 'preset':
      host.choosePreset(s, action.id);
      break;
    case 'endGame':
      host.endGame(s);
      break;
    default: {
      const never: never = action;
      throw new Error(`Unknown action ${JSON.stringify(never)}`);
    }
  }
  return s;
}

/** Close whatever timer or window has run out. */
function tick(s: MurubbiState, ctx: EngineContext): void {
  if (s.pause || !s.round) return;
  const { deadline } = s.round;
  if (deadline === null || ctx.now < deadline) return;
  switch (s.phase) {
    case 'submitting':
    case 'ashche':
      tickSubmitting(s, ctx);
      break;
    case 'nalish':
      closeNalish(s, ctx);
      break;
    case 'rishta':
      closeRishta(s, ctx);
      break;
    default:
      break;
  }
}
