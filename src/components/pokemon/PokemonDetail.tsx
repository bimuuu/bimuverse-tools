import React, { useContext, useState } from 'react';
import { ChevronRight, Utensils, Wand2, Route, Star, Target } from 'lucide-react';
import { OpenAbilityContext, OpenCatchingContext } from '../../utils/openItem';
import type {
  BaseStats,
  BattleData,
  Language,
  PokemonDetailForm,
  PokemonType,
  SpawnEntry,
  SpecialFormEntry,
} from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatDelta } from '../../utils/battleForms';
import { formatBattleTermName, getThaiEffect } from '../../utils/battleTerms';
import { getDropTables, getJobsFor } from '../../utils/drops';
import { useBattleData, useDrops, usePokemonDetails } from '../../utils/pokemonDetails';
import { getTransforms } from '../../utils/specialForms';
import { getBaseStatTotal, getStatRange } from '../../utils/statSummary';
import { getDefensiveMatchupTiers } from '../../utils/typeEffectiveness';
import { hasLegendaryGuide } from '../../utils/legendary';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { DropTables, PastureNotes } from '../drops/DropTables';
import { PastureJobCard } from '../drops/PastureJobCard';
import { PokemonMoves } from './PokemonMoves';
import { ZMoveRow } from './ZMoveRow';

const TABS = ['stats', 'moves', 'drops'] as const;
export type DetailTab = (typeof TABS)[number];

interface PokemonDetailProps {
  pokemon: SpawnEntry;
  special: SpecialFormEntry | null;
  /** Open on the first special form instead of the normal one. */
  startOnSpecial?: boolean;
  startTab?: DetailTab;
  /** Form to open on, by label. */
  startForm?: string;
  onTypeClick: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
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
const LEVELS = [50, 100] as const;
/** More variants than this (e.g. Arceus' 18 types) go in a dropdown. */
const MAX_VARIANT_BUTTONS = 6;

const deltaColor = (delta: number) => (delta > 0 ? 'text-emerald-400' : 'text-rose-400');
const optionClass = (active: boolean) =>
  `min-h-9 rounded-lg border px-3 text-sm font-semibold transition-colors cursor-pointer ${
    active
      ? 'border-violet-500/70 bg-violet-500/20 text-violet-100'
      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
  }`;

const Requirement: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
    <div className="text-[12px] text-slate-400">{label}</div>
    <div className="mt-0.5 text-sm font-semibold text-amber-200">{children}</div>
  </div>
);

const AbilityRow: React.FC<{
  id: string;
  hidden?: boolean;
  battleData: BattleData | null;
  lang: Language;
  t: Translations;
}> = ({ id, hidden, battleData, lang, t }) => {
  const info = battleData?.abilities[id];
  const openAbility = useContext(OpenAbilityContext);
  return (
    <button type="button" onClick={() => openAbility(id)} className="rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-2 text-left hover:border-orange-300/70 hover:bg-slate-800/60 cursor-pointer">
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-sky-200">
        {info?.name ?? formatBattleTermName('ability', id)}
        {hidden && (
          <span className="rounded border border-slate-600 px-1.5 text-[12px] font-semibold text-slate-300">
            {t.hiddenAbility}
          </span>
        )}
        <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-400" />
      </div>
      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
        {(lang === 'th' && getThaiEffect('ability', id)) || info?.desc}
      </p>
    </button>
  );
};

/**
 * One Pokémon, one form at a time, with stats and moves on separate tabs. Mount with a `key`
 * per Pokémon so the selection resets. Shows what the page already knows while details load.
 */
