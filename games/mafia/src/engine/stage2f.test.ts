// Stage 2, batch F: Cupid, Janitor, Forger, Retributionist, Medium, Cult Leader, Announcer, Little Girl, Masons.
// Spec: Town, Mafia and Third Party tables, "Winning", "Role clashes and edge cases", "Wills".
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { act, endDay, id, kill, night1, p, play, resolve, startVote, voteOut } from './testkit';
import { checkWin } from './win';

const V = 'vanilla-townie' as const;
const confirm = { type: 'confirm-vote-out' as const };
const note = (actor: number, text: string) => ({ type: 'night-action' as const, actor: id(actor), target: null, text });
const forge = (actor: number, target: number, text: string) => ({ type: 'night-action' as const, actor: id(actor), target: id(target), text });
const will = (player: number, text: string) => ({ type: 'set-will' as const, player: id(player), text });
const reveal = { rules: { revealDeadCard: true } };

describe('Cupid (Town table: two Town lovers; if one dies, both die)', () => {
  it('picks two Town lovers, not Cupid, and tells only Cupid', () => {
    const s = night1(['goon', 'cupid', V, V, V, V]);
    expect(s.lovers).toEqual([id(3), id(4)]);
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(2) })).toMatchObject({ me: { lovers: [id(3), id(4)] } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(5) })).toMatchObject({ me: { lovers: [] } });
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'public' }))).not.toContain('lovers');
  });

  it('Role clashes: both lovers, one protected: if one dies, both die', () => {
    const s = play(night1(['goon', 'cupid', 'doctor', V, V, V]), act(3, 3), kill(4), resolve);
    expect([p(s, 3).alive, p(s, 4).alive]).toEqual([false, false]);
    expect(s.nights[0]?.deaths).toEqual([id(4)]);
  });

  it('Role clashes: voted-out lover: the other dies at once', () => {
    const s = play(night1(['goon', 'cupid', V, V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote, voteOut(3), confirm);
    expect([p(s, 3).alive, p(s, 4).alive]).toEqual([false, false]);
  });
});

describe('Wills (spec, "Wills": up to 280 characters, locked at death)', () => {
  it('can be written while alive, not past 280, and not after death', () => {
    let s = night1(['goon', V, V, V, V]);
    s = play(s, will(2, 'I trust seat 3'));
    expect(s.wills?.[id(2)]).toBe('I trust seat 3');
    expect(() => play(s, will(2, 'x'.repeat(281)))).toThrow(/280/);
    const dead = play(s, kill(2), resolve);
    expect(() => play(dead, will(2, 'late'))).toThrow(/not alive/);
  });

  it('is shown with the card when the house rules allow', () => {
    const s = play(night1(['goon', V, V, V, V], reveal), will(2, 'my will'), kill(2), resolve);
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ revealedRole: 'vanilla-townie', will: 'my will' });
  });
});

describe('Janitor (Mafia table: hides a dead player\'s card, 1 time)', () => {
  it('Role clashes: card and will stay hidden until the recap', () => {
    let s = play(night1(['goon', 'janitor', V, V, V, V], reveal), will(3, 'secret'), act(2, 3), kill(3), resolve);
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ revealedRole: null, will: null });
    expect(s.revealed[id(3)]).toBeUndefined();
    expect(p(s, 2).charges).toBe(0);
    s = play(s, { type: 'host-eliminate', player: id(1) }, { type: 'host-eliminate', player: id(2) });
    expect(s.phase.kind).toBe('over');
    const view = mafiaEngine.view(s, { kind: 'public' });
    expect(view.kind === 'public' && view.recap?.find((c) => c.id === id(3))?.role).toBe('vanilla-townie');
    expect(view.kind === 'public' && view.recapWills?.[id(3)]).toBe('secret');
  });
});

describe('Forger (Mafia table: rewrites a will before it is shown, 1 time)', () => {
  it('replaces the will that is shown', () => {
    const s = play(night1(['goon', 'forger', V, V, V, V], reveal), will(3, 'real'), forge(2, 3, 'fake'), kill(3), resolve);
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ will: 'fake' });
    expect(p(s, 2).charges).toBe(0);
  });

  it('works only with wills on, and needs a will text', () => {
    expect(() => play(night1(['goon', 'forger', V, V, V], { rules: { wills: false } }), forge(2, 3, 'x'))).toThrow(/Wills are off/);
    expect(() => play(night1(['goon', 'forger', V, V, V]), forge(2, 3, ''))).toThrow(/1 to 280/);
  });
});

