import React from 'react';
import { Fingerprint } from 'lucide-react';
import type { AbilitiesData, AbilityGoal, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { countOwners, countSlots, getWorldEffect } from '../../utils/abilities';
import { getThaiEffect } from '../../utils/battleTerms';
import { AreaCard } from '../AreaCard';
import { ABILITY_LOOKS, TYPE_LOOKS } from '../cardLooks';

interface AbilityCardProps {
  id: string;
  ability: AbilitiesData['abilities'][string];
  info: { name: string; desc: string };
  /** What it was searched for; gives the colour. */
  goal: AbilityGoal | '';
  /** Names it in Thai as well. */
  withThai: boolean;
  onClick: () => void;
  lang: Language;
  t: Translations;
}

/** An ability in the colour of what it is good for. */
export const AbilityCard: React.FC<AbilityCardProps> = ({ id, ability, info, goal, withThai, onClick, lang, t }) => {
  const x = t.abilitiesPage;
  const kind = goal || ability.goals?.[0];
  const look = kind ? ABILITY_LOOKS[kind] : { ...TYPE_LOOKS.steel, icon: Fingerprint };
  const counts = countSlots(ability.who);
  return (
    <AreaCard
      look={look}
      icon={look.icon}
      title={info.name}
      subtitle={[withThai && ability.th, ...(ability.goals ?? []).map((g) => x.goals[g])].filter(Boolean).join(' · ')}
      badge={getWorldEffect(id) && x.worldBadge}
      onClick={onClick}
    >
      <span className="line-clamp-3 text-sm leading-relaxed text-slate-200">{(lang === 'th' && getThaiEffect('ability', id)) || info.desc}</span>
      <span className="mt-auto flex flex-wrap items-center gap-1.5 text-[13px] font-bold tabular-nums">
        <span className="mr-1 text-base font-extrabold text-white">{x.owners(countOwners(ability.who))}</span>
        {counts.hidden > 0 && (
          <span className="rounded-md bg-orange-300 px-2 py-0.5 text-slate-950">
            {x.slots.hidden} {counts.hidden}
          </span>
        )}
        {counts.special > 0 && (
          <span className="rounded-md bg-violet-300 px-2 py-0.5 text-slate-950">
            {x.slots.special} {counts.special}
          </span>
        )}
      </span>
    </AreaCard>
  );
};
