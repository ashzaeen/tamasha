import { describe, expect, it } from 'vitest';
import { apply, newGame, playerView, replay, viewFor, type HostGame } from './game';
import { draftPlayers, draftSettings, EMPTY_DRAFT, setupProblems, type SetupDraft } from './setup';

const draft = (patch: Partial<SetupDraft> = {}): SetupDraft => ({
  ...EMPTY_DRAFT,
  deckLanguage: 'en',
  names: ['Anika', 'Bashir', 'Chitra'],
  ...patch,
});

function start(patch: Partial<SetupDraft> = {}): HostGame {
  const d = draft(patch);
  return newGame(draftSettings(d), draftPlayers(d), 42, 1_000);
}

describe('setup draft (spec, "Settings and defaults" and "Screen flow (one phone)" step 1)', () => {
  it('needs a deck language before every game', () => {
    expect(setupProblems(draft({ deckLanguage: null }))).toContain('language');
  });

  it('needs 3-10 named players on one phone, ignoring blank rows', () => {
    expect(setupProblems(draft({ names: ['A', 'B', '  '] }))).toContain('few');
    expect(setupProblems(draft({ names: Array.from({ length: 11 }, (_, i) => `P${i}`) }))).toContain('many');
    expect(setupProblems(draft())).toEqual([]);
  });

  it('refuses two players with the same name, ignoring case and spaces', () => {
    expect(setupProblems(draft({ names: ['Anika', ' anika ', 'Bashir'] }))).toContain('duplicate');
  });

  it('keeps the typed order as the join order', () => {
    expect(draftPlayers(draft()).map((p) => p.name)).toEqual(['Anika', 'Bashir', 'Chitra']);
  });

  it('applies a preset on top of the defaults and keeps the room (spec, "Settings screen")', () => {
    const s = draftSettings(draft({ preset: 'quick-adda' }));
    expect(s.gameEnd).toEqual({ kind: 'points', target: 3 });
    expect(s.answerTimer).toBe(30);
    expect(s.mode).toBe('one-phone');
    expect(s.deckLanguage).toBe('en');
  });

  it('follows the Family friendly switch, but Dawat Safe always turns it on', () => {
    expect(draftSettings(draft({ familyFriendly: false })).familyFriendly).toBe(false);
    expect(draftSettings(draft({ familyFriendly: false, preset: 'dawat-safe' })).familyFriendly).toBe(true);
  });

  it('one phone deals 4 cards a hand by default', () => {
    const g = start();
    expect(g.state.players.every((p) => p.hand.length === 4)).toBe(true);
  });
});

describe('host game wrapper', () => {
  it('returns the engine reason for an illegal action and keeps the game unchanged', () => {
    const g = start();
    const r = apply(g, { type: 'pick', playerId: g.state.players[0]!.id, answerId: 'a1' }, 2_000);
    expect(r.ok).toBe(false);
    expect(r.game).toBe(g);
  });

  it('keeps the same object for a tick that changes nothing', () => {
    const g = start();
    const r = apply(g, { type: 'tick' }, 2_000);
    expect(r.game).toBe(g);
  });

  it('replays a game exactly from its seed and log', () => {
    let g = start();
    const round = g.state.round!;
    let now = 2_000;
    for (const id of round.turnOrder) {
      const hand = g.state.players.find((p) => p.id === id)!.hand;
      const plays = hand.slice(0, round.prompt.blanks).map((c) => ({ card: c.id }));
      const r = apply(g, { type: 'submit', playerId: id, plays }, (now += 1_000));
      expect(r.ok).toBe(true);
      g = r.game;
    }
    const d = draft();
    const again = replay(draftSettings(d), draftPlayers(d), 42, 1_000, g.log);
    expect(again.state).toEqual(g.state);
  });

  it('one phone: the turn player sees only their own hand (hidden information)', () => {
    const g = start();
    const turn = viewFor(g, { kind: 'host' }).turn!;
    const mine = playerView(g, turn);
    const other = g.state.players.find((p) => p.id !== turn)!;
    const theirs = new Set(other.hand.map((c) => c.id));
    expect(mine.you!.hand.some((c) => theirs.has(c.id))).toBe(false);
    expect(viewFor(g, { kind: 'host' }).you).toBeNull();
  });
});

