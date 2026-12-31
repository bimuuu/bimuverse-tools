import React from 'react';
import { Dumbbell } from 'lucide-react';
import type { BattleData, PokemonDetailForm } from '../../types';
import type { Translations } from '../../i18n/translations';
import { STATS } from '../../utils/breeding';
import type { Build } from '../../utils/buildAdvisor';
import { getSetChoices } from '../../utils/setChoices';
import { getUpgrade, NO_CHOICE, type UpgradeChoice, type UpgradeGoal } from '../../utils/upgrade';
import { TYPE_LOOKS, type CardLook } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';
import { GOAL_LOOKS, getWantedValue } from '../upgrade/goalLooks';

interface MatchSetProps {
  build: Build;
  dexId: number;
  /** The form outside battle; abilities are left out for one that only exists in battle. */
  form: PokemonDetailForm | null;
  battle: BattleData;
  onUpgrade: (choice: Partial<UpgradeChoice>) => void;
  onTrain: () => void;
  t: Translations;
}

const COLUMNS: Record<number, string> = { 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 5: 'sm:grid-cols-5' };

/** For a Pokémon the player already has: what differs from the set, and how to change it. */
export const MatchSet: React.FC<MatchSetProps> = ({ build, dexId, form, battle, onUpgrade, onTrain, t }) => {
  const choices = getSetChoices(build, dexId, form);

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
  const goal = (id: UpgradeGoal) => {
    const choice = choices[id] && { goal: id, ...choices[id] };
    if (!choice) return null;
    const item = getUpgrade({ ...NO_CHOICE, ...choice })?.item ?? GOAL_LOOKS[id].picture;
    return tile(id, GOAL_LOOKS[id], <ItemIcon id={item} className="card-picture h-11 w-11" />, t.upgrade.goals[id][0], getWantedValue(id, build, battle, t)!, () => onUpgrade(choice));
  };

  const tiles = [
    ...(['nature', 'iv', 'ability', 'tera'] as const).map(goal),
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
    <section className="rounded-2xl border-2 border-emerald-400/50 bg-emerald-500/10 p-3 sm:p-4 lg:col-span-2">
      <h3 className="text-base font-extrabold text-white">{t.builds.fixTitle}</h3>
      <p className="mb-3 mt-0.5 text-sm text-slate-200">{t.builds.fixNote}</p>
      <div className={`grid auto-rows-fr grid-cols-2 gap-2 ${COLUMNS[tiles.length]}`}>{tiles}</div>
    </section>
  );
};
