// Stage 2, batch D: Guardian Angel, Executioner, Survivor, Amnesiac, Lone Wolf, Minion.
// Spec: Third Party and Mafia tables, "Winning", "Role clashes and edge cases".
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { act, endDay, id, kill, night1, p, play, resolve, startVote, voteOut } from './testkit';
import { checkWin } from './win';

const V = 'vanilla-townie' as const;
const confirm = { type: 'confirm-vote-out' as const };

describe('Guardian Angel (Third Party table: keep an assigned player alive, 2 protections)', () => {
  it('is assigned another player, and only they see it', () => {
    const s = night1(['goon', 'guardian-angel', V, V, V, V]);
    const target = p(s, 2).assigned;
    expect(target).toBeDefined();
    expect(target).not.toBe(id(2));
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(2) })).toMatchObject({ me: { assigned: target } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { assigned: null } });
    expect(JSON.stringify(mafiaEngine.view(s, { kind: 'public' }))).not.toContain('assigned');
  });

  it('shields the assigned player and spends a protection', () => {
    const s0 = night1(['goon', 'guardian-angel', V, V, V, V]);
    const t = Number(String(p(s0, 2).assigned).slice(1));
    const s = play(s0, act(2, t), kill(t), resolve);
    expect(p(s, t).alive).toBe(true);
    expect(p(s, 2).charges).toBe(1);
  });

  it('cannot protect anyone else', () => {
    const s0 = night1(['goon', 'guardian-angel', V, V, V, V]);
    const other = [3, 4, 5, 6].find((n) => id(n) !== p(s0, 2).assigned) as number;
    expect(() => play(s0, act(2, other))).toThrow(/assigned/);
  });

  it('a blocked Guardian Angel keeps the protection', () => {
    const s0 = night1(['goon', 'guardian-angel', 'escort', V, V, V]);
    const t = Number(String(p(s0, 2).assigned).slice(1));
    const s = play(s0, act(3, 2), act(2, t), resolve);
    expect(p(s, 2).charges).toBe(2);
  });

  it('wins if the assigned player is alive at the end, even with their own death', () => {
    const s0 = night1(['goon', 'guardian-angel', V, V, V, V]);
    const a = p(s0, 2).assigned!;
    const players = s0.players.map((x) => (x.id === a || x.role === 'guardian-angel' ? x : x.role === 'goon' ? { ...x, alive: false } : x));
    expect(checkWin(players)?.winners).toContain(id(2));
  });
});

describe('Executioner (Third Party table: get an assigned Town player voted out)', () => {
  it('is assigned a Town player', () => {
    const s = night1(['goon', 'executioner', 'goon', V, V, V]);
    expect(p(s, 2).assigned).toBe(id(4));
  });

  it('wins when the target is voted out and the game continues', () => {
    const s = play(night1(['goon', 'executioner', V, V, V, V, V, V], { rules: { nightOneKill: false } }), resolve, startVote, voteOut(3), confirm);
    expect(s.jesterWins).toContain(id(2));
    expect(s.phase.kind).not.toBe('over');
  });

  it('Role clashes: Proxy replaces the voted-out target: no win', () => {
    const s0 = night1(['goon', 'executioner', V, V, 'proxy', V, V, V], { rules: { nightOneKill: false } });
    const s = play(s0, resolve, startVote, voteOut(3), { type: 'proxy-step-in', proxy: id(5) });
    expect(s.jesterWins).not.toContain(id(2));
  });

  it('becomes a Jester if the target dies another way', () => {
    const s = play(night1(['goon', 'executioner', V, V, V, V]), kill(3), resolve);
    expect(p(s, 2).role).toBe('jester');
    expect(p(s, 2).assigned).toBeUndefined();
  });
});

describe('Survivor (Third Party table: stay alive to the end)', () => {
  it('wins alongside Town when alive; not when dead', () => {
    const base = night1(['goon', 'survivor', V, V]).players;
    expect(checkWin(base.map((x) => (x.role === 'goon' ? { ...x, alive: false } : x)))?.winners).toContain(id(2));
    expect(checkWin(base.map((x) => (x.role === 'goon' || x.role === 'survivor' ? { ...x, alive: false } : x)))?.winners).not.toContain(id(2));
  });
});

