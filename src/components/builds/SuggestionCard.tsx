import React from 'react';
import { ArrowLeftRight, Plus, ShieldCheck, Swords } from 'lucide-react';
import type { BattleData } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Suggestion } from '../../utils/teamAdvisor';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { FoeVerdicts } from './FoeVerdicts';
import { PartnerWarning } from './PartnerWarning';
import { HuntButton } from '../hunt/HuntButton';
import { TypeBadge } from '../TypeBadge';
import { TypeRow } from '../TypeRow';

interface SuggestionCardProps {
  suggestion: Suggestion;
  name: string;
  sprite: string;
  /** How to get it. */
  note: string;
  /** Without a team there is no gap to fill. */
  hasTeam: boolean;
  /** Name of the member it takes the place of. */
  replaces?: string;
  onAdd: () => void;
  battle: BattleData;
  t: Translations;
}

/** Foes named one by one; the row of pictures shows them all. */
const MAX_GAPS = 2;

/** A Pokémon to add: which gap of the team it fills, then how it does against every foe. */
export const SuggestionCard: React.FC<SuggestionCardProps> = ({ suggestion, name, sprite, note, hasTeam, replaces, onAdd, battle, t }) => {
  const b = t.builds;
  const addLabel = replaces ? b.replaceWith : b.addToTeam;
  const AddIcon = replaces ? ArrowLeftRight : Plus;
  const { entry, types, matchups, beats, resists, covers, special } = suggestion;
  const look = TYPE_LOOKS[types[0] ?? 'normal'];
  const Mark = look.icon;
  const wish = { dexId: entry.dex, form: entry.form.label };
  const gaps = hasTeam ? beats : [];
  return (
    <article className={`flex h-full flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-lg ${look.frame}`}>
      <header className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-3 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 opacity-15 ${look.mark}`} />
        <span className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <BigSprite src={sprite} className="h-20 w-20" />
        </span>
        <div className="relative min-w-0 flex-1">
          <h3 className="break-words text-lg font-extrabold leading-tight text-white">{name}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-xs font-semibold leading-snug text-slate-100">{note}</p>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-3 p-3">
        {matchups.length > 0 ? (
          <>
            {gaps.length > 0 && (
              <div className="rounded-xl bg-emerald-400/10 p-2.5">
                <p className="text-xs font-bold text-emerald-300">{b.fillsGap}</p>
                <ul className="mt-1 space-y-1">
                  {gaps.slice(0, MAX_GAPS).map((m) => (
                    <li key={m.foe.slot} className="flex items-start gap-2 text-sm leading-snug text-slate-200">
                      <Swords aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                      <span className="min-w-0">
                        {b.beatsWith(m.foe.mon.species, m.best && battle.moves[m.best.id].name)}
                        <PartnerWarning move={m.best?.id} foe={m.foe} t={t} />
                      </span>
                    </li>
                  ))}
                </ul>
                {gaps.length > MAX_GAPS && <p className="mt-1 text-sm font-semibold text-emerald-200">{b.moreGaps(gaps.length - MAX_GAPS)}</p>}
              </div>
            )}
            <div>
              <p className="mb-1.5 text-sm font-bold text-white">{b.reasonWins(matchups.filter((m) => m.verdict === 'good').length, matchups.length)}</p>
              <FoeVerdicts matchups={matchups} t={t} />
            </div>
          </>
        ) : resists.length || covers.length ? (
          <>
            {resists.length > 0 && <TypeRow title={b.resistsTitle} types={resists} t={t} />}
            {covers.length > 0 && <TypeRow title={b.coversTitle} types={covers} t={t} />}
          </>
        ) : (
          <p className="flex items-start gap-2 text-sm leading-snug text-slate-200">
            <ShieldCheck aria-hidden className="h-4.5 w-4.5 shrink-0 text-emerald-300" />
            {b.reasonStats}
          </p>
        )}

        <div className="mt-auto flex gap-2 pt-1">
          <button
            type="button"
            onClick={onAdd}
            aria-label={`${addLabel}: ${name}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-300 px-3 text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer"
          >
            <AddIcon aria-hidden className="h-4.5 w-4.5 shrink-0" strokeWidth={2.5} />
            {addLabel}
          </button>
          {!special && (
            <HuntButton wish={wish} name={name} className="px-3" t={t} />
          )}
        </div>
      </div>
    </article>
  );
};
