import React, { useState } from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import type { BaseStats, Language, PokemonType, SignatureZMove, SpawnEntry, SpecialFormEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBoosts, formatDelta } from '../../utils/battleForms';
import { formatBattleTermName } from '../../utils/battleTerms';
import { getBaseStatTotal } from '../../utils/statSummary';
import { getDefensiveWeaknesses } from '../../utils/typeEffectiveness';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { BattleTermTooltip } from '../trainer/BattleTermTooltip';

interface SpecialFormDetailProps {
  pokemon: SpawnEntry;
  special: SpecialFormEntry | null;
  onBack: () => void;
  onViewSpawn: () => void;
  onTypeClick: (type: PokemonType) => void;
  lang: Language;
  t: Translations;
}

const STATS: { key: keyof BaseStats; color: string }[] = [
  { key: 'hp', color: 'bg-emerald-500' },
  { key: 'atk', color: 'bg-orange-500' },
  { key: 'def', color: 'bg-amber-400' },
  { key: 'spa', color: 'bg-sky-400' },
  { key: 'spd', color: 'bg-teal-400' },
  { key: 'spe', color: 'bg-pink-400' },
];
const MAX_STAT = 220;

const deltaColor = (delta: number) => (delta > 0 ? 'text-emerald-400' : 'text-rose-400');

const Requirement: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
    <div className="text-[11px] text-slate-400">{label}</div>
    <div className="mt-0.5 text-sm font-semibold text-amber-200">{children}</div>
  </div>
);

const ZMoveRow: React.FC<{ z: SignatureZMove; t: Translations }> = ({ z, t }) => (
  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className="text-slate-300">{z.from}</span>
      <span className="text-slate-500" aria-hidden="true">→</span>
      <span className="font-bold text-amber-200">{z.name}</span>
      <TypeBadge type={z.type} label={t.typeNames[z.type]} />
    </div>
    <div className="mt-1.5 text-slate-300">
      {z.zPower !== undefined ? (
        <>
          {t.zPowerLabel}: <span className="font-mono">{z.power}</span> →{' '}
          <span className="font-mono font-bold text-emerald-400">
            {z.zPower} ({formatDelta(z.zPower - (z.power ?? 0))})
          </span>
        </>
      ) : z.boost ? (
        <span className="text-emerald-400">{formatBoosts(z.boost, t)}</span>
      ) : (
        <span className="text-emerald-400">{t.zFixedDamage}</span>
      )}
    </div>
    <div className="mt-1.5 text-xs text-slate-400">
      {t.requiresLabel}: <span className="font-semibold text-amber-200">{z.item}</span>
      {z.onlyForms && (
        <>
          {' '}· {t.onlyFormsLabel}: {z.onlyForms.join(', ')}
        </>
      )}
    </div>
  </div>
);

