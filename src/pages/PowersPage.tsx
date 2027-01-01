import React from 'react';
import { ArrowRight, Gem, List, type LucideIcon } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { useFilter } from '../utils/pageFilters';
import { POWERS, type PowerId } from '../utils/powers';
import type { SpecialFormFilter } from '../utils/specialForms';
import type { TeamMember } from '../utils/team';
import { ItemIcon } from '../components/items/ItemIcon';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { POWER_LOOKS } from '../components/powers/powerLooks';
import { PowerSteps } from '../components/powers/PowerSteps';
import { PowerTeam } from '../components/powers/PowerTeam';

interface PowersPageProps {
  spawns: SpawnEntry[];
  team: TeamMember[];
  onEditTeam: () => void;
  /** Lists the Pokémon with such a form. */
  onOpenForms: (kind: SpecialFormFilter) => void;
  /** Opens what Tera changes and how to change the type. */
  onOpenTera: () => void;
  lang: Language;
  t: Translations;
}

const FORM_KINDS: Record<Exclude<PowerId, 'tera'>, SpecialFormFilter> = { mega: 'mega', dynamax: 'gmax', zmove: 'zmove' };

export const PowersPage: React.FC<PowersPageProps> = ({ spawns, team, onEditTeam, onOpenForms, onOpenTera, lang, t }) => {
  const x = t.powers;
  const [chosen, setPower] = useFilter('powers', 'power', POWERS);
  const power: PowerId = chosen || 'mega';
  const text = x.powers[power];

  const link = (Icon: LucideIcon, label: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="flex min-h-14 items-center gap-3 rounded-xl border border-slate-700 bg-slate-900/75 px-4 py-2 text-left text-sm font-semibold text-slate-200 hover:border-amber-300/70 hover:text-white cursor-pointer">
      <Icon aria-hidden className="h-5 w-5 shrink-0 text-amber-300" />
      <span className="min-w-0 flex-1">{label}</span>
      <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
    </button>
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <div role="group" aria-label={x.pick} className="grid auto-rows-fr grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-4">
        {POWERS.map((id) => {
          const { picture, frame, band, mark, icon: Icon } = POWER_LOOKS[id];
          const active = power === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setPower(id === 'mega' ? '' : id)}
              className={`card-lift relative flex min-w-0 flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 text-center shadow-lg cursor-pointer ${active ? 'border-white ring-2 ring-white' : `${frame} opacity-60 hover:opacity-100`}`}
            >
              <span className={`relative flex w-full justify-center overflow-hidden bg-gradient-to-b px-2 py-3 sm:py-4 ${band}`}>
                <Icon aria-hidden className={`absolute -bottom-4 -right-3 h-20 w-20 opacity-15 ${mark}`} />
                <ItemIcon id={picture} className="card-picture relative h-12 w-12 sm:h-16 sm:w-16" />
              </span>
              <span className="flex w-full flex-1 flex-col items-center justify-center px-1 py-2.5 sm:px-3">
                <span className="text-sm font-extrabold leading-tight text-white sm:text-lg">{x.powers[id].name}</span>
                <span className="mt-1 hidden text-sm leading-snug text-slate-300 sm:block">{x.powers[id].short}</span>
              </span>
            </button>
          );
        })}
      </div>

      <dl className="mt-4 grid gap-2 sm:grid-cols-3 sm:gap-4">
        {text.facts.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-slate-800/70 px-4 py-3">
            <dt className="text-xs font-semibold text-slate-300">{label}</dt>
            <dd className="mt-0.5 text-base font-extrabold leading-snug text-white">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mb-3 mt-6 text-lg font-extrabold text-white">{x.stepsTitle}</h2>
      <PowerSteps power={power} lang={lang} t={t} />

      <h2 className="mt-8 text-lg font-extrabold text-white">{x.teamTitle}</h2>
      <p className="mb-3 mt-0.5 text-sm text-slate-300">{text.team}</p>
      <PowerTeam power={power} spawns={spawns} team={team} onEditTeam={onEditTeam} t={t} />

      <div className="mt-6 grid">{power === 'tera' ? link(Gem, text.list, onOpenTera) : link(List, text.list, () => onOpenForms(FORM_KINDS[power]))}</div>
      <PageNotes notes={[...text.notes, ...x.notes]} className="mt-6" t={t} />
    </section>
  );
};
