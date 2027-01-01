import React from 'react';
import { Wand2 } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { useByDex } from '../../utils/byDex';
import { DEFAULT_LEVEL, evaluateMember } from '../../utils/evaluateMember';
import { useBattleData, useBuilds, useTeamDetails } from '../../utils/pokemonDetails';
import { canDynamax, getPowerUses, getTeraShard, getTypeCrystal, type PowerId } from '../../utils/powers';
import { getSpecialForms, getTransforms } from '../../utils/specialForms';
import type { TeamMember } from '../../utils/team';
import { NO_TERA_CHANGE } from '../../utils/upgrade';
import { SHARDS_NEEDED } from '../../utils/upgradeRules';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { EmptyBox } from '../EmptyBox';
import { LoadError } from '../LoadError';
import { PowerItems } from './PowerItems';

interface PowerTeamProps {
  power: PowerId;
  spawns: SpawnEntry[];
  team: TeamMember[];
  onEditTeam: () => void;
  t: Translations;
}

/** Who in the player's team can use the power, and what each of them needs. */
export const PowerTeam: React.FC<PowerTeamProps> = ({ power, spawns, team, onEditTeam, t }) => {
  const x = t.powers;
  const byDex = useByDex(spawns);
  // The Tera type comes from the set of each Pokémon.
  const tera = power === 'tera';
  const details = useTeamDetails(team.filter((m) => tera || m.form).map((m) => m.dexId));
  const battle = useBattleData(tera && team.length > 0);
  const builds = useBuilds(tera && team.length > 0);

  const members = team
    .flatMap(({ dexId, form, set }) => {
      const entry = byDex.get(dexId);
      if (!entry) return [];
      // A set can be for the Mega form itself: it starts out as the normal one.
      const turned = getTransforms(getSpecialForms(dexId)).some((f) => f.label === form);
      const variant = turned ? undefined : form;
      const data = details.found.get(dexId);
      const own = variant ? data?.forms.find((f) => f.label === variant) : undefined;
      const uses = getPowerUses(power, dexId, variant);
      const changes = tera && !NO_TERA_CHANGE.includes(dexId);
      const evaluated =
        changes && data && battle.data && builds.data
          ? evaluateMember({ dexId, form: variant, set: turned ? undefined : set }, entry, data, { level: DEFAULT_LEVEL, battle: battle.data, builds: builds.data })
          : undefined;
      return [
        {
          key: `${dexId}.${form ?? ''}`,
          name: variant ? `${entry.name} (${variant.replace(/-/g, ' ')})` : entry.name,
          sprite: own?.sprite || entry.sprite,
          types: own?.types ?? entry.types,
          uses,
          able: power === 'mega' ? uses.length > 0 : power === 'dynamax' ? canDynamax(dexId) : true,
          teraType: evaluated?.chosen?.build.tera,
          teraNote: !changes ? x.teraFixed : !evaluated ? x.teraLoading : evaluated.chosen?.build.tera ? '' : x.teraUnknown,
        },
      ];
    })
    .sort((a, b) => Number(b.uses.length > 0) - Number(a.uses.length > 0) || Number(b.able) - Number(a.able));

  if (!members.length)
    return (
      <EmptyBox title={x.noTeam} hint={x.noTeamHint}>
        <button type="button" onClick={onEditTeam} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-300 px-4 text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer">
          <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
          {x.makeTeam}
        </button>
      </EmptyBox>
    );

  if (tera && (battle.failed || builds.failed || details.failed.size > 0)) return <LoadError onRetry={() => [battle, builds, details].forEach((source) => source.retry())} t={t} />;

  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {members.map(({ key, name, sprite, types, uses, able, teraType, teraNote }, index) => {
        const look = TYPE_LOOKS[types[0]];
        return (
          <li key={`${key}.${index}`} className={`flex min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 ${able ? look.frame : 'border-slate-800'}`}>
            <div className={`flex items-center gap-3 px-3 py-2 ${able ? `bg-gradient-to-r ${look.band}` : 'bg-slate-800/50'}`}>
              <BigSprite src={sprite} className={`h-14 w-14 shrink-0 ${able ? '' : 'opacity-50 grayscale'}`} />
              <div className="min-w-0">
                <p className="break-words text-base font-extrabold leading-tight text-white">{name}</p>
                {uses.length === 0 && !(tera && teraType) && <p className="mt-0.5 text-sm text-slate-200">{!able ? x.cannot[power] : tera ? teraNote : power === 'dynamax' ? x.dynamaxOnly : x.typeOnly}</p>}
              </div>
            </div>
            {tera && teraType && (
              <div className="p-3">
                <p className="text-sm font-extrabold text-white">{x.teraPick(t.typeNames[teraType])}</p>
                <p className="mb-1.5 text-sm text-slate-300">{x.teraShards(SHARDS_NEEDED)}</p>
                <PowerItems items={[getTeraShard(teraType)]} t={t} />
              </div>
            )}
            {able && (uses.length > 0 || power === 'zmove') && (
              <div className="flex flex-col gap-3 p-3">
                {uses.map((use) => (
                  <div key={use.result}>
                    <p className="text-sm font-extrabold text-white">{use.result}</p>
                    <p className="mb-1.5 text-sm text-slate-300">
                      {power === 'dynamax' ? x.soup(t.typeNames[use.type!]) : [use.item && x.holds, use.move && x.knows(use.move)].filter(Boolean).join(' · ')}
                    </p>
                    {use.item && <PowerItems items={[use.item]} t={t} />}
                  </div>
                ))}
                {power === 'zmove' && (
                  <div>
                    <p className="mb-1.5 text-sm text-slate-300">{x.byType(types.map((type) => t.typeNames[type]).join(' / '))}</p>
                    <PowerItems items={types.map(getTypeCrystal)} t={t} />
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