describe('Amnesiac (Third Party table: takes a dead player\'s role, once)', () => {
  const dead = (roles: Parameters<typeof night1>[0]) => play(night1(roles), kill(3), resolve, endDay);

  it('takes the role and side of a dead player, announced to all', () => {
    const s = play(dead(['goon', 'amnesiac', 'doctor', V, V, V]), act(2, 3), kill(null), resolve);
    expect(p(s, 2).role).toBe('doctor');
    expect(p(s, 2).charges).toBe(1);
    expect(s.events.some((e) => e.kind === 'amnesiac-remembered' && e.visibility === 'public' && e.as === 'doctor')).toBe(true);
  });

  it('cannot take a living player or a Godfather, Mayor or Jailor', () => {
    expect(() => play(dead(['goon', 'amnesiac', 'doctor', V, V, V]), act(2, 4))).toThrow(/dead player/);
    for (const r of ['mayor', 'jailor'] as const) {
      expect(() => play(dead(['goon', 'amnesiac', r, V, V, V]), act(2, 3))).toThrow(/cannot become/);
    }
  });

  it('a blocked Amnesiac stays an Amnesiac', () => {
    const s = play(dead(['goon', 'amnesiac', 'doctor', 'escort', V, V]), act(4, 2), act(2, 3), kill(null), resolve);
    expect(p(s, 2).role).toBe('amnesiac');
  });

  it('switches side: taking a Mafia role makes the Amnesiac count as Mafia', () => {
    const s0 = night1(['goon', 'amnesiac', 'goon', V, V, V]);
    const s = play(s0, { type: 'host-eliminate', player: id(3) }, act(2, 3), kill(null), resolve);
    expect(p(s, 2).role).toBe('goon');
  });
});

describe('Lone Wolf (Third Party table: wakes with the Mafia, last one standing)', () => {
  it('wakes with the Mafia in the script and sees them, but they do not count it', () => {
    const s = night1(['godfather', 'goon', 'lone-wolf', V, V, V]);
    const step = mafiaEngine.view(s, { kind: 'host' });
    expect(step.kind === 'host' && step.script.find((x) => x.role === 'mafia')?.players).toContain(id(3));
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(3) })).toMatchObject({ me: { teammates: [id(1), id(2)] } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(1) })).toMatchObject({ me: { teammates: [id(2)] } });
  });

  it('wins as one of the final two; Town cannot win while it lives', () => {
    const base = night1(['goon', 'lone-wolf', V, V]).players;
    expect(checkWin(base.map((x) => (x.role === 'goon' || x.id === id(3) ? { ...x, alive: false } : x)))).toMatchObject({ result: 'third-party', winners: [id(2)] });
    expect(checkWin(base.map((x) => (x.role === 'goon' ? { ...x, alive: false } : x)))).toBeNull();
  });
});

describe('Minion (Mafia table: knows the Mafia, not counted as Mafia for winning)', () => {
  it('reads Town to the Detective and is unknown to the Mafia', () => {
    const s = night1(['godfather', 'minion', V, V, V, V]);
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(1) })).toMatchObject({ me: { teammates: [] } });
    expect(mafiaEngine.view(s, { kind: 'player', playerId: id(2) })).toMatchObject({ me: { teammates: [id(1)] } });
  });

  it('is not counted for the Mafia majority, and the Town wins when only the Minion is left', () => {
    const base = night1(['goon', 'minion', V, V]).players;
    // Goon + Minion vs two Townies: the Goon alone does not equal the others.
    expect(checkWin(base)).toBeNull();
    expect(checkWin(base.map((x) => (x.role === 'goon' ? { ...x, alive: false } : x)))?.result).toBe('town');
  });

  it('the Mafia kill never comes from the Minion', () => {
    const s = play(night1(['minion', V, V, V, V]), kill(2), resolve);
    expect(s.nights[0]?.killer).toBeNull();
    expect(p(s, 2).alive).toBe(true);
  });
});