export const PokemonDetail: React.FC<PokemonDetailProps> = ({
  pokemon,
  special,
  startOnSpecial = false,
  startTab = 'stats',
  startForm,
  onTypeClick,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  lang,
  t,
}) => {
  const { data: details, failed, retry } = usePokemonDetails(pokemon.dexId ?? 0);
  const openCatching = useContext(OpenCatchingContext);
  const battle = useBattleData();
  const specialForms = special?.forms ?? [];
  const zMoves = special?.zMoves ?? [];
  const [tab, setTab] = useState<DetailTab>(startTab);
  const drops = useDrops(tab === 'drops');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>(50);
  // "v0" = normal form, "v1"… = other variants, "s0"… = special forms, "z" = signature Z-Move
  const [chosen, setSelected] = useState<string | null>(null);
  const startIndex = startForm ? details?.forms.findIndex((f) => f.label === startForm) ?? 0 : 0;
  const selected =
    chosen ??
    (startOnSpecial && specialForms.length ? 's0' : startOnSpecial && zMoves.length ? 'z' : `v${Math.max(0, startIndex)}`);

  const variants: PokemonDetailForm[] = details?.forms ?? [
    { types: pokemon.types, baseStats: pokemon.baseStats ?? null, abilities: [], hidden: [], learnset: 0 },
  ];
  const form = selected.startsWith('s') ? specialForms[Number(selected.slice(1))] : undefined;
  const showZ = selected === 'z';
  // The variant being shown, or the one a special form transforms from, e.g. "Gigantamax (Rapid Strike)".
  const originLabel = form?.base?.label ?? form?.label.match(/\((.+)\)/)?.[1];
  const variantIndex = selected.startsWith('v')
    ? Number(selected.slice(1))
    : Math.max(0, variants.findIndex((v) => v.label && v.label.replace(/-/g, ' ') === originLabel?.replace(/-/g, ' ')));
  const variant = variants[variantIndex] ?? variants[0];

  const stats = form?.baseStats ?? variant.baseStats;
  const compareStats = form ? form.base?.baseStats ?? variant.baseStats : variants[0].baseStats;
  const types = form?.types ?? variant.types;
  const changed = Boolean(stats && compareStats && STATS.some(({ key }) => stats[key] !== compareStats[key]));
  const bstDelta = stats && compareStats ? getBaseStatTotal(stats) - getBaseStatTotal(compareStats) : 0;
  const sprite = form?.sprite ?? variant.sprite ?? pokemon.sprite;
  const learnset = details?.learnsets[variant.learnset];
  const moveCount = learnset
    ? new Set([...learnset.level.map(([, id]) => id), ...Object.entries(learnset).flatMap(([k, v]) => (k === 'level' ? [] : (v as string[])))]).size
    : null;

  const tiers = getDefensiveMatchupTiers(types);
  const matchups = [
    { label: t.tierQuadWeak, list: tiers.quadWeak, color: 'text-rose-300' },
    { label: t.tierWeak, list: tiers.weak, color: 'text-rose-300' },
    { label: t.tierResist, list: tiers.resist, color: 'text-emerald-300' },
    { label: t.tierQuadResist, list: tiers.quadResist, color: 'text-emerald-300' },
    { label: t.tierImmune, list: tiers.immune, color: 'text-sky-300' },
  ].filter((m) => m.list.length > 0);

  const specialOptions = [
    ...specialForms.map((f, idx) => ({ id: `s${idx}`, label: f.label })),
    ...(zMoves.length ? [{ id: 'z', label: 'Z-Move' }] : []),
  ];
  const variantLabel = (v: PokemonDetailForm) => v.label?.replace(/-/g, ' ') ?? t.normalForm;
  const variantsInDropdown = variants.length > MAX_VARIANT_BUTTONS;
  const loadError = (onRetry: () => void) => (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
      {t.detailsFailed}
      <button type="button" onClick={onRetry} className="min-h-10 sm:min-h-0 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer">
        {t.retry}
      </button>
    </div>
  );

  return (
    <article className="flex flex-col gap-4">
      <div className="flex items-center gap-4 pr-12">
        <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          <PokemonSprite key={sprite} src={sprite} alt={pokemon.name} className="h-24 w-24" />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-400">#{String(pokemon.dexId).padStart(4, '0')}</div>
          <h2 className="text-xl font-extrabold text-white">{special?.name ?? pokemon.name}</h2>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {types.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
          </div>
          {pokemon.dexId && (
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenBuilds(pokemon.dexId!, form && getTransforms(special).includes(form) ? form.label : variant.label)}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-teal-500/50 bg-teal-500/15 px-2.5 text-xs font-semibold text-teal-100 hover:bg-teal-500/25 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                {t.builds.open}
              </button>
              <button
                type="button"
                onClick={() => openCatching(pokemon.dexId!, variant.label)}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-red-400/50 bg-red-400/15 px-2.5 text-xs font-semibold text-red-100 hover:bg-red-400/25 cursor-pointer"
              >
                <Target className="h-3.5 w-3.5" />
                {t.catching.open}
              </button>
              <button
                type="button"
                onClick={() => onOpenFood(pokemon.dexId!, variant.label)}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-pink-400/50 bg-pink-400/15 px-2.5 text-xs font-semibold text-pink-100 hover:bg-pink-400/25 cursor-pointer"
              >
                <Utensils className="h-3.5 w-3.5" />
                {t.food.open}
              </button>
              <button
                type="button"
                onClick={() => onOpenShiny(pokemon.dexId!)}
                className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-yellow-300/50 bg-yellow-300/15 px-2.5 text-xs font-semibold text-yellow-100 hover:bg-yellow-300/25 cursor-pointer"
              >
                <Star className="h-3.5 w-3.5" />
                {t.shiny.open}
              </button>
              {hasLegendaryGuide(pokemon) && (
                <button
                  type="button"
                  onClick={() => onOpenLegendary(pokemon.dexId!)}
                  className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-fuchsia-400/50 bg-fuchsia-400/15 px-2.5 text-xs font-semibold text-fuchsia-100 hover:bg-fuchsia-400/25 cursor-pointer"
                >
                  <Route className="h-3.5 w-3.5" />
                  {t.legendary.open}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {(variants.length > 1 || specialOptions.length > 0) && (
        <div role="group" aria-label={t.battleFormLabel} className="flex flex-wrap gap-2">
          {variantsInDropdown ? (
            <select
              value={selected.startsWith('v') ? selected : ''}
              onChange={(e) => setSelected(e.target.value)}
              aria-label={t.battleFormLabel}
              className={`${optionClass(selected.startsWith('v'))} bg-slate-950`}
            >
              {!selected.startsWith('v') && <option value="">{t.normalForm}…</option>}
              {variants.map((v, idx) => (
                <option key={v.label ?? ''} value={`v${idx}`} className="bg-slate-900">
                  {variantLabel(v)}
                </option>
              ))}
            </select>
          ) : (
            variants.map((v, idx) => (
              <button
                key={v.label ?? ''}
                type="button"
                aria-pressed={selected === `v${idx}`}
                onClick={() => setSelected(`v${idx}`)}
                className={optionClass(selected === `v${idx}`)}
              >
                {variantLabel(v)}
              </button>
            ))
          )}
          {specialOptions.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={selected === o.id}
              onClick={() => setSelected(o.id)}
              className={optionClass(selected === o.id)}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-9 rounded-lg text-sm font-semibold cursor-pointer ${
              tab === id ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {id === 'stats' ? t.detailTabStats : id === 'moves' ? t.detailTabMoves : t.navDrops}
            {id === 'moves' && moveCount !== null && <span className="font-normal text-slate-300"> ({moveCount})</span>}
          </button>
        ))}
      </div>

      {failed && loadError(retry)}

      {tab === 'drops' ? (
        drops.failed ? (
          loadError(drops.retry)
        ) : drops.data && details ? (
          <>
            <DropTables tables={getDropTables(drops.data, pokemon.dexId ?? 0, variant.label, details.forms)} data={drops.data} lang={lang} t={t} />
            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-200">{t.drops.jobsOf}</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {getJobsFor(drops.data, pokemon.name, variant, learnset).map((g) => (
                  <PastureJobCard key={g.text.ids[0]} group={g} data={drops.data!} onTypeClick={onTypeClick} lang={lang} t={t} />
                ))}
              </div>
              {getJobsFor(drops.data, pokemon.name, variant, learnset).length === 0 && <p className="text-sm text-slate-400">{t.drops.noJobs}</p>}
            </section>
            <PastureNotes data={drops.data} t={t} />
          </>
        ) : (
          !failed && <div role="status" aria-label={t.detailsLoading} className="h-40 animate-pulse rounded-xl bg-slate-800/60" />
        )
      ) : tab === 'moves' ? (
        battle.failed ? (
          loadError(battle.retry)
        ) : learnset && battle.data ? (
          <PokemonMoves learnset={learnset} battleData={battle.data} types={types} lang={lang} t={t} />
        ) : (
          !failed && (
            <div role="status" aria-label={t.detailsLoading} className="flex animate-pulse flex-col gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-14 rounded-lg bg-slate-800/60" />
              ))}
            </div>
          )
        )
      ) : (
        <>
          {form && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Requirement label={t.requiresLabel}>
                {form.item ?? (form.move ? t.requiresMove(form.move) : form.kind === 'gmax' ? 'Max Soup / Sweet Max Soup' : t.formNoTrigger)}
              </Requirement>
              {form.gmaxMove && (
                <Requirement label={t.gmaxMoveLabel}>
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {form.gmaxMove.name}
                    <TypeBadge type={form.gmaxMove.type} label={t.typeNames[form.gmaxMove.type]} />
                  </span>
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
            <section>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <h3 className="font-semibold text-slate-200">{t.baseStatsLabel}</h3>
                  <span className="font-mono font-bold text-white">{getBaseStatTotal(stats)}</span>
                  {bstDelta !== 0 && (
                    <span className={`font-mono font-bold ${deltaColor(bstDelta)}`}>({formatDelta(bstDelta)})</span>
                  )}
                  {form?.base && <span className="text-xs text-slate-400">{t.comparedWith(form.base.label)}</span>}
                </div>
                <div role="group" aria-label={t.statRangeLabel} className="flex items-center gap-1 text-xs text-slate-400">
                  {t.statRangeLabel}
                  {LEVELS.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      aria-pressed={level === lv}
                      onClick={() => setLevel(lv)}
                      className={`min-h-10 sm:min-h-7 rounded-md border px-2 font-semibold cursor-pointer ${
                        level === lv ? 'border-slate-500 bg-slate-700 text-white' : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      Lv.{lv}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                {STATS.map(({ key, color }) => {
                  const delta = changed && compareStats ? stats[key] - compareStats[key] : 0;
                  const [min, max] = getStatRange(key, stats[key], level);
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs">
                      <span className="w-20 shrink-0 font-medium text-slate-300">{t.statLabels[key]}</span>
                      <span className="w-7 text-right font-mono font-bold text-white">{stats[key]}</span>
                      {changed && (
                        <span className={`w-8 text-right font-mono font-bold ${delta ? deltaColor(delta) : 'text-slate-500'}`}>
                          {delta ? formatDelta(delta) : '–'}
                        </span>
                      )}
                      <div className="h-2 min-w-6 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width: `${Math.min(100, (stats[key] / MAX_STAT) * 100)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono text-slate-300">
                        {min === max ? min : `${min}–${max}`}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-slate-400">{t.statRangeNote(level)}</p>
              {form?.kind === 'gmax' && <p className="mt-1 text-xs text-emerald-400">{t.gmaxHpNote}</p>}
              {showZ && <p className="mt-1 text-xs text-slate-400">{t.zMoveNote}</p>}
            </section>
          )}

          <section>
            <h3 className="mb-1.5 text-sm font-semibold text-slate-200">{t.matchupTitle}</h3>
            <div className="flex flex-col gap-2">
              {matchups.map(({ label, list, color }) => (
                <div key={label} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-3">
                  <span className={`w-32 shrink-0 text-xs font-medium sm:pt-0.5 ${color}`}>{label}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((type) => (
                      <TypeBadge key={type} type={type} label={t.typeNames[type]} onClick={onTypeClick} title={t.clickTypeHint} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-1.5 text-sm font-semibold text-slate-200">{t.abilityLabel}</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {form?.ability ? (
                <AbilityRow id={form.ability} battleData={battle.data} lang={lang} t={t} />
              ) : details ? (
                <>
                  {variant.abilities.map((id) => (
                    <AbilityRow key={id} id={id} battleData={battle.data} lang={lang} t={t} />
                  ))}
                  {variant.hidden.map((id) => (
                    <AbilityRow key={id} id={id} hidden battleData={battle.data} lang={lang} t={t} />
                  ))}
                </>
              ) : (
                !failed && <div role="status" aria-label={t.detailsLoading} className="h-16 animate-pulse rounded-xl bg-slate-800/60" />
              )}
            </div>
          </section>

          {details && (
            <details className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm">
              <summary className="cursor-pointer font-semibold text-slate-300">{t.moreInfoTitle}</summary>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
                {[
                  [t.evYieldLabel, Object.entries(details.ev).map(([k, v]) => `${t.statLabels[k as keyof BaseStats]} +${v}`).join(', ') || '–'],
                  [t.catchRateLabel, String(details.catchRate)],
                  [t.sizeLabel, `${details.height} m · ${details.weight} kg`],
                  [t.eggGroupLabel, details.eggGroups.map((g) => formatBattleTermName('item', g)).join(', ')],
                  [t.genderLabel, details.maleRatio < 0 ? t.genderless : `♂ ${details.maleRatio * 100}% · ♀ ${100 - details.maleRatio * 100}%`],
                ].map(([label, value]) => (
                  <React.Fragment key={label}>
                    <dt className="text-slate-400">{label}</dt>
                    <dd className="text-slate-200">{value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </details>
          )}

          <details className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-sm">
            <summary className="cursor-pointer font-semibold text-slate-300">{t.formsGeneralTitle}</summary>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-xs leading-relaxed text-slate-400">
              {t.formsGeneralItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </>
      )}
    </article>
  );
};
