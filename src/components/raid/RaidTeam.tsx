import React, { useMemo } from 'react';
import { Shield, ShieldAlert } from 'lucide-react';
import type { PokemonType, RaidBoss, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { evaluateMember } from '../../utils/evaluateMember';
import { useLevelMovesOnly } from '../../utils/moveChoice';
import { useBattleData, useBuilds, useTeamDetails } from '../../utils/pokemonDetails';
import { getBossAbility, rankRaidTeam, type RaidAnswer } from '../../utils/raidTeam';
import type { TeamMember } from '../../utils/team';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { LoadError } from '../LoadError';
import { MoveChoice } from '../MoveChoice';
import { TypeBadge } from '../TypeBadge';

interface RaidTeamProps {
  team: TeamMember[];
  /** Types to beat: that of the crystal, or the boss's own. */
  types: PokemonType[];
  /** Once it is known, its attacks count as well. */
  boss?: RaidBoss;
  /** Level the team can be at. */
  level: number;
  byDex: ReadonlyMap<number, SpawnEntry>;
  onOpenBuilds: (dexId: number, form?: string) => void;
  t: Translations;
}

/** How it stands up to the known attacks of the boss. */
const Danger: React.FC<{ danger: NonNullable<RaidAnswer['danger']>; t: Translations }> = ({ danger: { move, multiplier }, t }) => {
  const weak = multiplier > 1;
  const Icon = weak ? ShieldAlert : Shield;
  return (
    <span className={`mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold leading-tight ${weak ? 'text-rose-200' : multiplier < 1 ? 'text-emerald-200' : 'text-slate-300'}`}>
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      <span className="min-w-0 break-words">{weak ? t.raid.danger(move.name, multiplier) : multiplier < 1 ? t.raid.takesWell : t.raid.takesNormally}</span>
    </span>
  );
};

/** Who of the visitor's own team to send against the crystal, and the attack to use. */
export const RaidTeam: React.FC<RaidTeamProps> = ({ team, types, boss, level, byDex, onOpenBuilds, t }) => {
  const r = t.raid;
  const details = useTeamDetails([...team.map((m) => m.dexId), ...(boss ? [boss.dexId] : [])]);
  const battle = useBattleData();
  const builds = useBuilds();
  const levelMovesOnly = useLevelMovesOnly();
  const key = types.join();
  const answers = useMemo(() => {
    if (!battle.data || !builds.data) return null;
    const data = { level, levelMovesOnly, battle: battle.data, builds: builds.data };
    const members = [];
    for (const member of team) {
      const entry = byDex.get(member.dexId);
      const own = details.found.get(member.dexId);
      if (!entry) continue;
      if (!own) return null;
      members.push(evaluateMember(member, entry, own, data));
    }
    const bossDetails = boss && details.found.get(boss.dexId);
    if (boss && !bossDetails) return null;
    return rankRaidTeam(members, { types: key.split(',') as PokemonType[], ability: bossDetails && getBossAbility(boss, bossDetails), moves: boss?.moves }, level, battle.data, builds.data);
  }, [team, key, boss, level, levelMovesOnly, byDex, details.found, battle.data, builds.data]);
  const retry = () => {
    details.retry();
    [battle, builds].forEach((s) => s.failed && s.retry());
  };

  return (
    <section className="mt-4 border-t border-slate-800 pt-4">
      <h3 className="text-base font-bold text-white">{t.counters.teamTitle}</h3>
      <MoveChoice accent="rose" className="mb-3 mt-2 sm:max-w-xl" t={t} />
      {battle.failed || builds.failed || details.failed.size > 0 ? (
        <LoadError onRetry={retry} className="mt-2" t={t} />
      ) : !answers ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-2 h-24 animate-pulse rounded-xl bg-slate-800/60" />
      ) : answers.length === 0 ? (
        <p className="mt-2 rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm font-semibold leading-snug text-slate-100">{r.teamNone}</p>
      ) : (
        <>
          <p className="mt-0.5 text-sm text-slate-300">{boss ? r.teamHintBoss(level) : r.teamHint(level)}</p>
          <ol className={`mt-2.5 grid gap-2 sm:grid-cols-2 ${boss ? '' : 'lg:grid-cols-3'}`}>
            {answers.map(({ member: { member, pokemon, form }, move, moveType, effectiveness, danger }, i) => (
              <li key={`${member.dexId}/${member.form ?? ''}`} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenBuilds(member.dexId, member.form)}
                  className="flex h-full w-full items-stretch overflow-hidden rounded-xl border-2 border-slate-700 bg-slate-950/60 text-left hover:border-slate-400 cursor-pointer"
                >
                  <span className={`flex w-20 shrink-0 items-center justify-center bg-gradient-to-b ${TYPE_LOOKS[form.types[0] ?? 'normal'].band}`}>
                    <BigSprite src={form.sprite ?? pokemon.sprite} className="h-16 w-16" />
                  </span>
                  <span className="min-w-0 flex-1 px-3 py-2.5">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="break-words text-[15px] font-extrabold leading-tight text-white">{member.form ? `${pokemon.name} (${member.form.replace(/-/g, ' ')})` : pokemon.name}</span>
                      {i === 0 && <span className="rounded-md bg-emerald-300 px-1.5 py-0.5 text-xs font-bold text-slate-950">{r.forYou}</span>}
                    </span>
                    <span className="mt-1 block text-sm leading-tight text-slate-200">
                      {t.builds.use} <strong className="font-extrabold text-white">{move.name}</strong>
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <TypeBadge type={moveType} label={t.typeNames[moveType]} />
                      <span className="text-sm font-extrabold tabular-nums text-emerald-300">×{effectiveness}</span>
                    </span>
                    {danger && <Danger danger={danger} t={t} />}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
};
