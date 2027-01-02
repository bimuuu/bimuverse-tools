import React, { useContext } from 'react';
import { Compass, Gift, Swords, Users } from 'lucide-react';
import type { AlphasData, Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getTypeChance, getTypeRewards, type AlphaEntry } from '../../utils/alphas';
import { OpenCountersContext, OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';
import { PokemonWindowHeader } from '../pokemon/PokemonWindowHeader';
import { PokemonSprite } from '../TypeBadge';
import { AlphaSpots } from './AlphaSpots';
import { RewardList } from './RewardList';

interface AlphaDetailProps {
  alpha: AlphaEntry;
  data: AlphasData;
  spawns: SpawnEntry[];
  onOpenSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

/** One Alpha: where it leads a herd, who comes with it and what its types give. */
export const AlphaDetail: React.FC<AlphaDetailProps> = ({ alpha: { row, entry, name, sprite }, data, spawns, onOpenSpawn, lang, t }) => {
  const x = t.alphas;
  const openCounters = useContext(OpenCountersContext);
  const openItem = useContext(OpenItemContext);
  const mates = row.mates.flatMap((dex) => spawns.find((s) => s.dexId === dex) ?? []);
  return (
    <article className="flex flex-col gap-4">
      <PokemonWindowHeader name={name} sprite={sprite} types={row.types} starId={row.dex} t={t}>
        <span className="mt-2 inline-flex rounded-md bg-violet-300 px-2 py-0.5 text-xs font-extrabold text-slate-950">Alpha</span>
      </PokemonWindowHeader>

      <button
        type="button"
        onClick={() => openCounters({ dexId: row.dex, alpha: true, ...(row.label && { form: row.label }) })}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 text-base font-extrabold text-slate-950 hover:bg-violet-200 cursor-pointer"
      >
        <Swords aria-hidden className="h-5 w-5" />
        {x.toCounters}
      </button>

      <AlphaSpots spots={row.spots} data={data} lang={lang} t={t} />

      <Panel as="section">
        <h3 className="flex items-center gap-2 text-base font-bold text-white">
          <Users aria-hidden className="h-5 w-5 text-sky-300" />
          {x.herdTitle}
        </h3>
        <ul className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {(mates.length ? mates : [entry]).map((mate) => (
            <li key={mate.id} className="flex min-w-0 flex-col items-center rounded-xl bg-slate-800/80 px-1 py-2 text-center">
              <PokemonSprite src={mates.length ? mate.sprite : sprite} alt="" className="h-16 w-16" />
              <span className="w-full break-words text-xs font-bold leading-tight text-white">{mates.length ? mate.name : name}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel as="section" border="border-2 border-amber-300/50">
        <h3 className="flex items-center gap-2 text-base font-bold text-white">
          <Gift aria-hidden className="h-5 w-5 text-amber-300" />
          {x.beatTitle}
        </h3>
        <p className="mb-2.5 mt-0.5 text-sm text-slate-300">{x.beatHint}</p>
        <div className="grid gap-2">
          {row.types.map((type) => (
            <RewardList key={type} rewards={getTypeRewards(data, type, 0).map(([id, chance]) => [id, getTypeChance(chance, row.types.length), 1, 1])} data={data} />
          ))}
        </div>
        {row.held?.length === 1 && (
          <button type="button" onClick={() => openItem(row.held![0])} className="mt-2.5 flex min-h-11 w-full items-center gap-2 rounded-xl bg-slate-950/60 px-3 text-left text-sm text-slate-200 hover:bg-slate-800 cursor-pointer">
            <ItemIcon id={row.held[0]} className="h-7 w-7" />
            <span>
              {x.holds} <strong className="text-white">{data.items[row.held[0]].name}</strong>
            </span>
          </button>
        )}
      </Panel>

      <button type="button" onClick={() => onOpenSpawn(entry.name)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 text-sm font-semibold text-white hover:border-slate-400 hover:bg-slate-700 cursor-pointer">
        <Compass aria-hidden className="h-4 w-4 text-emerald-300" />
        {x.toSpawns}
      </button>
    </article>
  );
};
