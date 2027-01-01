import React, { useContext } from 'react';
import { ChartNoAxesColumn, Dumbbell, Egg, Ellipsis, Gem, PackageSearch, Shapes, Smile, Star, Timer, type LucideIcon } from 'lucide-react';
import type { FishingBait, FishingData, FishingSelection, Language, SpawnFoodData } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import { BAIT_GROUPS, getBaits, type BaitGroup } from '../../utils/fishing';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare, getRodBuckets } from '../../utils/spawnFood';
import { Choice } from '../Choices';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';

interface BaitViewProps {
  data: FishingData;
  spawns: SpawnFoodData;
  selection: FishingSelection;
  onChange: (selection: FishingSelection) => void;
  lang: Language;
  t: Translations;
}

const WISH_LOOKS: Record<BaitGroup, [LucideIcon, string]> = {
  rarity: [Gem, 'text-fuchsia-300'],
  bite: [Timer, 'text-orange-300'],
  shiny: [Star, 'text-yellow-300'],
  type: [Shapes, 'text-emerald-300'],
  egg: [Egg, 'text-orange-200'],
  ev: [Dumbbell, 'text-red-300'],
  iv: [ChartNoAxesColumn, 'text-sky-300'],
  nature: [Smile, 'text-pink-300'],
  other: [Ellipsis, 'text-slate-300'],
};
const wishIcon = (group: BaitGroup, active: boolean) => {
  const [Icon, color] = WISH_LOOKS[group];
  return <Icon aria-hidden className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />;
};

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
      <Panel as="section" aria-labelledby="fishing-wish">
        <h2 id="fishing-wish" className="text-base font-bold text-white">
          {x.wish}
        </h2>
        <div role="group" aria-labelledby="fishing-wish" className="mt-2 grid grid-cols-3 gap-1.5 sm:gap-2 lg:grid-cols-9">
          {BAIT_GROUPS.map((g) => (
            <Choice key={g} active={g === group} accent="sky" onClick={() => onChange({ ...selection, bait: g === 'rarity' ? undefined : g })} className="flex flex-col items-center justify-center gap-1 px-1.5 py-2 text-center">
              {wishIcon(g, g === group)}
              {x.wishes[g]}
            </Choice>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-300">{x.howToUse}</p>
      </Panel>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getBaits(data, group).map(({ bait, effects, others }) => (
          <li key={bait.id}>
            <button
              type="button"
              onClick={() => openItem(bait.id)}
              className="flex h-full w-full items-start gap-3 rounded-2xl border-2 border-slate-700 bg-slate-800/60 p-3.5 text-left hover:border-amber-300 cursor-pointer"
            >
              <span className="shrink-0 rounded-xl bg-slate-950/60 p-1.5">
                <ItemIcon id={bait.id} className="h-12 w-12" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold leading-tight text-white">{bait.name}</span>
                {lang === 'th' && bait.th && <span className="block text-[13px] text-slate-300">{bait.th}</span>}
                {effects.map((e) => (
                  <span key={e.join()} className="mt-1 block text-base font-bold leading-snug text-sky-200">
                    {describe(e)}
                  </span>
                ))}
                {others.map((e) => (
                  <span key={e.join()} className="mt-0.5 block text-[13px] text-slate-200">
                    + {describe(e)}
                  </span>
                ))}
              </span>
              <PackageSearch aria-label={t.items.open} className="h-5 w-5 shrink-0 text-amber-200" />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
};
