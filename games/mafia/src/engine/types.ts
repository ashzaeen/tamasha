import type { PlayerId } from '@tamasha/core';
import type { CustomSeat } from './cards';
import type { BuiltRoleId, PowerMode, Reading, RoleId } from './roles';
import type { MafiaSettings } from './settings';
import type { RoleCounts } from './setups';

/** One seat at the table. Only the host phone ever holds this. */
export interface PlayerState {
  readonly id: PlayerId;
  readonly name: string;
  /** Avatar id picked on the join page (DECISIONS #38). Public: everyone saw it in the lobby. */
  readonly avatar?: string;
  readonly role: BuiltRoleId;
  readonly alive: boolean;
  /** Lives that absorb a night attack (Bulletproof, Godfather with 10+ players). */
  readonly extraLives: number;
  /** Limited uses left: Doctor self-saves, Vigilante shots, Proxy uses. 0 for other roles. */
  readonly charges: number;
  /** The Doctor's protected player last night, for "not the same player twice in a row". */
  readonly lastTarget: PlayerId | null;
  /** The assigned player for a Guardian Angel (keep alive) or Executioner (get voted out). */
  readonly assigned?: PlayerId;
  /** Single-use powers already spent (Jack of All Trades, Jack of All Scums, Witch potions). */
  readonly used?: readonly PowerMode[];
  /** Set when the seat holds a custom card (spec, "Custom cards"); the built-in `role` is the power it plays as. */
  readonly custom?: CustomSeat;
}

export type DayStep =
  | { readonly kind: 'discussion' }
  /** Hands are counted. `candidates` is null for an open vote, or the tied players on a revote. */
  | { readonly kind: 'voting'; readonly round: 1 | 2; readonly candidates: readonly PlayerId[] | null }
  /** A player was voted out; a living Proxy may step in before the card is shown. */
  | { readonly kind: 'verdict'; readonly accused: PlayerId }
  /** The vote is settled. `lastWords` is who gets the last-words timer, if anyone. */
  | { readonly kind: 'after-vote'; readonly eliminated: PlayerId | null; readonly lastWords: PlayerId | null };

export type Phase =
  | { readonly kind: 'deal' }
  | { readonly kind: 'night'; readonly night: number }
  | { readonly kind: 'day'; readonly day: number; readonly step: DayStep }
  | { readonly kind: 'over' };

/** One typed or one-tap message in a chat (spec, "Player screens": Chat). */
export interface ChatMessage {
  readonly from: PlayerId;
  /** Typed text, or null when a preset line was tapped. */
  readonly text: string | null;
  /** The one-tap preset line, or null for typed text. */
  readonly preset: string | null;
  readonly at: number;
}

export interface ChatLog {
  readonly channel: string;
  readonly messages: readonly ChatMessage[];
}

/** A message in the Ghost Lounge: chat or a harmless reaction (spec, "Ghost Lounge"). */
export interface LoungeMessage {
  readonly from: PlayerId;
  readonly kind: 'chat' | 'reaction';
  /** Chat text, or the reaction id. */
  readonly text: string;
  readonly at: number;
}

export interface Lounge {
  readonly messages: readonly LoungeMessage[];
  /** Each ghost's guesses at who the Mafia are: bragging rights only, no score. */
  readonly bets: Readonly<Record<string, readonly PlayerId[]>>;
  /** When each ghost last reacted, for the cooldown. */
  readonly lastReaction: Readonly<Record<string, number>>;
}

