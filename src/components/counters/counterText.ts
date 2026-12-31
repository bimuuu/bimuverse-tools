import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Matchup, Verdict } from '../../utils/buildAdvisor';
import { countWins } from '../../utils/counters';

export const VERDICT_BADGES: Record<Verdict, string> = {
  good: 'bg-emerald-400 text-slate-950',
  even: 'bg-amber-300 text-slate-950',
  avoid: 'bg-rose-400 text-slate-950',
};

/** Ten turns or more is as good as never. */
const LONG = 10;

export const sayBeats = (hits: number, t: Translations) => (hits < LONG ? t.counters.beatsIn(hits) : t.counters.cannotBeat);
export const sayLasts = (hits: number, t: Translations) => (hits < LONG ? t.counters.lasts(hits) : t.counters.lastsLong);

/** One line per thing to know, for all the sets the foe may have: the least favourable one counts. */
export function describeCounter(matchups: Matchup[], battle: BattleData, t: Translations) {
  const wins = countWins(matchups);
  const verdict: Verdict = wins === matchups.length ? 'good' : wins || matchups.some((m) => m.verdict === 'even') ? 'even' : 'avoid';
  const toWin = Math.max(...matchups.map((m) => (m.best && m.best.damage.max > 0 ? m.best.hits : Infinity)));
  const toLose = Math.min(...matchups.map((m) => ((m.opener ?? m.worst)?.damage.max ? (m.opener ?? m.worst)!.hits : Infinity)));
  const best = matchups.find((m) => m.best && m.best.damage.max > 0)?.best;
  return {
    verdict,
    move: best ? battle.moves[best.id] : undefined,
    beats: sayBeats(toWin, t),
    lasts: sayLasts(toLose, t),
    faster: matchups.every((m) => m.faster),
  };
}
