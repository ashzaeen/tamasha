import type { Locale, PlayerId } from '@tamasha/core';
import { awards, buildReplay, ROLE_CATALOG, TEAM_NAMES, type MafiaState, type NightResult, type ReplayFrame } from '../engine';
import { num, s } from '../strings';
import { awardTitle } from './news';

/**
 * Story replay (spec "Drama": after the game every night is replayed in order,
 * showing who did what and who fooled whom; Screen flows 9: the host taps
 * through, pausing to argue). Holds every secret, so it is only built for a
 * finished game.
 */
export interface ReplayPage {
  readonly title: string;
  readonly lines: readonly string[];
}

export function replayPages(state: MafiaState, locale: Locale, familyFriendly = true): ReplayPage[] {
  if (state.phase.kind !== 'over') return [];
  return buildReplay(state).map(pager(state, locale, familyFriendly));
}

/**
 * The host's automatic night-by-night log (spec "Host screens": Notes): every
 * finished night so far, as the story replay tells it. Host only: holds secrets.
 */
export function nightLog(state: MafiaState, locale: Locale): ReplayPage[] {
  return buildReplay(state)
    .filter((f) => f.kind === 'night')
    .map(pager(state, locale, true));
}

function pager(state: MafiaState, locale: Locale, familyFriendly: boolean): (f: ReplayFrame) => ReplayPage {
  const name = (id: PlayerId) => state.players.find((p) => p.id === id)?.name ?? '';
  const roleOf = (id: PlayerId) => {
    const p = state.players.find((x) => x.id === id);
    return p ? ROLE_CATALOG[p.role].name[locale] : '';
  };
  const list = (ids: readonly PlayerId[]) => ids.map(name).join(', ');
  return page;

  function page(f: ReplayFrame): ReplayPage {
    switch (f.kind) {
      case 'deal':
        return { title: s.replayDeal[locale], lines: f.cards.map((c) => `${name(c.player)}: ${ROLE_CATALOG[c.role].name[locale]}`) };
      case 'night': {
        const r = f.record;
        const ch = r.choices;
        const lines: string[] = [];
        // Load-shedding (spec "Drama"): the replay is where the table learns whose power failed.
        if (r.blackout) lines.push(`${s.loadShedding[locale]}: ${(r.blackout === 'mafia' ? TEAM_NAMES.mafia : ROLE_CATALOG[r.blackout].name)[locale]}`);
        for (const [actor, target] of Object.entries(ch.byActor)) {
          const a = actor as PlayerId;
          const who = `${roleOf(a)} ${name(a)}`;
          if (ch.executeByActor?.[a] && target === null) lines.push(`${who} ${s.rpIgnites[locale]}`);
          else if (target === null) {
            const note = ch.textByActor?.[a];
            lines.push(note ? `${who}: ${s.rpNote[locale]}: “${note}”` : `${who} ${s.rpStayedHome[locale]}`);
          } else {
            const second = ch.secondByActor?.[a];
            const mode = ch.modeByActor?.[a];
            const modeText = mode ? ` (${s[`mode_${mode}`][locale]})` : '';
            const exec = ch.executeByActor?.[a] ? ` ${s.rpExecutes[locale]}` : '';
            lines.push(`${who}${modeText}${exec} → ${name(target)}${second ? ` ⇄ ${name(second)}` : ''}`);
          }
        }
        if (ch.mafiaKill) lines.push(`${TEAM_NAMES.mafia[locale]}${r.killer ? ` (${name(r.killer)})` : ''} → ${name(ch.mafiaKill)}`);
        else lines.push(s.rpMafiaNoKill[locale]);
        const tag = (label: { bn: string; en: string }, ids: readonly PlayerId[]) => {
          if (ids.length) lines.push(`${label[locale]}: ${list(ids)}`);
        };
        tag(s.rpJailed, r.jailed);
        tag(s.rpBlocked, r.blocked);
        tag(s.rpFramed, r.framed);
        tag(s.rpProtected, r.protected);
        tag(s.rpDoused, r.doused);
        for (const at of r.attacks) {
          const out = { died: s.rpOutDied, protected: s.rpOutSaved, 'life-lost': s.rpOutLife, wounded: s.rpOutWounded }[at.outcome];
          lines.push(`${s.rpAttacked[locale]}: ${name(at.target)}, ${out[locale]}`);
        }
        for (const res of r.results) lines.push(resultLine(res, locale, name));
        lines.push(r.deaths.length ? `${s.rpDied[locale]}: ${list(r.deaths)}` : s.rpNobodyDied[locale]);
        return { title: `${s.night[locale]} ${num(f.night, locale)}`, lines };
      }
      case 'day': {
        const lines: string[] = [];
        for (const e of f.events) {
          if (e.kind === 'mayor-revealed') lines.push(`${name(e.player)} ${s.rpMayor[locale]}`);
          if (e.kind === 'jester-win') lines.push(`${name(e.player)}: ${s.rpJesterWin[locale]}`);
        }
        const d = f.record;
        if (d) {
          for (const round of d.rounds) {
            const counts = Object.entries(round.shown ?? round.tally).filter(([, n]) => n > 0);
            if (counts.length) lines.push(`${s.rpVotes[locale]}: ${counts.map(([id, n]) => `${name(id as PlayerId)} ${num(n, locale)}`).join(', ')}`);
          }
          if (d.votedOut) lines.push(`${s.rpVotedOut[locale]}: ${name(d.votedOut)} (${roleOf(d.votedOut)})`);
          if (d.proxy) lines.push(`${s.rpProxy[locale]}: ${name(d.proxy)}`);
          if (!d.votedOut && d.rounds.length) lines.push(s.rpNobodyOut[locale]);
        }
        return { title: `${s.day[locale]} ${num(f.day, locale)}`, lines };
      }
      case 'end': {
        const title = { town: s.winTown, mafia: s.winMafia, 'third-party': s.winThird, draw: s.winDraw }[f.outcome.result][locale];
        const lines = [`${s.winners[locale]}: ${list(f.outcome.winners)}`, ...awards(state).map((a) => `${awardTitle(a.id, familyFriendly, locale)}: ${name(a.player)}`)];
        return { title, lines };
      }
    }
  }
}

/** One night result as a line (host signals and replay). */
export function resultLine(r: NightResult, locale: Locale, name: (id: PlayerId) => string): string {
  const list = (ids: readonly PlayerId[]) => (ids.length ? ids.map(name).join(', ') : s.noOne[locale]);
  switch (r.kind) {
    case 'detective':
      return `${name(r.player)} → ${name(r.target)}: ${(r.reads === 'town' ? s.signalTown : s.signalAntiTown)[locale]}`;
    case 'lookout':
      return `${name(r.player)} → ${name(r.target)}. ${s.visitors[locale]} ${list(r.visitors)}`;
    case 'tracker':
      return `${name(r.player)} → ${name(r.target)}. ${s.visited[locale]} ${list(r.visited)}`;
    case 'consigliere':
      return `${name(r.player)} → ${name(r.target)}. ${s.theirRole[locale]} ${ROLE_CATALOG[r.role].name[locale]}`;
    case 'jailed':
      return `${name(r.player)}: ${s.rpJailed[locale]}`;
    case 'recruited':
      return `${name(r.player)}: ${s.rpRecruited[locale]}`;
  }
}
