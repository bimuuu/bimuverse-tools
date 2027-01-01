import React from 'react';
import { MapPin, Sparkles } from 'lucide-react';
import type { PokemonType, SpawnEntry, SpecialForm, SpecialFormEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBoosts, formatDelta } from '../../utils/battleForms';
import type { SpecialFormFilter } from '../../utils/specialForms';
import { getFusedOrigins } from '../../utils/fusions';
import { getFormText } from '../pokemon/FormPicker';
import { getBaseStatTotal } from '../../utils/statSummary';
import { PokemonCard } from '../pokemon/PokemonCard';
import { BADGE_STYLES } from './SpecialFormBadges';

interface SpecialFormCardProps {
  entry: SpawnEntry;
  special: SpecialFormEntry | null;
  onTypeClick: (type: PokemonType) => void;
  onOpenDetail: (dexId: number) => void;
  onViewSpawn: (name: string) => void;
  t: Translations;
}

const FormRow: React.FC<{ kind: SpecialFormFilter; label: string; detail: string; note?: string; children?: React.ReactNode }> = ({
  kind,
  label,
  detail,
  note,
  children,
}) => (
  <li className="flex items-center gap-2 text-xs">
    <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${BADGE_STYLES[kind]}`}>
      {label}
    </span>
    <span className="min-w-0 flex-1 text-slate-300">
      {detail}
      {note && <span className="block text-[12px] text-emerald-400">{note}</span>}
    </span>
    {children && <span className="shrink-0 font-mono font-bold text-slate-200">{children}</span>}
  </li>
);

export const SpecialFormCard: React.FC<SpecialFormCardProps> = ({
  entry,
  special,
  onTypeClick,
  onOpenDetail,
  onViewSpawn,
  t,
}) => {
  const renderStats = (form: SpecialForm) => {
    const from = form.base?.baseStats ?? entry.baseStats;
    if (!form.baseStats || !from) return null;
    const total = getBaseStatTotal(form.baseStats);
    return (
      <>
        {total} <span className="text-emerald-400">{formatDelta(total - getBaseStatTotal(from))}</span>
      </>
    );
  };

  return (
    <PokemonCard
      entry={entry}
      onTypeClick={onTypeClick}
      onOpenDetail={onOpenDetail}
      t={t}
      body={
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-2">
          <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-violet-400" />
            <span>{t.formsFilterLabel}</span>
          </div>
          {special ? (
            <ul className="flex flex-col gap-1.5">
              {special.forms.map((form) => (
                <FormRow
                  key={form.label}
                  kind={form.kind === 'gmax' ? 'gmax' : 'mega'}
                  label={form.label}
                  detail={form.gmaxMove?.name ?? form.item ?? (form.move ? t.requiresMove(form.move) : t.formNoTrigger)}
                  note={getFusedOrigins(entry.dexId, form.base?.label).length ? t.fusion.fromEither(getFusedOrigins(entry.dexId, form.base?.label).map(({ label }) => getFormText(label, t))) : undefined}
                >
                  {renderStats(form)}
                </FormRow>
              ))}
              {special.fusions?.map(({ label, total, item, partner }) => (
                <FormRow key={label} kind="fusion" label={getFormText(label, t)} detail={`${item.name} + ${partner.name}`}>
                  {total}
                  {entry.baseStats && <span className="text-emerald-400"> {formatDelta(total - getBaseStatTotal(entry.baseStats))}</span>}
                </FormRow>
              ))}
              {special.zMoves.map((z) => (
                <FormRow
                  key={z.item}
                  kind="zmove"
                  label="Z-Move"
                  detail={z.name}
                  note={z.boost && formatBoosts(z.boost, t)}
                >
                  {z.zPower !== undefined && (
                    <>
                      {z.power} → <span className="text-emerald-400">{z.zPower}</span>
                    </>
                  )}
                </FormRow>
              ))}
            </ul>
          ) : (
            <span className="text-xs italic text-slate-400">{t.formsNoneShort}</span>
          )}
        </div>
      }
      action={
        <button
          type="button"
          onClick={() => onViewSpawn(entry.name)}
          className="relative z-10 min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-emerald-300 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-200 cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5" />
          <span>{t.formsViewSpawn}</span>
        </button>
      }
    />
  );
};
