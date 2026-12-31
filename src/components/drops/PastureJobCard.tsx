import React from 'react';
import { Tractor } from 'lucide-react';
import type { DropsData, Language, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import { formatChance, type JobGroup } from '../../utils/drops';
import { ItemIcon } from '../items/ItemIcon';
import { TypeBadge } from '../TypeBadge';
import { AREA_LOOKS, TYPE_LOOKS } from '../cardLooks';

/** One thing a Pokémon can do in a pasture: what, who, how often. */
export const PastureJobCard: React.FC<{
  group: JobGroup;
  data: DropsData;
  onTypeClick: (type: PokemonType) => void;
  lang: Language;
  t: Translations;
}> = ({ group: { text, jobs }, data, onTypeClick, lang, t }) => {
  const { needs, inWater } = jobs[0];
  const look = needs.types ? TYPE_LOOKS[needs.types[0]] : { ...AREA_LOOKS.plains, icon: Tractor };
  const Icon = look.icon;
  const cooldown = Math.max(...jobs.map((j) => j.cooldown ?? 0));
  const loot = jobs.flatMap((j) => j.loot ?? []);
  const names =
    needs.moves?.map((m) => formatBattleTermName('move', m)) ??
    needs.abilities?.map((a) => formatBattleTermName('ability', a)) ??
    needs.species?.map((s) => s[0].toUpperCase() + s.slice(1));
  const label = needs.moves ? t.drops.needsMove(needs.moves.length) : needs.abilities ? t.drops.needsAbility : needs.species ? t.drops.needsSpecies : t.drops.needsType;

  return (
    <article className={`flex flex-col gap-2 overflow-hidden rounded-2xl border-2 bg-slate-900 p-3 text-sm shadow-lg ${look.frame}`}>
      <h3 className={`relative -mx-3 -mt-3 mb-1 flex min-h-14 items-center gap-2.5 overflow-hidden bg-gradient-to-r px-3 py-2 text-base font-extrabold leading-tight text-white ${look.band}`}>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-950 ${look.tile}`}>
          <Icon className="h-5 w-5" />
        </span>
        {text.text[lang].name}
      </h3>
      {/* Room for two lines, so the rows below line up across cards. */}
      <p className="min-h-[2lh] leading-relaxed text-slate-300">{text.text[lang].does}</p>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-slate-800/70 pt-2.5 text-xs">
        <span className="text-slate-400">{label}</span>
        {needs.types?.map((type) => (
          <TypeBadge key={type} type={type} label={t.typeNames[type]} onClick={onTypeClick} title={t.clickTypeHint} />
        ))}
        {names && <span className="font-semibold text-amber-200">{names.join(', ')}</span>}
      </div>
      <p className="text-xs text-slate-400">
        {[cooldown > 0 ? t.drops.every(cooldown) : t.drops.noWait, inWater && t.drops.inWater].filter(Boolean).join(' · ')}
      </p>
      {loot.length > 1 && (
        <details className="text-xs">
          <summary className="cursor-pointer font-semibold text-lime-300">{t.drops.lootList(loot.length)}</summary>
          <ul className="mt-2 flex flex-col gap-1">
            {loot.map(([id, chance]) => (
              <li key={id} className="flex items-center justify-between gap-3 text-slate-300">
                <span className="flex min-w-0 items-center gap-2">
                  <ItemIcon id={id} className="h-6 w-6" />
                  {data.items[id].name}
                </span>
                <span className="font-mono text-slate-200">{formatChance(chance)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
};