/** The host's recorded choices for the current night (spec, "Night", one phone with a host). */
export interface NightChoices {
  /** Each acting player's target, or null for "no action". */
  readonly byActor: Readonly<Record<string, PlayerId | null>>;
  /**
   * The second player for two-target roles (Transporter, Mafia Driver, Witch).
   * Absent for everyone else.
   */
  /** Jailors who chose to execute their prisoner tonight (spec, Town table, Jailor). */
  /** Which single-use power a Jack or potion-maker picked tonight. */
  readonly modeByActor?: Readonly<Record<string, PowerMode>>;
  /** Each living Mafia member's own pick on their phone, in the order they were made (spec, "Everyone's phones"). */
  readonly mafiaPicks?: Readonly<Record<string, PlayerId | null>>;
  /** The Little Girl's peek tonight (spec, "Little Girl on phones"). */
  readonly peek?: {
    readonly girl: PlayerId;
    readonly seconds: number;
    /** She is holding the peek button right now; only then does her view carry the live picks. Missing means holding (older saves). */
    readonly holding?: boolean;
    /** The Mafia were warned that someone peeks. */
    readonly warned: boolean;
    /** The Mafia's one guess at who peeked, once warned. */
    readonly guess?: PlayerId;
  };
  /** Free text: a Forger's new will, an Announcer's note. */
  readonly textByActor?: Readonly<Record<string, string>>;
  /** The one power that failed in tonight's load-shedding blackout (spec, "Drama"). */
  readonly blackout?: BuiltRoleId | 'mafia';
  /** The host's rulings on free-text powers, by player, before the morning bulletin (spec, "Host screens"). */
  readonly rulings?: Readonly<Record<string, string>>;
  readonly executeByActor?: Readonly<Record<string, true>>;
  readonly secondByActor?: Readonly<Record<string, PlayerId>>;
  /** The Mafia's agreed target, or null for no kill. Undefined until recorded. */
  readonly mafiaKill?: PlayerId | null;
}

export type DeathCause = 'mafia' | 'vigilante' | 'vote' | 'proxy' | 'host' | 'veteran' | 'serial-killer' | 'strongman' | 'bodyguard' | 'jailor' | 'arsonist' | 'jack' | 'poison' | 'lover' | 'tough-guy';

export type NightResult =
  | { readonly kind: 'detective'; readonly player: PlayerId; readonly target: PlayerId; readonly reads: Reading }
  | { readonly kind: 'lookout'; readonly player: PlayerId; readonly target: PlayerId; readonly visitors: readonly PlayerId[] }
  /** Spec, Town table, Tracker: whom the target visited. */
  | { readonly kind: 'tracker'; readonly player: PlayerId; readonly target: PlayerId; readonly visited: readonly PlayerId[] }
  /** Spec, Mafia table, Consigliere: the target's exact role. */
  /** Spec, Town table, Jailor: the prisoner is told. Sent only to the prisoner. */
  | { readonly kind: 'jailed'; readonly player: PlayerId }
  /** Spec, Cult Leader: a recruit is told. Sent only to the recruit. */
  | { readonly kind: 'recruited'; readonly player: PlayerId }
  | { readonly kind: 'consigliere'; readonly player: PlayerId; readonly target: PlayerId; readonly role: RoleId };

export interface Attack {
  readonly target: PlayerId;
  readonly attackers: readonly PlayerId[];
  readonly causes: readonly DeathCause[];
  readonly outcome: 'died' | 'protected' | 'life-lost' | 'wounded';
}

/**
 * What a player may not do today (spec, "Day" step 2: silenced or sent-away
 * players are marked). Everyone marked is out of the vote.
 * - silenced: cannot speak or vote (Silencers).
 * - vote-banned: can speak, cannot vote (Silencers' "can speak but not vote" house rule).
 * - sent-away: out of the talk and the vote (Old Hag).
 */
export type DayMark = 'silenced' | 'vote-banned' | 'sent-away';

export interface MarkEntry {
  readonly player: PlayerId;
  readonly mark: DayMark;
}

/** A redirect that landed (spec, "Night resolution order", step 1). Host and replay only. */
export interface Redirect {
  readonly by: PlayerId;
  readonly kind: 'swap' | 'control';
  readonly a: PlayerId;
  readonly b: PlayerId;
}

/** Everything that happened in one night, for the host log and story replay. */
export interface NightRecord {
  readonly night: number;
  readonly choices: NightChoices;
  /** Who carried out the Mafia kill (Godfather, else a random Mafia member). */
  readonly killer: PlayerId | null;
  /** Redirects that landed, in resolution order. */
  readonly redirects: readonly Redirect[];
  /** Prisoners the Jailor locked up tonight. */
  readonly jailed: readonly PlayerId[];
  /** Newly doused tonight, and who burned. */
  readonly doused: readonly PlayerId[];
  readonly ignited: readonly PlayerId[];
  /** The Little Girl who was caught by a right guess and died with the Mafia's target. */
  readonly caught: PlayerId | null;
  /** The power the blackout cut tonight, if any. */
  readonly blackout: BuiltRoleId | 'mafia' | null;
  /** Tough Guys wounded tonight; they die when the day ends. */
  readonly wounded: readonly PlayerId[];
  /** The night's chats, kept for the story replay. */
  readonly chats: readonly ChatLog[];
  readonly recruited: readonly PlayerId[];
  readonly cleaned: readonly PlayerId[];
  readonly forged: readonly PlayerId[];
  readonly revived: readonly PlayerId[];
  readonly announced: readonly string[];
  /** Amnesiacs who took a dead player's role tonight. */
  readonly remembered: readonly { readonly player: PlayerId; readonly from: PlayerId; readonly as: BuiltRoleId }[];
  /** Marks for the coming day. */
  readonly marks: readonly MarkEntry[];
  readonly blocked: readonly PlayerId[];
  readonly framed: readonly PlayerId[];
  readonly protected: readonly PlayerId[];
  readonly attacks: readonly Attack[];
  readonly deaths: readonly PlayerId[];
  /** Vigilantes who lost their remaining shots this night. */
  readonly vigilantesDisarmed: readonly PlayerId[];
  readonly results: readonly NightResult[];
}

