import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { BattleData, Language, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { applyForm, type Foe } from '../../utils/battleForms';
import { getThaiEffect } from '../../utils/battleTerms';
import type { FoeSummary } from '../../utils/counters';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';

interface FoeCardProps {
  foe: Foe;
  name: string;
  /** The trainer it belongs to. */
  owner?: string;
  summary: FoeSummary;
  battle: BattleData;
  lang: Language;
  t: Translations;
}

const Row: React.FC<{ title: string; color: string; children: React.ReactNode }> = ({ title, color, children }) => (
  <div>
    <h3 className={`mb-1.5 text-sm font-bold ${color}`}>{title}</h3>
    <div className="flex flex-wrap gap-1.5">{children}</div>
  </div>
);

/** The Pokémon to beat and what matters most about it: which types to use, which not, and what it hits with. */
export const FoeCard: React.FC<FoeCardProps> = ({ foe, name, owner, summary, battle, lang, t }) => {
  const x = t.counters;
  const mon = applyForm(foe.mon, foe.form);
  const look = TYPE_LOOKS[mon.types[0] ?? 'normal'];
  const Mark = look.icon;
  const badge = (type: PokemonType, times?: number) => (
    <TypeBadge key={type} type={type} label={times === 4 ? `${t.typeNames[type]} ×4` : t.typeNames[type]} size="md" />
  );
  const only = summary.abilities.includes('wonderguard');
  return (
    <article className={`overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${look.frame}`}>
      <header className={`relative flex items-center gap-4 overflow-hidden bg-gradient-to-r p-3 sm:p-4 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-8 -right-4 h-36 w-36 opacity-15 ${look.mark}`} />
        <div className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <BigSprite src={mon.sprite} className="h-24 w-24 sm:h-28 sm:w-28" />
        </div>
        <div className="relative min-w-0">
          {owner && <p className="text-sm font-bold text-slate-100">{owner}</p>}
          <h2 className="break-words text-xl font-extrabold leading-tight text-white sm:text-2xl">{name}</h2>
          <p className="mt-0.5 text-sm font-semibold text-slate-100">Lv. {mon.level}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {mon.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </div>
        </div>
      </header>
      <div className="grid gap-4 p-3 sm:grid-cols-3 sm:p-4">
        <Row title={x.useTypes} color="text-emerald-300">
          {summary.weak.length ? summary.weak.map(([type, times]) => badge(type, times)) : <span className="text-sm text-slate-300">{x.noWeakness}</span>}
        </Row>
        <Row title={x.avoidTypes} color="text-slate-300">
          {only ? <span className="text-sm text-slate-300">{x.everythingElse}</span> : summary.resists.length ? summary.resists.map(([type]) => badge(type)) : <span className="text-sm text-slate-300">{x.nothing}</span>}
        </Row>
        <Row title={x.itsAttacks} color="text-rose-300">
          {summary.attacks.length ? summary.attacks.map((type) => badge(type)) : <span className="text-sm text-slate-300">{x.nothing}</span>}
        </Row>
      </div>
      {summary.abilities.length > 0 && (
        <div className="mx-3 mb-3 rounded-xl border border-amber-300/50 bg-amber-300/10 p-3 sm:mx-4 sm:mb-4">
          <h3 className="flex items-center gap-2 text-sm font-bold text-amber-100">
            <ShieldAlert aria-hidden className="h-4.5 w-4.5 shrink-0 text-amber-300" />
            {x.watchAbility}
          </h3>
          <ul className="mt-1.5 space-y-1">
            {summary.abilities.map((id) => (
              <li key={id} className="text-sm leading-relaxed text-slate-200">
                <strong className="font-bold text-white">{battle.abilities[id]?.name ?? id}</strong> {(lang === 'th' && getThaiEffect('ability', id)) || battle.abilities[id]?.desc}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
};
