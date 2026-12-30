import type { Player, PlayerId } from '@tamasha/core';
import type { DeepPartial, MurubbiSettings, PresetId } from './settings';
import type { Play, TwistId } from './types';

/**
 * Everything that can happen. Actions with a `playerId` come from a player's
 * phone and are checked against that player. Actions without one come from
 * the host (the game master) and are always allowed.
 */
export type MurubbiAction =
  // Rounds
  | { type: 'submit'; playerId: PlayerId; plays: Play[] }
  | { type: 'swap'; playerId: PlayerId; cardIds: string[] }
  | { type: 'ghush'; playerId: PlayerId }
  | { type: 'openBlank'; playerId: PlayerId }
  | { type: 'innocentSwap'; playerId: PlayerId; plays: Play[] }
  | { type: 'revealNext'; by?: PlayerId }
  | { type: 'pick'; playerId: PlayerId; answerId: string }
  | { type: 'vote'; playerId: PlayerId; answerId: string }
  | { type: 'closeVoting' }
  | { type: 'nalish'; playerId: PlayerId; accused: PlayerId | 'aunty' }
  | { type: 'rishtaVote'; playerId: PlayerId; vote: 'up' | 'down' }
  | { type: 'nextRound'; by?: PlayerId }
  | { type: 'chooseDare'; playerId: PlayerId; dare: number }
  /** A waiting player's reaction (index into the screens' heckle list). */
  | { type: 'heckle'; playerId: PlayerId; heckle: number }
  /** Pick, change or clear (null) your avatar. Cosmetic and public. */
  | { type: 'setAvatar'; playerId: PlayerId; avatar: string | null }
  /** Time passes: closes timers and windows that have run out. Send it regularly. */
  | { type: 'tick' }
  // Players coming and going
  | { type: 'join'; player: Player }
  | { type: 'approve'; playerId: PlayerId; accept: boolean }
  | { type: 'disconnect'; playerId: PlayerId }
  | { type: 'rejoin'; playerId: PlayerId }
  | { type: 'leave'; playerId: PlayerId }
  // Game master controls
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'skipPrompt' }
  | { type: 'restartRound' }
  | { type: 'extendTimer'; ms: number }
  | { type: 'adjustScore'; playerId: PlayerId; delta: number }
  | { type: 'fireTwist'; twist: TwistId }
  | { type: 'removeCard'; cardId: string }
  | { type: 'updateSettings'; changes: DeepPartial<MurubbiSettings> }
  | { type: 'preset'; id: PresetId }
  | { type: 'endGame' };