describe('Retributionist (Town table: revives a dead Town player, once, from night 3)', () => {
  it('cannot act before night 3, then revives a Town player once', () => {
    let s = play(night1(['goon', 'retributionist', V, V, V, V, V], { rules: { nightOneKill: true } }), kill(3), resolve, endDay, kill(null), resolve, endDay);
    expect(s.nightCount).toBe(3);
    expect(() => play(night1(['goon', 'retributionist', V, V, V, V, V]), act(2, 3))).toThrow(/night 3|dead/);
    s = play(s, act(2, 3), kill(null), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(p(s, 2).charges).toBe(0);
    expect(s.events.some((e) => e.kind === 'revived')).toBe(true);
  });

  it('cannot revive a Mafia player or a living one', () => {
    const s = play(night1(['goon', 'goon', 'retributionist', V, V, V, V]), { type: 'host-eliminate', player: id(1) }, { type: 'host-eliminate', player: id(4) });
    const n3 = { ...s, nightCount: 3 };
    expect(() => play(n3, act(3, 1))).toThrow(/Town/);
    expect(() => play(n3, act(3, 5))).toThrow(/dead/);
  });
});

describe('Cult Leader (Third Party table: recruits one a night; wins when everyone alive is in the cult)', () => {
  it('recruits one player, who keeps their power and is told', () => {
    const s = play(night1(['goon', 'cult-leader', 'doctor', V, V, V]), act(2, 3), resolve);
    expect(s.cult).toEqual([id(2), id(3)]);
    expect(p(s, 3).role).toBe('doctor');
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { cult: [id(2), id(3)], results: [{ kind: 'recruited' }] } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(4) })).toMatchObject({ me: { cult: [] } });
  });

  it('wins when every living player is in the cult', () => {
    const base = night1(['goon', 'cult-leader', V, V]);
    const players = base.players.filter((x) => x.role !== 'goon');
    expect(checkWin(players, [], [id(2), id(3), id(4)])).toMatchObject({ result: 'third-party' });
    expect(checkWin(base.players, [], [id(2), id(3)])).toBeNull();
  });

  it('Role clashes: Cult Leader dies: no new recruits, and the cult win is off', () => {
    const s = play(night1(['goon', 'cult-leader', V, V, V, V]), act(2, 3), kill(2), resolve);
    expect(s.cult).toEqual([id(2)]);
    const base = night1(['goon', 'cult-leader', V, V]).players;
    const noLeader = base.filter((x) => x.role !== 'goon' && x.role !== 'cult-leader');
    expect(checkWin(noLeader, [], [id(2), id(3), id(4)])?.result).toBe('town');
  });

  it('a blocked recruiter recruits nobody', () => {
    const s = play(night1(['goon', 'cult-leader', 'escort', V, V, V]), act(3, 2), act(2, 4), resolve);
    expect(s.cult).toEqual([id(2)]);
  });
});

describe('Announcer (Town table: a note announced publicly, 1 note a night)', () => {
  it('publishes the note with no name on it', () => {
    const s = play(night1(['goon', 'announcer', V, V, V]), note(2, 'Someone is lying'), resolve);
    const a = s.events.find((e) => e.kind === 'announcement');
    expect(a).toMatchObject({ visibility: 'public', text: 'Someone is lying' });
    expect(JSON.stringify(a)).not.toContain('p2');
  });

  it('cannot claim, cannot run long, and a blocked Announcer is silent', () => {
    expect(() => play(night1(['goon', 'announcer', V, V, V]), note(2, 'I am the Announcer'))).toThrow(/claim/);
    expect(() => play(night1(['goon', 'announcer', V, V, V]), note(2, 'x'.repeat(141)))).toThrow(/140/);
    const s = play(night1(['goon', 'announcer', 'escort', V, V]), act(3, 2), note(2, 'hi'), resolve);
    expect(s.events.some((e) => e.kind === 'announcement')).toBe(false);
  });
});

describe('Masons (Town table: two players know they are partners)', () => {
  it('each Mason sees the other, and nobody else does', () => {
    const s = night1(['goon', 'mason', V, 'mason', V]);
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(2) })).toMatchObject({ me: { partners: [id(4)] } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { partners: [] } });
  });
});

describe('Medium and Little Girl (Town table)', () => {
  it('are dealt as Town passive cards that read Town', () => {
    const s = night1(['goon', 'medium', 'little-girl', V, V]);
    expect(p(s, 2).role).toBe('medium');
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { role: 'little-girl' } });
  });
});