export interface Vote {
  readonly voter: PlayerId;
  /** null votes for nobody. */
  readonly choice: PlayerId | null;
}

export type VoteOutcome =
  | { readonly kind: 'out'; readonly target: PlayerId }
  | { readonly kind: 'nobody' }
  | { readonly kind: 'revote'; readonly candidates: readonly PlayerId[] };

export interface VoteRound {
  readonly round: 1 | 2;
  readonly votes: readonly Vote[] | null;
  readonly tally: Readonly<Record<string, number>>;
  /** The counts everyone sees: a Hammerer's vote shows as one (spec, Mafia table, Hammerer: secret). */
  readonly shown?: Readonly<Record<string, number>>;
  readonly outcome: VoteOutcome;
}

export interface DayRecord {
  readonly day: number;
  readonly rounds: readonly VoteRound[];
  readonly votedOut: PlayerId | null;
  readonly proxy: PlayerId | null;
  readonly eliminated: PlayerId | null;
}

/**
 * Chronological game log. Public events carry nothing secret; host events
 * are seen only on the host phone (spec, "Host screens": Notes).
 */
export type GameEvent =
  | { readonly kind: 'phase'; readonly visibility: 'public'; readonly phase: 'night' | 'day'; readonly number: number }
  | { readonly kind: 'death'; readonly visibility: 'public'; readonly player: PlayerId; readonly when: 'night' | 'day'; readonly revealedRole: RoleId | null; readonly will?: string | null; readonly revealedCustom?: CustomSeat | null }
  /** Spec, Announcer: a note read out, with no name on it. */
  | { readonly kind: 'announcement'; readonly visibility: 'public'; readonly night: number; readonly text: string }
  | { readonly kind: 'nobody-died'; readonly visibility: 'public'; readonly night: number }
  | { readonly kind: 'voted-out'; readonly visibility: 'public'; readonly player: PlayerId | null; readonly day: number }
  | { readonly kind: 'proxy-stepped-in'; readonly visibility: 'public'; readonly proxy: PlayerId; readonly accused: PlayerId }
  | { readonly kind: 'mayor-revealed'; readonly visibility: 'public'; readonly player: PlayerId }
  | { readonly kind: 'revived'; readonly visibility: 'public'; readonly player: PlayerId }
  | { readonly kind: 'host-eliminated'; readonly visibility: 'host'; readonly player: PlayerId }
  | { readonly kind: 'cause-of-death'; readonly visibility: 'host'; readonly player: PlayerId; readonly causes: readonly DeathCause[] }
  | { readonly kind: 'executioner-win'; readonly visibility: 'host'; readonly player: PlayerId }
  | { readonly kind: 'executioner-became-jester'; readonly visibility: 'host'; readonly player: PlayerId }
  /** Spec, Third Party table, Amnesiac: announced to all. */
  | { readonly kind: 'amnesiac-remembered'; readonly visibility: 'public'; readonly player: PlayerId; readonly as: BuiltRoleId; readonly from: PlayerId }
  | { readonly kind: 'night-forced'; readonly visibility: 'host'; readonly night: number; readonly missing: readonly PlayerId[] }
  | { readonly kind: 'little-girl-caught'; readonly visibility: 'host'; readonly player: PlayerId }
  | { readonly kind: 'prince-survived'; readonly visibility: 'public'; readonly player: PlayerId }
  | { readonly kind: 'blackout'; readonly visibility: 'public'; readonly night: number }
  | { readonly kind: 'silent-day'; readonly visibility: 'public'; readonly day: number }
  | { readonly kind: 'free-text-ruling'; readonly visibility: 'host'; readonly night: number; readonly player: PlayerId; readonly target: PlayerId | null; readonly ruling: string }
  | { readonly kind: 'jester-win'; readonly visibility: 'host'; readonly player: PlayerId }
  | { readonly kind: 'game-over'; readonly visibility: 'public'; readonly outcome: Outcome };

