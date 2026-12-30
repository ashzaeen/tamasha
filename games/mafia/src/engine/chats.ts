import type { LocalizedText, PlayerId } from '@tamasha/core';
import { countsAsMafia, findPlayer, living } from './helpers';
import { ROLES } from './roles';
import type { ChatLog, ChatMessage, MafiaState } from './types';

/** Spec, "Player screens": one-tap preset lines, in both languages. */
export const CHAT_PRESETS: Readonly<Record<string, LocalizedText>> = {
  'trust-me': { bn: 'আমাকে বিশ্বাস করো', en: 'Trust me' },
  suspicious: { bn: 'আমার সন্দেহ হচ্ছে', en: 'I am suspicious' },
  'vote-them': { bn: 'ওকে ভোট দাও', en: 'Vote them out' },
  agree: { bn: 'আমি একমত', en: 'I agree' },
  disagree: { bn: 'আমি একমত নই', en: 'I disagree' },
  'be-careful': { bn: 'সাবধান', en: 'Be careful' },
  'wait-and-see': { bn: 'দেখি কী হয়', en: 'Wait and see' },
};

export const CHAT_MAX = 200;

const JAIL = 'jail:';
const MEDIUM = 'medium:';

/**
 * Who may talk in each open channel tonight (spec, "Player screens": Chat).
 * - jail:<jailor>: the Jailor and their prisoner, once the Jailor has picked.
 * - medium:<medium>: a living Medium and the dead Town players.
 * - mason: the Masons, only if the host turns it on.
 * - mafia: the Mafia, only if the host turns on full chat.
 * Chats are open at night only and close when it ends.
 */
export function channelMembers(state: MafiaState): Record<string, PlayerId[]> {
  const out: Record<string, PlayerId[]> = {};
  if (state.phase.kind !== 'night') return out;
  for (const j of living(state.players).filter((p) => p.role === 'jailor')) {
    const t = state.choices.byActor[j.id];
    if (t) out[JAIL + j.id] = [j.id, t];
  }
  const dead = state.players.filter((p) => !p.alive && ROLES[p.role].team === 'town');
  for (const m of living(state.players).filter((p) => p.role === 'medium')) {
    out[MEDIUM + m.id] = [m.id, ...dead.map((d) => d.id)];
  }
  if (state.settings.houseRules.masonChat) {
    const masons = living(state.players).filter((p) => p.role === 'mason');
    if (masons.length > 1) out.mason = masons.map((p) => p.id);
  }
  if (state.settings.houseRules.mafiaFullChat) {
    const mafia = living(state.players).filter(countsAsMafia);
    if (mafia.length > 1) out.mafia = mafia.map((p) => p.id);
  }
  return out;
}

/**
 * A phone sends by the chat's kind ('jail', 'medium', 'mason', 'mafia'), as its view shows it: the
 * prisoner never learns the Jailor's channel key, which would name the Jailor. The engine finds the
 * sender's own channel of that kind. A full channel key still works.
 */
function resolveChannel(state: MafiaState, from: PlayerId, channel: string): string {
  if (channel !== 'jail' && channel !== 'medium') return channel;
  const prefix = channel === 'jail' ? JAIL : MEDIUM;
  const mine = Object.entries(channelMembers(state)).find(([key, who]) => key.startsWith(prefix) && who.includes(from));
  return mine ? mine[0] : channel;
}

export function sendChat(state: MafiaState, from: PlayerId, channel: string, text: string | undefined, preset: string | undefined, now: number): MafiaState {
  findPlayer(state, from);
  if (state.phase.kind !== 'night') throw new Error('Chats are closed');
  channel = resolveChannel(state, from, channel);
  const members = channelMembers(state)[channel];
  if (!members || !members.includes(from)) throw new Error('You are not in that chat');
  if ((text === undefined) === (preset === undefined)) throw new Error('Send either text or one preset line');
  if (preset !== undefined && !(preset in CHAT_PRESETS)) throw new Error('Unknown preset line');
  const body = text?.trim();
  if (text !== undefined && (!body || body.length > CHAT_MAX)) throw new Error(`A message is 1 to ${CHAT_MAX} characters`);
  const message: ChatMessage = { from, text: body ?? null, preset: preset ?? null, at: now };
  return { ...state, chats: { ...(state.chats ?? {}), [channel]: [...(state.chats?.[channel] ?? []), message] } };
}

export interface ChatView {
  readonly channel: 'jail' | 'medium' | 'mason' | 'mafia';
  readonly messages: readonly { readonly from: PlayerId | null; readonly mine: boolean; readonly text: string | null; readonly preset: string | null }[];
}

/**
 * The chats one player may read. The Jailor and the Medium speak without a
 * name; Mafia names show only if the Mafia know each other.
 */
export function chatsFor(state: MafiaState, viewer: PlayerId): ChatView[] {
  const members = channelMembers(state);
  const out: ChatView[] = [];
  for (const [channel, who] of Object.entries(members)) {
    if (!who.includes(viewer)) continue;
    const kind = channel.startsWith(JAIL) ? 'jail' : channel.startsWith(MEDIUM) ? 'medium' : (channel as 'mason' | 'mafia');
    const anonymous = (id: PlayerId) =>
      (kind === 'jail' && channel === JAIL + id) ||
      (kind === 'medium' && channel === MEDIUM + id) ||
      (kind === 'mafia' && !state.settings.houseRules.mafiaKnowTeammates);
    out.push({
      channel: kind,
      messages: (state.chats?.[channel] ?? []).map((m) => ({
        from: m.from === viewer || !anonymous(m.from) ? m.from : null,
        mine: m.from === viewer,
        text: m.text,
        preset: m.preset,
      })),
    });
  }
  return out;
}

/** What happened in the night's chats, for the story replay. */
export function chatLog(state: MafiaState): ChatLog[] {
  return Object.entries(state.chats ?? {}).map(([channel, messages]) => ({ channel, messages }));
}
