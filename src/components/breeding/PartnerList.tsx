import React, { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import type { BattleData, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import type { BreedingPlan, Partner } from '../../utils/breeding';
import { BigSprite } from '../BigSprite';
import { MoreButton } from '../MoreButton';
import { Panel } from '../Panel';

interface PartnerListProps {
  plan: BreedingPlan;
  /** In order of use. */
  partners: Partner[];
  battle: BattleData;
  byDex: Map<number, SpawnEntry>;
  nameOf: (dexId: number, form?: string) => string;
  onOpenSpawn: (name: string) => void;
  t: Translations;
}

const FIRST = 6;
const MORE = 24;

export const PartnerList: React.FC<PartnerListProps> = ({ plan, partners, battle, byDex, nameOf, onOpenSpawn, t }) => {
  const b = t.breeding;
  const [shown, setShown] = useState(FIRST);
  useEffect(() => setShown(FIRST), [plan]);
  const groupName = (g: string) => formatBattleTermName('item', g);
  if (plan.dittoOnly) return null;

  return (
    <Panel as="section">
      <h2 className="text-lg font-bold text-white">{b.partnersTitle}</h2>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-300">
        {b.partnersHint(plan.groups.map(groupName).join(', '))}
        {plan.sameLine && ` ${b.partnersSame(nameOf(plan.entry.dex, plan.entry.form.label))}`}
      </p>
      {partners.length > 0 && (
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {partners.slice(0, shown).map(({ entry, groups, passes }) => {
            const name = nameOf(entry.dex, entry.form.label);
            const from = entry.source !== entry.dex ? nameOf(entry.source) : null;
            return (
              <li key={entry.dex}>
                <button
                  type="button"
                  onClick={() => onOpenSpawn(byDex.get(entry.source)!.name)}
                  className={`group flex h-full min-h-16 w-full items-center gap-2.5 rounded-xl border-2 p-2 pr-3 text-left cursor-pointer hover:border-orange-300 ${
                    passes.length ? 'border-orange-300/70 bg-orange-300/10' : 'border-slate-700 bg-slate-800/60'
                  }`}
                >
                  <BigSprite src={entry.form.sprite ?? byDex.get(entry.dex)?.sprite ?? ''} className="h-14 w-14 shrink-0" />
                  <span className="min-w-0 flex-1 text-[13px] leading-snug text-slate-300">
                    <span className="block text-base font-bold text-white">{name}</span>
                    <span className="block">
                      {from ? t.builds.foundAs(from, t.rarityLabel(entry.rarity)) : t.rarityLabel(entry.rarity)} · {groups.map(groupName).join(', ')}
                    </span>
                    {passes.map(({ move, way }) => (
                      <span key={move} className="block font-semibold text-orange-200">
                        {battle.moves[move]?.name ?? move} ({way.source === 'level' ? t.moveLevel(way.level!) : t.moveSources[way.source]})
                      </span>
                    ))}
                  </span>
                  <MapPin className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-orange-300" aria-label={b.seeSpawn} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <MoreButton left={partners.length - shown} onClick={() => setShown((n) => n + MORE)} accent="orange" className="mt-3" t={t} />
    </Panel>
  );
};
