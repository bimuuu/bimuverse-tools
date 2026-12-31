import React, { useEffect, useRef } from 'react';
import { Dumbbell } from 'lucide-react';
import type { BattleData, PokemonDetailForm } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName } from '../../utils/battleTerms';
import { STATS } from '../../utils/breeding';
import type { Build } from '../../utils/buildAdvisor';
import { NATURES } from '../../utils/damage';
import { getAbilityWish, getUpgrade, NO_CHOICE, NO_TERA_CHANGE, type UpgradeChoice, type UpgradeGoal } from '../../utils/upgrade';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';
import { GOAL_LOOKS } from '../upgrade/goalLooks';

interface MatchSetProps {
  build: Build;
  dexId: number;
  /** The form outside battle; abilities are left out for one that only exists in battle. */
  form: PokemonDetailForm | null;
  battle: BattleData;
  onUpgrade: (choice: Partial<UpgradeChoice>) => void;
  onTrain: () => void;
  /** Coming back from the Upgrade page: show this box again. */
  returning: boolean;
  onReturned: () => void;
  t: Translations;
}

const COLUMNS: Record<number, string> = { 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 5: 'sm:grid-cols-5' };

/** For a Pokémon the player already has: what differs from the set, and how to change it. */
export const MatchSet: React.FC<MatchSetProps> = ({ build, dexId, form, battle, onUpgrade, onTrain, returning, onReturned, t }) => {
  const boxRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!returning) return;
    boxRef.current?.scrollIntoView({ block: 'center' });
    onReturned();
  }, [returning, onReturned]);

  const nature = NATURES[build.nature.toLowerCase()];
  const wish = form && build.ability && getAbilityWish(form, build.ability.id);

  const tile = (id: string, look: CardLook, picture: React.ReactNode, label: string, value: string, onClick: () => void) => (
    <button
      key={id}
      type="button"
      onClick={onClick}
      className={`card-lift flex min-w-0 flex-col overflow-hidden rounded-xl border-2 bg-slate-900 text-center cursor-pointer max-sm:last:odd:col-span-2 ${look.frame}`}
    >
      <span className={`flex w-full justify-center bg-gradient-to-b py-2.5 ${look.band}`}>{picture}</span>
      <span className="flex w-full flex-1 flex-col items-center px-1.5 py-2">
        <span className="text-xs text-slate-300">{label}</span>
        <span className="text-sm font-bold leading-tight text-white">{value}</span>
      </span>
    </button>
  );
  const goal = (id: UpgradeGoal, value: string, choice: Partial<UpgradeChoice>) => {
    const item = getUpgrade({ ...NO_CHOICE, goal: id, ...choice })?.item ?? GOAL_LOOKS[id].picture;
    return tile(id, GOAL_LOOKS[id], <ItemIcon id={item} className="card-picture h-11 w-11" />, t.upgrade.goals[id][0], value, () => onUpgrade({ goal: id, ...choice }));
  };

  const tiles = [
    goal('nature', build.nature, nature.up ? { up: nature.up, down: nature.down } : { up: 'none' }),
    goal('iv', t.builds.fixIv, {}),
    wish != null && goal('ability', battle.abilities[build.ability!.id]?.name ?? formatBattleTermName('ability', build.ability!.id), { wish }),
    build.tera && !NO_TERA_CHANGE.includes(dexId) && goal('tera', t.typeNames[build.tera], { type: build.tera }),
    tile(
      'ev',
      TYPE_LOOKS.ghost,
      <Dumbbell aria-hidden className="card-picture h-11 w-11 p-1 text-white" />,
      'EV',
      STATS.filter((s) => (build.evs[s] ?? 0) > 100).map((s) => t.statLabels[s]).join(' + '),
      onTrain,
    ),
  ].filter(Boolean);

  return (
    <section ref={boxRef} className="rounded-2xl border-2 border-emerald-400/50 bg-emerald-500/10 p-3 sm:p-4 lg:col-span-2">
      <h3 className="text-base font-extrabold text-white">{t.builds.fixTitle}</h3>
      <p className="mb-3 mt-0.5 text-sm text-slate-200">{t.builds.fixNote}</p>
      <div className={`grid auto-rows-fr grid-cols-2 gap-2 ${COLUMNS[tiles.length]}`}>{tiles}</div>
    </section>
  );
};