export interface Outcome {
  readonly result: 'town' | 'mafia' | 'third-party' | 'draw';
  /** Everyone who scores (spec, "Night scoreboard": dead or alive), including Jesters who won earlier. */
  readonly winners: readonly PlayerId[];
}

/** The full game, held only on the host phone. */
export interface MafiaState {
  readonly settings: MafiaSettings;
  readonly deck: RoleCounts;
  /** Player count when dealt; the Godfather's extra life depends on it. */
  readonly startingPlayers: number;
  readonly players: readonly PlayerState[];
  readonly phase: Phase;
  readonly nightCount: number;
  readonly dayCount: number;
  readonly choices: NightChoices;
  readonly nights: readonly NightRecord[];
  readonly days: readonly DayRecord[];
  /** Cards shown to everyone: dead cards (if the house rule allows) and a revealed Mayor. */
  readonly revealed: Readonly<Record<string, RoleId>>;
  readonly jesterWins: readonly PlayerId[];
  /** Today's silenced and sent-away players; cleared when night falls. */
  /** Tough Guys who were attacked and die when the next day ends (spec, "Table rulings": Add later). */
  readonly doomed?: readonly PlayerId[];
  /** A Silent Day is on: gestures only until the day ends (spec, "Drama"). */
  readonly silentDay?: boolean;
  /** Players an Arsonist has doused, still alive. */
  readonly doused?: readonly PlayerId[];
  /** Written wills, up to 280 characters each; editable while alive (spec, "Wills"). */
  readonly wills?: Readonly<Record<string, string>>;
  /** Wills the Forger rewrote; they win over what the player writes later (spec, Mafia table, Forger). */
  readonly forgedWills?: Readonly<Record<string, string>>;
  /** Cupid's two lovers: if one dies, both die (spec, Town table, Cupid). */
  readonly lovers?: readonly [PlayerId, PlayerId];
  /** The Cult Leaders and their recruits (spec, Third Party table, Cult Leader). */
  readonly cult?: readonly PlayerId[];
  /** Dead players whose card and will the Janitor hid until the recap. */
  readonly cleaned?: readonly PlayerId[];
  /** Night chats, by channel; they close and move into the night record when night ends. */
  readonly chats?: Readonly<Record<string, readonly ChatMessage[]>>;
  /** Where the dead chat and bet (spec, "Ghost Lounge"). */
  readonly lounge?: Lounge;
  /** Live votes on everyone's phones while a vote is open: voter to choice. */
  readonly liveVotes?: Readonly<Record<string, PlayerId | null>>;
  /** Everyone's phones: who has seen their card and tapped Ready while dealing (spec, "Dealing on everyone's phones" 4). */
  readonly ready?: readonly PlayerId[];
  /** Everyone's phones, "Early vote": living players who tapped Ready to vote, for one day. */
  readonly voteReady?: { readonly day: number; readonly players: readonly PlayerId[] };
  /** Everyone's phones: when today's discussion ends, set by the host phone so every phone shows the same clock. */
  readonly dayTimer?: { readonly day: number; readonly endsAt: number };
  readonly dayMarks?: Readonly<Record<string, DayMark>>;
  readonly outcome: Outcome | null;
  readonly events: readonly GameEvent[];
  /** Earlier states for the host's undo, newest last. */
  readonly history: readonly MafiaSnapshot[];
}

export type MafiaSnapshot = Omit<MafiaState, 'history'>;

