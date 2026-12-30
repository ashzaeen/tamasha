// Story replay data, scoreboard, awards, balance meter and setup warnings.
// Spec: "Drama": Story replay; "Across a hangout"; "Beginners": Balance meter; "Table rulings": Janitor.
import { describe, expect, it } from 'vitest';
import { addScores, awards, balanceMeter, buildReplay, mafiaEngine, scoreFor, setupWarnings } from './index';
import { DEFAULT_SETTINGS } from './settings';
import { act, endDay, id, kill, night1, play, resolve, startVote, voteOut } from './testkit';

const V = 'vanilla-townie' as const;
const confirm = { type: 'confirm-vote-out' as const };

function finished() {
  // Night 1: the Mafia kill p3. Day 1 (talk only on night start is fine): vote out the goon. Town wins.
  return play(night1(['goon', 'doctor', V, V, V, V]), act(2, 4), kill(3), resolve, startVote, voteOut(1), confirm);
}

describe('Story replay (spec, "Drama")', () => {
  it('replays the deal, each night, each day and the end, in order', () => {
    const frames = buildReplay(finished());
    expect(frames.map((f) => f.kind)).toEqual(['deal', 'night', 'day', 'end']);
    const night = frames[1];
    expect(night?.kind === 'night' && night.record.deaths).toEqual([id(3)]);
    expect(night?.kind === 'night' && night.record.choices.byActor[id(2)]).toBe(id(4));
    const day = frames[2];
    expect(day?.kind === 'day' && day.record?.votedOut).toBe(id(1));
  });

  it('is in the public view only once the game is over', () => {
    const over = mafiaEngine.view(finished(), { kind: 'public' });
    expect(over.kind === 'public' && over.replay?.length).toBe(4);
    const live = mafiaEngine.view(play(night1(['goon', V, V, V, V]), resolve), { kind: 'public' });
    expect(live.kind === 'public' && live.replay).toBeNull();
    expect(JSON.stringify(live)).not.toContain('"role"');
  });

  it('shows who fooled whom: framing and redirects are in the record', () => {
    const s = play(night1(['goon', 'framer', 'detective', V, V, V]), act(2, 4), act(3, 4), resolve);
    expect(s.nights[0]?.framed).toEqual([id(4)]);
    expect(buildReplay({ ...s, outcome: null }).find((f) => f.kind === 'night')).toBeTruthy();
  });
});

describe('Scoreboard and awards (spec, "Across a hangout")', () => {
  it('gives each member of the winning side a point, dead or alive; a draw scores nobody', () => {
    const s = finished();
    expect(Object.keys(scoreFor(s.outcome)).sort()).toEqual(['p2', 'p3', 'p4', 'p5', 'p6']);
    expect(scoreFor({ result: 'draw', winners: [id(1)] })).toEqual({});
    expect(addScores(addScores({}, s.outcome), s.outcome)[id(3)]).toBe(2);
  });

  it('first to die, most suspected and best liar', () => {
    const s = play(night1(['goon', V, V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote, { type: 'submit-votes', votes: [{ voter: id(2), choice: id(1) }, { voter: id(3), choice: id(1) }, { voter: id(4), choice: id(5) }] });
    const a = awards({ ...s, players: s.players.map((x) => (x.id === id(1) ? { ...x, alive: true } : x)) });
    expect(a.find((x) => x.id === 'most-suspected')?.player).toBe(id(1));
    expect(a.find((x) => x.id === 'best-liar')?.player).toBe(id(1));
    expect(a.every((x) => x.title.bn.length > 0 && x.title.en.length > 0)).toBe(true);
    expect(awards(night1(['goon', V, V, V, V]))).toEqual([]);
  });
});

describe('Balance meter and warnings', () => {
  it('leans by weight: a Mafia member is worth three Town members', () => {
    expect(balanceMeter({ goon: 1, 'vanilla-townie': 3 }).leans).toBe('even');
    expect(balanceMeter({ goon: 3, 'vanilla-townie': 3 }).leans).toBe('mafia');
    expect(balanceMeter({ goon: 1, 'vanilla-townie': 9 }).leans).toBe('town');
    expect(balanceMeter({}).tilt).toBe(0);
  });

  it('warns about a Janitor with hidden cards and a Forger without wills', () => {
    expect(setupWarnings(DEFAULT_SETTINGS, { janitor: 1, forger: 1 }).map((w) => w.code)).toEqual(['janitor-hidden-cards']);
    const rules = { ...DEFAULT_SETTINGS, houseRules: { ...DEFAULT_SETTINGS.houseRules, revealDeadCard: true, wills: false } };
    expect(setupWarnings(rules, { janitor: 1, forger: 1 }).map((w) => w.code)).toEqual(['forger-without-wills']);
    expect(setupWarnings(DEFAULT_SETTINGS, { goon: 1 })).toEqual([]);
    expect(endDay).toBeTruthy();
  });
});