/** One Pokémon, one form at a time. Mount with a `key` per Pokémon so the selected form resets. */
export const SpecialFormDetail: React.FC<SpecialFormDetailProps> = ({
  pokemon,
  special,
  onBack,
  onViewSpawn,
  onTypeClick,
  lang,
  t,
}) => {
  const forms = special?.forms ?? [];
  const zMoves = special?.zMoves ?? [];
  // Open on the first special form: that is what people come here to see.
  const [selected, setSelected] = useState<string>(forms.length ? '0' : zMoves.length ? 'z' : 'normal');

  const form = forms[Number(selected)];
  const showZ = selected === 'z';
  const normalStats = pokemon.baseStats ?? null;
  const compareStats = form?.base?.baseStats ?? normalStats;
  const stats = form?.baseStats ?? normalStats;
  const types = form?.types ?? pokemon.types;
  const changed = Boolean(form?.baseStats);
  const bstDelta = stats && compareStats ? getBaseStatTotal(stats) - getBaseStatTotal(compareStats) : 0;
  const weaknesses = getDefensiveWeaknesses(types);

  const options = [
    { id: 'normal', label: t.normalForm },
    ...forms.map((f, idx) => ({ id: String(idx), label: f.label })),
    ...(zMoves.length ? [{ id: 'z', label: 'Z-Move' }] : []),
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.formsBack}
        </button>
        <button
          type="button"
          onClick={onViewSpawn}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50 hover:bg-emerald-500/15 cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5" />
          {t.formsViewSpawn}
        </button>
      </div>

      <article className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
        <div className="flex items-center gap-4">
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
            <PokemonSprite
              key={form?.sprite ?? pokemon.sprite}
              src={form?.sprite ?? pokemon.sprite}
              alt={pokemon.name}
              className="h-24 w-24"
            />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-500">#{String(pokemon.dexId).padStart(4, '0')}</div>
            <h2 className="text-xl font-extrabold text-white">{special?.name ?? pokemon.name}</h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {types.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
            </div>
          </div>
        </div>

        {special ? (
          <div role="group" aria-label={t.battleFormLabel} className="flex flex-wrap gap-2">
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={selected === o.id}
                onClick={() => setSelected(o.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                  selected === o.id
                    ? 'border-violet-500/70 bg-violet-500/20 text-violet-100'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-300">
            {t.formsNone}
          </p>
        )}

        {form && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Requirement label={t.requiresLabel}>
              {form.item ?? (form.move ? t.requiresMove(form.move) : 'Max Soup / Sweet Max Soup')}
            </Requirement>
            {form.gmaxMove && (
              <Requirement label={t.gmaxMoveLabel}>
                <span className="inline-flex flex-wrap items-center gap-2">
                  {form.gmaxMove.name}
                  <TypeBadge type={form.gmaxMove.type} label={t.typeNames[form.gmaxMove.type]} />
                </span>
              </Requirement>
            )}
            {changed && (
              <Requirement label={t.abilityLabel}>
                {form.ability ? (
                  <BattleTermTooltip kind="ability" name={form.ability} lang={lang}>
                    <span className="text-sky-200 underline decoration-dotted decoration-sky-400/40 underline-offset-2">
                      {formatBattleTermName('ability', form.ability)}
                    </span>
                  </BattleTermTooltip>
                ) : (
                  <span className="text-slate-300">{t.abilityUnchanged}</span>
                )}
              </Requirement>
            )}
          </div>
        )}

        {showZ && (
          <div className="flex flex-col gap-2">
            {zMoves.map((z) => (
              <ZMoveRow key={z.item} z={z} t={t} />
            ))}
          </div>
        )}

        {stats && (
          <div>
            <div className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm">
              <span className="font-semibold text-slate-300">{t.baseStatsLabel}</span>
              <span className="font-mono font-bold text-white">{getBaseStatTotal(stats)}</span>
              {bstDelta !== 0 && (
                <span className={`font-mono font-bold ${deltaColor(bstDelta)}`}>({formatDelta(bstDelta)})</span>
              )}
              {form?.base && <span className="text-xs text-slate-400">{t.comparedWith(form.base.label)}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              {STATS.map(({ key, color }) => {
                const delta = changed && compareStats ? stats[key] - compareStats[key] : 0;
                return (
                  <div key={key} className={`flex items-center gap-2 text-xs ${changed && !delta ? 'opacity-50' : ''}`}>
                    <span className="w-24 shrink-0 font-medium text-slate-300">{t.statLabels[key]}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${color}`}
                        style={{ width: `${Math.min(100, (stats[key] / MAX_STAT) * 100)}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-slate-100">{stats[key]}</span>
                    {changed && (
                      <span className={`w-9 text-right font-mono font-bold ${delta ? deltaColor(delta) : 'text-slate-500'}`}>
                        {delta ? formatDelta(delta) : '–'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            {form?.kind === 'gmax' && <p className="mt-2 text-xs text-emerald-400">{t.gmaxHpNote}</p>}
            {showZ && <p className="mt-2 text-xs text-slate-400">{t.zMoveNote}</p>}
          </div>
        )}

        {weaknesses.length > 0 && (
          <div>
            <div className="mb-1.5 text-sm font-semibold text-rose-300">{t.weakToLabel}</div>
            <div className="flex flex-wrap gap-1.5">
              {weaknesses.map((w) => (
                <TypeBadge
                  key={w.type}
                  type={w.type}
                  label={t.typeNames[w.type]}
                  multiplier={w.multiplier}
                  onClick={onTypeClick}
                  title={t.clickTypeHint}
                />
              ))}
            </div>
          </div>
        )}

        <details className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm">
          <summary className="cursor-pointer font-semibold text-slate-300">{t.formsGeneralTitle}</summary>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-xs leading-relaxed text-slate-400">
            {t.formsGeneralItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </article>
    </div>
  );
};
