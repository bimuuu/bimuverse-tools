import React, { useContext, useMemo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import type { SpawnEntry, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { applyForm, getFoes } from '../../utils/battleForms';
import { useByDex } from '../../utils/byDex';
import { evaluateMember, type Evaluated } from '../../utils/evaluateMember';
import { useLevelMovesOnly } from '../../utils/moveChoice';
import { OpenCountersContext } from '../../utils/openItem';
import { useBattleData, useBuilds, useTeamDetails } from '../../utils/pokemonDetails';
import type { TeamMember } from '../../utils/team';
import { assignFoes } from '../../utils/teamAdvisor';
import { getTopLevel } from '../../utils/trainers';
import { BigSprite } from '../BigSprite';
import { PartnerWarning } from '../builds/PartnerWarning';
import { VERDICT_BADGES } from '../counters/counterText';
import { LoadError } from '../LoadError';
import { MoveChoice } from '../MoveChoice';

interface TeamReadyProps {
  trainer: TrainerEntry;
  /** The visitor's own team. */
  team: TeamMember[];
  spawns: SpawnEntry[];
  t: Translations;
}

/** Who of the visitor's team to send against each Pokémon of a trainer. Worked out as on the Builds page, which tells more. */
export const TeamReady: React.FC<TeamReadyProps> = ({ trainer, team, spawns, t }) => {
  const openCounters = useContext(OpenCountersContext);
  const byDex = useByDex(spawns);
  const details = useTeamDetails(team.map((m) => m.dexId));
  const battle = useBattleData();
  const builds = useBuilds();
  const levelMovesOnly = useLevelMovesOnly();
  const level = Math.min(100, getTopLevel(trainer));
  const foes = useMemo(() => getFoes(trainer), [trainer]);

  const answers = useMemo(() => {
    if (!battle.data || !builds.data) return null;
    const members: Evaluated[] = [];
    for (const member of team) {
      const pokemon = byDex.get(member.dexId);
      if (!pokemon) continue;
      const own = details.found.get(member.dexId);
      if (!own) return null;
      members.push(evaluateMember(member, pokemon, own, { level, levelMovesOnly, foes, battle: battle.data, builds: builds.data }));
    }
    const fielded = members.filter((m) => m.chosen);
    return assignFoes(fielded.map((m) => m.chosen!.matchups)).map((a) => ({ matchup: a.matchup, sender: fielded[a.member] }));
  }, [team, byDex, details.found, battle.data, builds.data, level, levelMovesOnly, foes]);

  const retry = () => {
    details.retry();
    [battle, builds].forEach((s) => s.failed && s.retry());
  };
  const good = answers?.filter((a) => a.matchup.verdict === 'good').length ?? 0;

  return (
    <section>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <h3 className="text-base font-extrabold text-white">{t.teamReadyTitle}</h3>
        {answers && answers.length > 0 && (
          <span className={`rounded-lg px-2.5 py-0.5 text-sm font-extrabold ${VERDICT_BADGES[good === answers.length ? 'good' : good * 2 >= answers.length ? 'even' : 'avoid']}`}>
            {t.teamReadyCount(good, answers.length)}
          </span>
        )}
      </div>
      <p className="mb-2.5 text-xs text-slate-300">{t.teamReadyHint(level, foes.some((f) => f.form))}</p>
      <MoveChoice accent="amber" className="mb-3 sm:max-w-xl" t={t} />
      {battle.failed || builds.failed || details.failed.size > 0 ? (
        <LoadError onRetry={retry} t={t} />
      ) : !answers ? (
        <div role="status" aria-label={t.detailsLoading} className="h-24 animate-pulse rounded-xl bg-slate-800/60" />
      ) : (
        <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
          {answers.map(({ matchup: { foe, verdict, best }, sender: { member, pokemon, form } }) => {
            const mon = applyForm(foe.mon, foe.form);
            const stuck = verdict === 'avoid' || !best || best.damage.max <= 0;
            return (
              <li key={foe.slot}>
                <button
                  type="button"
                  onClick={() => openCounters({ trainerId: trainer.id, slot: foe.slot, form: foe.form && foe.mon.forms!.indexOf(foe.form) })}
                  aria-label={`${mon.species}: ${stuck ? t.teamReadyFind : t.counters.open}`}
                  className={`flex h-full w-full items-center gap-2 rounded-xl border-2 p-2 text-left cursor-pointer ${
                    stuck ? 'border-rose-400/70 bg-rose-500/15 hover:border-rose-300' : 'border-slate-700 bg-slate-950/50 hover:border-slate-400'
                  }`}
                >
                  <span className="w-20 shrink-0 text-center max-[359px]:w-18">
                    <BigSprite src={mon.sprite} className="mx-auto h-12 w-12" />
                    <span className="mt-0.5 block break-words text-xs font-semibold leading-tight text-slate-200">{mon.species}</span>
                  </span>
                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
                  {stuck ? (
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-snug text-rose-100">{t.teamReadyNobody}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-rose-300 px-2.5 py-1 text-[13px] font-extrabold text-slate-950">
                        <Search aria-hidden className="h-4 w-4 shrink-0" />
                        {t.teamReadyFind}
                      </span>
                    </span>
                  ) : (
                    <>
                      <BigSprite src={form.sprite ?? pokemon.sprite} className="h-14 w-14 shrink-0 max-[359px]:h-11 max-[359px]:w-11" />
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-[15px] font-extrabold leading-tight text-white">
                          {member.form ? `${pokemon.name} (${member.form.replace(/-/g, ' ')})` : pokemon.name}
                        </span>
                        <span className="mt-0.5 block break-words text-[13px] leading-tight text-slate-200">
                          {t.builds.use} <strong className="font-bold text-teal-200">{battle.data!.moves[best.id].name}</strong>
                        </span>
                        <PartnerWarning move={best.id} foe={foe} t={t} />
                        <span className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-xs font-bold ${VERDICT_BADGES[verdict]}`}>{t.builds.verdicts[verdict]}</span>
                      </span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
