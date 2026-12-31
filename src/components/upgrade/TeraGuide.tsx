import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ALL_TYPES, getMatchupMultiplier } from '../../utils/typeEffectiveness';
import { TYPE_LOOKS } from '../cardLooks';
import { PageNotes } from '../PageNotes';
import { Panel } from '../Panel';
import { TypeRow } from '../TypeRow';

interface TeraGuideProps {
  /** The Tera type being looked at, if one is chosen. */
  type: PokemonType | 'stellar' | '';
  /** Usual types of the chosen Pokémon. */
  own?: PokemonType[];
  t: Translations;
}

/** What Terastallizing does to the power of moves and to weaknesses. */
export const TeraGuide: React.FC<TeraGuideProps> = ({ type, own, t }) => {
  const x = t.tera;
  const names = (types: PokemonType[]) => types.map((id) => t.typeNames[id]).join(' / ');
  const tera = type && type !== 'stellar' ? type : null;
  const rest = own?.filter((id) => id !== tera) ?? [];

  const rows: [label: string, before: string, after: string][] =
    type === 'stellar'
      ? [[own ? x.moves(names(own)) : x.ownMoves, '×1.5', '×2'], [x.otherMoves, '×1', '×1.2']]
      : own && tera
        ? [
            own.includes(tera) ? [x.moves(names([tera])), '×1.5', '×2'] : [x.moves(names([tera])), '×1', '×1.5'],
            ...(rest.length ? [[x.moves(names(rest)), '×1.5', '×1.5'] as [string, string, string]] : []),
          ]
        : [
            [x.hasType(tera ? names([tera]) : ''), '×1.5', '×2'],
            [x.lacksType(tera ? names([tera]) : ''), '×1', '×1.5'],
          ];
  const look = tera ? TYPE_LOOKS[tera] : null;

  return (
    <Panel as="section" raised border={look ? `border-2 ${look.frame}` : undefined}>
      <h2 className="text-lg font-extrabold text-white">{x.title}</h2>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-300">{x.lead}</p>

      <h3 className="mb-2 mt-4 text-sm font-bold text-white">{x.power}</h3>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {rows.map(([label, before, after]) => {
          const up = before !== after;
          return (
            <li key={label} className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${up ? 'bg-emerald-400/15' : 'bg-slate-800/80'}`}>
              <span className="min-w-0 text-sm font-semibold leading-snug text-slate-100">{label}</span>
              {up ? (
                <span className="flex shrink-0 items-center gap-1.5 tabular-nums">
                  <span className="text-sm font-semibold text-slate-300">{before}</span>
                  <ArrowRight aria-hidden className="h-4 w-4 text-emerald-300" />
                  <span className="text-2xl font-extrabold text-emerald-300">{after}</span>
                </span>
              ) : (
                <span className="shrink-0 text-sm font-semibold text-slate-300">
                  <span className="text-lg font-extrabold tabular-nums text-white">{after}</span> {x.same}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {type === 'stellar' && <p className="mt-2 text-sm leading-relaxed text-slate-300">{x.stellarOnce}</p>}

      <h3 className="mb-2 mt-4 text-sm font-bold text-white">{x.weakTitle}</h3>
      {tera ? (
        <TypeRow title={x.weakTo(names([tera]))} types={ALL_TYPES.filter((id) => getMatchupMultiplier(id, tera) > 1)} t={t} />
      ) : (
        <p className="text-sm leading-relaxed text-slate-200">{type === 'stellar' ? x.weakSame : x.weakOnly}</p>
      )}

      {type !== 'stellar' && (
        <p className="mt-4 rounded-xl bg-slate-950/50 px-4 py-3 text-sm leading-relaxed text-slate-200">
          <strong className="font-bold text-white">{x.pickTitle}</strong> {x.pick}
        </p>
      )}
      <PageNotes notes={x.notes} title={x.notesTitle} className="mt-3" t={t} />
    </Panel>
  );
};
