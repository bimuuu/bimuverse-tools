import React, { useMemo } from 'react';
import type { PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { evaluateMember } from '../../utils/evaluateMember';
import { useBattleData, useBuilds, useTeamDetails } from '../../utils/pokemonDetails';
import { rankRaidTeam } from '../../utils/raidTeam';
import type { TeamMember } from '../../utils/team';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { LoadError } from '../LoadError';
import { TypeBadge } from '../TypeBadge';

interface RaidTeamProps {
  team: TeamMember[];
  /** Type of the crystal. */
  type: PokemonType;
  /** Level the team can be at. */
  level: number;
  byDex: ReadonlyMap<number, SpawnEntry>;
  onOpenBuilds: (dexId: number, form?: string) => void;
  t: Translations;
}

/** Who of the visitor's own team to send against the crystal, and the attack to use. */
export const RaidTeam: React.FC<RaidTeamProps> = ({ team, type, level, byDex, onOpenBuilds, t }) => {
  const r = t.raid;
  const details = useTeamDetails(team.map((m) => m.dexId));
  const battle = useBattleData();
  const builds = useBuilds();
  const answers = useMemo(() => {
    if (!battle.data || !builds.data) return null;
    const data = { level, battle: battle.data, builds: builds.data };
    const members = [];
    for (const member of team) {
      const entry = byDex.get(member.dexId);
      const own = details.found.get(member.dexId);
      if (!entry) continue;
      if (!own) return null;
      members.push(evaluateMember(member, entry, own, data));
    }
    return rankRaidTeam(members, type, level, battle.data, builds.data);
  }, [team, type, level, byDex, details.found, battle.data, builds.data]);
  const retry = () => {
    details.retry();
    [battle, builds].forEach((s) => s.failed && s.retry());
  };

  return (
    <section className="mt-4 border-t border-slate-800 pt-4">
      <h3 className="text-base font-bold text-white">{t.counters.teamTitle}</h3>
      {battle.failed || builds.failed || details.failed.size > 0 ? (
        <LoadError onRetry={retry} className="mt-2" t={t} />
      ) : !answers ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-2 h-24 animate-pulse rounded-xl bg-slate-800/60" />
      ) : answers.length === 0 ? (
        <p className="mt-2 rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm font-semibold leading-snug text-slate-100">{r.teamNone}</p>
      ) : (
        <>
          <p className="mt-0.5 text-sm text-slate-300">{r.teamHint(level)}</p>
          <ol className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {answers.map(({ member: { member, pokemon, form }, move, moveType, effectiveness }, i) => (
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