export type MafiaAction =
  /** Reshuffle everything if someone saw a wrong card (spec, "Dealing on one phone" step 4). */
  | { readonly type: 'redeal' }
  /** Dealing done: begin with night or day per the house rules. */
  | { readonly type: 'start' }
  /** Host records one role's night choice. */
  | { readonly type: 'night-action'; readonly actor: PlayerId; readonly target: PlayerId | null; readonly second?: PlayerId; readonly execute?: boolean; readonly mode?: PowerMode; readonly text?: string }
  /** A living player writes or edits their will (spec, "Wills"). */
  /**
   * From a player's own phone: the sender is `from`, so nobody can act for someone else. A role with no
   * night power may still send one; it is ignored, so tapping reveals nothing (spec, "Player screens": Night).
   */
  | {
      readonly type: 'phone-night-action';
      readonly from: PlayerId;
      readonly target: PlayerId | null;
      readonly second?: PlayerId;
      readonly execute?: boolean;
      readonly mode?: PowerMode;
      readonly text?: string;
    }
  /** A living Mafia member's own pick for the team kill. The team's target follows the picks. */
  | { readonly type: 'phone-mafia-pick'; readonly from: PlayerId; readonly target: PlayerId | null }
  /** The Little Girl holds the peek button for this many seconds (spec, "Little Girl on phones"). */
  | {
      readonly type: 'phone-peek';
      readonly from: PlayerId;
      readonly seconds: number;
      /** true on press, false on release: she sees the picks only while she holds. Omitted means still holding. */
      readonly holding?: boolean;
    }
  /** A warned Mafia member's one guess at who peeked. */
  | { readonly type: 'phone-mafia-guess'; readonly from: PlayerId; readonly guess: PlayerId }
  /** A phone saw its card and is ready for the first phase (spec, "Dealing on everyone's phones" 4). */
  | { readonly type: 'phone-ready'; readonly from: PlayerId }
  /** Everyone's phones, "Early vote": a living player is ready to vote; most living ready opens the vote. */
  | { readonly type: 'ready-to-vote'; readonly from: PlayerId }
  /** Everyone's phones: the host phone sets (or moves) when today's discussion ends, as a clock time in ms. */
  | { readonly type: 'set-day-timer'; readonly endsAt: number }
  /** The night timer ran out: resolve with whatever was sent (spec, "Everyone's phones": forced end of night). */
  | { readonly type: 'force-end-night' }
  /** A chat message from a phone. Exactly one of `text` or `preset`. Chats close when night ends. */
  | { readonly type: 'chat'; readonly from: PlayerId; readonly channel: string; readonly text?: string; readonly preset?: string }
  /** A dead player talks in the Ghost Lounge. */
  | { readonly type: 'ghost-chat'; readonly from: PlayerId; readonly text: string }
  /** A harmless reaction from a dead player (spec, "Out of the game"). */
  | { readonly type: 'ghost-react'; readonly from: PlayerId; readonly reaction: string }
  /** A ghost bets that these players are the Mafia. Replaces their earlier bet. */
  | { readonly type: 'ghost-bet'; readonly from: PlayerId; readonly suspects: readonly PlayerId[] }
  /** A living player's live vote on their own phone (spec, "Voting": public and live). */
  | { readonly type: 'cast-vote'; readonly from: PlayerId; readonly choice: PlayerId | null }
  /** The timer ended or the host closed the vote: count the live votes. */
  | { readonly type: 'close-vote' }
  /** Load-shedding (house rule): on a blackout night one random power fails. `random` rolls a 1 in 4 chance; otherwise the host forces it. */
  | { readonly type: 'trigger-blackout'; readonly random?: boolean }
  /** Load-shedding (house rule): a Silent Day, gestures only for one round. */
  | { readonly type: 'trigger-silent-day' }
  /** The host rules on a free-text power before the morning bulletin. */
  | { readonly type: 'rule-free-text'; readonly player: PlayerId; readonly ruling: string }
  | { readonly type: 'set-will'; readonly player: PlayerId; readonly text: string }
  /** Host records the Mafia's agreed kill. */
  | { readonly type: 'mafia-kill'; readonly target: PlayerId | null }
  /** Resolve the night in spec order and move to the morning. */
  | { readonly type: 'resolve-night' }
  | { readonly type: 'start-vote' }
  /** The counted hands. Players missing from the list did not vote. */
  | { readonly type: 'submit-votes'; readonly votes: readonly Vote[] }
  /** The host taps who is out, or nobody, without entering each vote. */
  | { readonly type: 'vote-out'; readonly target: PlayerId | null }
  | { readonly type: 'proxy-step-in'; readonly proxy: PlayerId }
  | { readonly type: 'confirm-vote-out' }
  | { readonly type: 'reveal-mayor'; readonly player: PlayerId }
  | { readonly type: 'end-day' }
  | { readonly type: 'host-eliminate'; readonly player: PlayerId }
  | { readonly type: 'host-revive'; readonly player: PlayerId }
  | { readonly type: 'undo' };