describe('settings rows (spec, "Settings and defaults")', () => {
  it('every choice sets what it says, and only that choice in a single-choice row is on', async () => {
    const { rows } = await import('./settings-rows');
    const { makeSettings, mergeSettings } = await import('../engine');
    const base = makeSettings({ deckLanguage: 'en', twists: { enabled: true } });
    for (const row of rows(base)) {
      for (const choice of row.choices) {
        const next = mergeSettings(base, choice.patch);
        if (row.multi) expect(choice.on(next)).toBe(!choice.on(base));
        else {
          expect(choice.on(next)).toBe(true);
          expect(row.choices.filter((c) => c.on(next)).length).toBe(1);
        }
      }
    }
  });

  it('the defaults show as chosen: rotating Murubbi, 5 points, 45 s, twists off', async () => {
    const { rows } = await import('./settings-rows');
    const s = draftSettings(draft());
    const chosen = Object.fromEntries(rows(s).map((r) => [r.id, r.choices.filter((c) => c.on(s)).map((c) => c.label.en)]));
    expect(chosen.judging).toEqual(['Rotating Murubbi']);
    expect(chosen.gameEnd).toEqual(['5 points']);
    expect(chosen.answerTimer).toEqual(['45s']);
    expect(chosen.twists).toEqual(['Off']);
    expect(chosen.handSize).toEqual(['Auto (4)']);
    // DECISIONS #28: Nalish and Ghush once a round by default.
    expect(chosen.moveLimit).toEqual(['Once a round']);
    expect(chosen['points.rishtaUp']).toEqual(['1']);
  });

  it('twist points show only for the twists that are on (spec, "Settings and defaults": twist points)', async () => {
    const { visibleRows } = await import('./settings-rows');
    const { makeSettings } = await import('../engine');
    const off = makeSettings({ deckLanguage: 'en' });
    expect(visibleRows(off).map((r) => r.id)).not.toContain('points.rishtaUp');
    const aunty = makeSettings({ deckLanguage: 'en', twists: { enabled: true, toggles: { 'rishta-uncle': false, 'pasher-basar-aunty': true } } });
    const ids = visibleRows(aunty).map((r) => r.id);
    expect(ids).toContain('points.auntyNalish');
    expect(ids).not.toContain('points.rishtaDown');
  });

  it('sheet changes sit on top of the preset', () => {
    const s = draftSettings(draft({ preset: 'quick-adda', changes: { judging: 'group-vote' } }));
    expect(s.judging).toBe('group-vote');
    expect(s.answerTimer).toBe(30);
  });

  it('one phone hides settings that only apply to everyone\'s phones', async () => {
    const { visibleRows } = await import('./settings-rows');
    const ids = visibleRows(draftSettings(draft())).map((r) => r.id);
    expect(ids).not.toContain('joinMidGame');
    expect(ids).not.toContain('twistFrequency');
  });
});

describe('custom cards (spec, "Cards and decks")', () => {
  it('a prompt without a blank gets one at the end, in the right script', async () => {
    const { normalizePrompt } = await import('./setup');
    expect(normalizePrompt('My uncle always talks about')).toBe('My uncle always talks about ___.');
    expect(normalizePrompt('খালাম্মা জিজ্ঞেস করলেন।')).toBe('খালাম্মা জিজ্ঞেস করলেন ___।');
    expect(normalizePrompt('Ammu found ___ under the bed.')).toBe('Ammu found ___ under the bed.');
    expect(normalizePrompt('   ')).toBe('');
  });

  it('custom cards from setup reach the game, even with Family friendly on', () => {
    const s = draftSettings(draft({ customPrompts: ['Custom ___.'], customAnswers: ['our joke'] }));
    expect(s.customPrompts).toEqual(['Custom ___.']);
    expect(s.customAnswers).toEqual(['our joke']);
    expect(s.familyFriendly).toBe(true);
  });
});

describe('memory on this phone (spec, "Screen flow (one phone)" step 1 and "Settings and defaults")', () => {
  it('remembers groups most recent first, without duplicates, up to five', async () => {
    const { EMPTY_MEMORY, rememberGroup } = await import('./memory');
    let m = EMPTY_MEMORY;
    for (let i = 0; i < 7; i++) m = rememberGroup(m, [`A${i}`, 'B', 'C']);
    m = rememberGroup(m, ['a6', 'b', 'c']);
    expect(m.groups.length).toBe(5);
    expect(m.groups[0]).toEqual(['a6', 'b', 'c']);
    expect(m.groups.filter((g) => g[0]?.toLowerCase() === 'a6').length).toBe(1);
  });

  it('saves setups by name, replacing the same name', async () => {
    const { EMPTY_MEMORY, saveSetup, forgetSetup } = await import('./memory');
    let m = saveSetup(EMPTY_MEMORY, { name: 'Eid', preset: 'classic', changes: { judging: 'group-vote' } });
    m = saveSetup(m, { name: 'Eid', preset: 'quick-adda', changes: {} });
    expect(m.setups).toEqual([{ name: 'Eid', preset: 'quick-adda', changes: {} }]);
    expect(forgetSetup(m, 'Eid').setups).toEqual([]);
  });

  it('reads broken storage as empty', async () => {
    const { parseMemory, EMPTY_MEMORY } = await import('./memory');
    expect(parseMemory('{nope')).toEqual(EMPTY_MEMORY);
    expect(parseMemory(JSON.stringify({ groups: [['A', 3, 'B']], tutorialSeen: true })).groups).toEqual([['A', 'B']]);
  });
});

describe('game master: remove a card (spec, "Cards and decks": remove any card)', () => {
  it('skipping then removing the current prompt takes it out of the game for good', () => {
    let g = start();
    const old = g.state.round!.prompt.id;
    g = apply(g, { type: 'skipPrompt' }, 2_000).game;
    const r = apply(g, { type: 'removeCard', cardId: old }, 2_000);
    expect(r.ok).toBe(true);
    const piles = [...r.game.state.prompts.draw, ...r.game.state.prompts.discard].map((p) => p.id);
    expect(piles).not.toContain(old);
    expect(r.game.state.round!.prompt.id).not.toBe(old);
    expect(r.game.state.settings.removedCardIds).toContain(old);
  });
});

describe('game master: remove an answer card (spec, "Cards and decks": remove any card)', () => {
  it('lists the deck cards played this round once they are face up, and a removed one leaves the list', async () => {
    const { Game } = await import('../engine/test-kit');
    const { playedCards } = await import('./game');
    const g = new Game({ mode: 'own-phones' });
    expect(playedCards(g.state)).toEqual([]);
    g.submitAll();
    if (g.state.round?.answers === null) g.revealAll();
    const cards = playedCards(g.state);
    expect(cards.length).toBeGreaterThan(0);
    // Host side only: the list never says who played a card.
    expect(Object.keys(cards[0]!).sort()).toEqual(['id', 'text']);
    g.do({ type: 'removeCard', cardId: cards[0]!.id });
    expect(playedCards(g.state).map((c) => c.id)).not.toContain(cards[0]!.id);
  });
});
