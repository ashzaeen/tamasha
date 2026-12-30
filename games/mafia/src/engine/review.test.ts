// Regression tests from the spec review. Spec: "Little Girl on phones", Third Party table (Executioner), "Role clashes", "Day" step 1, Mafia table (Forger), "What works where".
import { describe, expect, it } from 'vitest';
import { mafiaEngine } from './index';
import { act, endDay, id, kill, night1, p, play, resolve, startVote, voteOut } from './testkit';
import type { MafiaAction } from './types';

const V = 'vanilla-townie' as const;
const confirm = { type: 'confirm-vote-out' as const };

describe('Spec review fixes', () => {
  it('a right guess kills the Little Girl even if the Doctor saved her', () => {
    let s = play(night1(['godfather', 'goon', 'little-girl', 'doctor', V, V]), { type: 'phone-mafia-pick', from: id(1), target: id(5) }, act(4, 3));
    s = { ...s, choices: { ...s.choices, peek: { girl: id(3), seconds: 9, warned: true } } };
    s = play(s, { type: 'phone-mafia-guess', from: id(2), guess: id(3) }, resolve);
    expect(p(s, 3).alive).toBe(false);
  });

  it('an Executioner becomes a Jester when a lover target dies with the voted-out lover', () => {
    const s0 = night1(['goon', 'cupid', V, V, 'executioner', V, V], { rules: { nightOneKill: false } });
    const [a, b] = s0.lovers as unknown as [string, string];
    const s1 = { ...s0, players: s0.players.map((x) => (x.role === 'executioner' ? { ...x, assigned: b as never } : x)) };
    const seat = Number(a.slice(1));
    const s = play(s1, resolve, startVote, voteOut(seat), confirm);
    expect(p(s, 5).role).toBe('jester');
  });

  it('the Detective is not told about a swap: the view names the player they picked', () => {
    const swap: MafiaAction = { type: 'night-action', actor: id(2), target: id(4), second: id(1) };
    const s = play(night1(['goon', 'transporter', 'detective', V, V, V]), swap, act(3, 4), resolve);
    expect(s.nights[0]?.results[0]).toMatchObject({ target: id(1) });
    const v = mafiaEngine.view(s, { kind: 'player', playerId: id(3) });
    expect(v.kind === 'player' && v.me.results[0]).toMatchObject({ kind: 'detective', target: id(4) });
  });

  it('a blackout fails the Strongman too', () => {
    const base = night1(['goon', 'strongman', V, V, V, V], { rules: { loadShedding: true } });
    const s = play({ ...base, choices: { ...base.choices, blackout: 'strongman' as const } }, act(2, 3), resolve);
    expect(p(s, 3).alive).toBe(true);
    expect(p(s, 2).charges).toBe(1);
  });

  it('wills are announced with the news by default, and a forged will cannot be overwritten', () => {
    let s = play(night1(['goon', 'forger', V, V, V, V]), { type: 'set-will', player: id(3), text: 'real' });
    s = play(s, { type: 'night-action', actor: id(2), target: id(3), text: 'fake' }, resolve);
    s = play(s, { type: 'set-will', player: id(3), text: 'typed later' }, endDay, kill(3), resolve);
    expect(s.events.find((e) => e.kind === 'death')).toMatchObject({ will: 'fake' });
  });

  it('ghost reactions need a human host', () => {
    const s = night1(['goon', V, V, V, V]);
    const app = { ...s, settings: { ...s.settings, narrator: 'app' as const } };
    expect(() => play(play(app, { type: 'host-eliminate', player: id(2) }), { type: 'ghost-react', from: id(2), reaction: 'clap' })).toThrow(/human host/);
  });
});
