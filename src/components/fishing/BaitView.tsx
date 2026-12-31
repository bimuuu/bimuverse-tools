import React, { useContext } from 'react';
import { PackageSearch } from 'lucide-react';
import type { FishingBait, FishingData, FishingSelection, Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import { BAIT_GROUPS, getBaits, type BaitGroup } from '../../utils/fishing';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare, getRodBuckets } from '../../utils/spawnFood';
import { ItemIcon } from '../items/ItemIcon';

interface BaitViewProps {
  data: FishingData;
  spawns: SpawnFoodData;
  selection: FishingSelection;
  onChange: (selection: FishingSelection) => void;
  lang: Language;
  t: Translations;
}

/** Share of the two rarest groups. */
function getRareShare(spawns: SpawnFoodData, tier: number): string {
  const buckets = getRodBuckets(spawns, 0, tier);
  return formatShare((buckets.rare + buckets['ultra-rare']) / Object.values(buckets).reduce((a, b) => a + b, 0));
}

export const BaitView: React.FC<BaitViewProps> = ({ data, spawns, selection, onChange, lang, t }) => {
  const x = t.fishing;
  const openItem = useContext(OpenItemContext);
  const group: BaitGroup = BAIT_GROUPS.find((g) => g === selection.bait) ?? 'rarity';

  const describe = ([kind, chance, value, target = '']: FishingBait['effects'][number]): string => {
    const e = x.effects;
    const stat = t.training.stats[target as keyof typeof t.training.stats];
    const text =
      kind === 'rarity' ? e.rarity(getRareShare(spawns, 0), getRareShare(spawns, value))
      : kind === 'bite' ? e.bite(Math.round(value * 100))
      : kind === 'shiny' ? e.shiny(value + 2)
      : kind === 'type' ? e.type(t.typeNames[target as keyof typeof t.typeNames], value)
      : kind === 'egg' ? e.egg(formatBattleTermName('item', target), value)
      : kind === 'ev' ? e.ev(stat)
      : kind === 'iv' ? e.iv(stat, value)
      : kind === 'nature' ? e.nature(stat)
      : kind === 'gender' ? e.gender[target as 'male' | 'female']
      : kind === 'level' ? e.level(value)
      : kind === 'size' ? e.size[value > 0 ? 'up' : 'down'](Math.abs(value) / 10)
      : kind === 'mark' ? e.mark(value + 1)
      : kind === 'friendship' ? e.friendship(value)
      : e[kind];
    return chance < 1 ? `${text} · ${x.chanceOf(formatShare(chance))}` : text;
  };

  return (
    <>
      <section aria-labelledby="fishing-wish" className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
        <h2 id="fishing-wish" className="text-base font-bold text-white">
          {x.wish}
        </h2>
        <div role="group" aria-labelledby="fishing-wish" className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-9">
          {BAIT_GROUPS.map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={g === group}
              onClick={() => onChange({ ...selection, bait: g === 'rarity' ? undefined : g })}
              className={`min-h-12 rounded-xl border-2 px-1.5 py-1.5 text-center text-xs font-bold leading-tight transition-colors cursor-pointer sm:text-sm ${
                g === group ? 'border-sky-400 bg-sky-400 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-white hover:border-sky-400'
              }`}
            >
              {x.wishes[g]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-300">{x.howToUse}</p>
      </section>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getBaits(data, group).map(({ bait, effects, others }) => (
          <li key={bait.id}>
            <button
              type="button"
              onClick={() => openItem(bait.id)}
              className="flex h-full w-full items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-3.5 text-left transition-colors hover:border-sky-400/60 cursor-pointer"
            >
              <ItemIcon id={bait.id} className="h-10 w-10" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-white">
                  {bait.name}
                  {lang === 'th' && bait.th && <span className="font-normal text-slate-400"> {bait.th}</span>}
                </span>
                {effects.map((e) => (
                  <span key={e.join()} className="mt-0.5 block text-sm font-semibold text-sky-200">
                    {describe(e)}
                  </span>
                ))}
                {others.map((e) => (
                  <span key={e.join()} className="mt-0.5 block text-xs text-slate-300">
                    + {describe(e)}
                  </span>
                ))}
              </span>
              <PackageSearch aria-label={t.items.open} className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
};
