import React from 'react';
import { Package, Sparkles, GitBranch } from 'lucide-react';
import type { BattleFormKind, EvolutionNode, Language, PokemonType, TrainerPokemon, ZMoveOption } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getDefensiveWeaknesses } from '../../utils/typeEffectiveness';
import { getBaseStatTotal } from '../../utils/statSummary';
import { CATEGORY_STYLES, getPokemonCategories } from '../../utils/pokemonCategories';
import { formatBattleTermName, getMoveType } from '../../utils/battleTerms';
import { applyForm, formatBoosts, formatDelta, getStatDelta } from '../../utils/battleForms';

const FORM_ACTIVE_STYLES: Record<BattleFormKind, string> = {
  mega: 'border-violet-500/70 bg-violet-500/20 text-violet-200',
  dynamax: 'border-rose-500/70 bg-rose-500/20 text-rose-200',
  gmax: 'border-rose-500/70 bg-rose-500/20 text-rose-200',
  tera: 'border-cyan-500/70 bg-cyan-500/20 text-cyan-200',
  zmove: 'border-amber-500/70 bg-amber-500/20 text-amber-200',
};

function formatHits(hits: ZMoveOption['hits']): string {
  if (!hits) return '';
  return ` ×${Array.isArray(hits) ? hits.join('–') : hits}`;
}

/** Bonus a status move gains as a Z-Move, e.g. "Def +1". */
function describeZBonus(z: ZMoveOption, t: Translations): string {
  if (z.boost) return formatBoosts(z.boost, t);
  return z.effect ? t.zEffects[z.effect] ?? z.effect : t.zNoBonus;
}

const TYPE_DOT_COLORS: Record<PokemonType, string> = {
  normal: 'bg-stone-400',
  fire: 'bg-orange-400',
  water: 'bg-sky-400',
  electric: 'bg-yellow-400',
  grass: 'bg-emerald-400',
  ice: 'bg-cyan-300',
  fighting: 'bg-red-500',
  poison: 'bg-purple-400',
  ground: 'bg-amber-500',
  flying: 'bg-indigo-300',
  psychic: 'bg-pink-400',
  bug: 'bg-lime-400',
  rock: 'bg-yellow-600',
  ghost: 'bg-violet-400',
  dragon: 'bg-indigo-500',
  dark: 'bg-zinc-400',
  steel: 'bg-slate-300',
  fairy: 'bg-rose-300',
};
import { getCompactEvolutionPath, hasEvolution, toSpeciesSlug } from '../../utils/evolution';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { BattleTermTooltip } from './BattleTermTooltip';

interface TrainerPokemonCardProps {
  mon: TrainerPokemon;
  /** Index into mon.forms, or -1 for the normal form. */
  selectedForm: number;
  onSelectForm: (formIndex: number) => void;
  /** True when anyone in the team has a form, so every card keeps the row and stays aligned. */
  showFormRow: boolean;
  evolutionChain: EvolutionNode | null;
  onJumpToPokemon: (name: string) => void;
  onWeaknessTypeClick: (type: PokemonType) => void;
  lang: Language;
  t: Translations;
}

const STAT_BARS: { key: keyof NonNullable<TrainerPokemon['baseStats']>; color: string }[] = [
  { key: 'hp', color: 'bg-emerald-500' },
  { key: 'atk', color: 'bg-orange-500' },
  { key: 'def', color: 'bg-amber-400' },
  { key: 'spa', color: 'bg-sky-400' },
  { key: 'spd', color: 'bg-teal-400' },
  { key: 'spe', color: 'bg-pink-400' },
];

const MAX_STAT = 220;

export const TrainerPokemonCard: React.FC<TrainerPokemonCardProps> = ({
  mon: baseMon,
  selectedForm,
  onSelectForm,
  showFormRow,
  evolutionChain,
  onJumpToPokemon,
  onWeaknessTypeClick,
  lang,
  t,
}) => {
  const forms = baseMon.forms ?? [];
  const activeForm = forms[selectedForm];
  const mon = applyForm(baseMon, activeForm);
  const bstDelta =
    baseMon.baseStats && mon.baseStats
      ? getBaseStatTotal(mon.baseStats) - getBaseStatTotal(baseMon.baseStats)
      : 0;
  const formButtonClass = (activeClass: string | null) =>
    `min-h-8 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
      activeClass ?? 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-white'
    }`;
  const weaknesses = getDefensiveWeaknesses(mon.types);
  const categories = getPokemonCategories(mon.species);
  const canEvolve = hasEvolution(evolutionChain);
  const compactPath = canEvolve && evolutionChain
    ? getCompactEvolutionPath(evolutionChain, mon.species)
    : [];
  const currentSlug = toSpeciesSlug(mon.species);

  return (
    // Subgrid: each section shares its row with the card beside it, so sections line up
    // whatever their height. The row span must equal the number of sections below.
    <article
      className={`flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 transition-colors hover:border-slate-700 md:grid md:grid-cols-1 md:grid-rows-subgrid ${
        showFormRow ? 'md:row-span-7' : 'md:row-span-6'
      }`}
    >
      {/* Header: Sprite, Name, Level, Types */}
      <div className="flex items-start gap-3">
        <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/75 p-1.5">
          <PokemonSprite src={mon.sprite} alt={mon.species} className="h-20 w-20" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <h4 className="truncate text-sm font-bold text-white">{mon.species}</h4>
              {categories.map((cat) => (
                <span
                  key={cat}
                  className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${CATEGORY_STYLES[cat]}`}
                >
                  {t.categoryNames[cat]}
                </span>
              ))}
            </div>
            <span className="shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 text-[11px] font-bold text-slate-300">
              {t.levelLabel} {mon.level}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {mon.types.map((type) => (
              <TypeBadge key={type} type={type} label={t.typeNames[type]} />
            ))}
            {mon.role && (
              <span className="rounded-md border border-slate-700/70 bg-slate-800/60 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                {t.trainerRoleLabels[mon.role] || mon.role}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Battle form switcher (Mega / Dynamax / Tera / Z-Move) */}
      {showFormRow && forms.length === 0 && (
        <div className="flex min-h-8 items-center rounded-md border border-dashed border-slate-800 px-2.5 text-[11px] text-slate-400">
          {t.noBattleForm}
        </div>
      )}
      {forms.length > 0 && (
        <div role="group" aria-label={t.battleFormLabel} className="flex flex-wrap content-start gap-1.5">
          <button
            type="button"
            aria-pressed={!activeForm}
            onClick={() => onSelectForm(-1)}
            className={formButtonClass(
              activeForm ? null : 'border-slate-500 bg-slate-700/60 text-white'
            )}
          >
            {t.normalForm}
          </button>
          {forms.map((form, idx) => (
            <button
              key={form.kind}
              type="button"
              aria-pressed={form === activeForm}
              onClick={() => onSelectForm(idx)}
              className={formButtonClass(form === activeForm ? FORM_ACTIVE_STYLES[form.kind] : null)}
            >
              {form.label}
              {form.kind === 'tera' && form.types && ` ${t.typeNames[form.types[0]]}`}
            </button>
          ))}
        </div>
      )}

      {/* Compact Evolution Line (always rendered for consistent card alignment) */}
      <div className="flex min-h-[30px] flex-wrap items-center gap-1 rounded-lg border border-slate-800/70 bg-slate-950/50 px-2.5 py-1.5 text-[11px]">
        {compactPath.length > 1 ? (
          <>
            <GitBranch className="h-3 w-3 shrink-0 text-emerald-400 mr-0.5" />
            <span className="text-slate-400 font-medium mr-0.5">{t.evolutionLineLabel}:</span>
            {compactPath.map((node, idx) => {
              const isCurrent = node.slug === currentSlug || node.slug === currentSlug.split('-')[0];
              return (
                <React.Fragment key={`evo-${node.slug}`}>
                  {idx > 0 && <span className="text-slate-600">→</span>}
                  <button
                    type="button"
                    onClick={() => onJumpToPokemon(node.name)}
                    title={t.clickToFindPokemon}
                    className={`transition-colors cursor-pointer hover:underline ${
                      isCurrent
                        ? 'font-bold text-emerald-300'
                        : 'text-slate-300 hover:text-sky-300'
                    }`}
                  >
                    {node.name}
                  </button>
                </React.Fragment>
              );
            })}
          </>
        ) : (
          <>
            <GitBranch className="h-3 w-3 shrink-0 text-slate-600 mr-0.5" />
            <span className="text-slate-400">{t.noEvolutionShort}</span>
          </>
        )}
      </div>

      {/* Held Item & Ability */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 px-2.5 py-1.5 transition-colors hover:border-amber-500/40">
          <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Package className="h-3 w-3" />
            <span>{t.itemLabel}</span>
          </div>
          {mon.item ? (
            <BattleTermTooltip kind="item" name={mon.item} lang={lang} align="left">
              <div className="truncate font-medium text-amber-200 mt-0.5 underline decoration-dotted decoration-amber-400/40 underline-offset-2">
                {mon.item}
              </div>
            </BattleTermTooltip>
          ) : (
            <div className="truncate font-medium text-amber-200 mt-0.5">—</div>
          )}
        </div>
        <div className="rounded-lg border border-slate-800/80 bg-slate-950/50 px-2.5 py-1.5 transition-colors hover:border-sky-500/40">
          <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-3 w-3" />
            <span>{t.abilityLabel}</span>
          </div>
          {mon.ability ? (
            <BattleTermTooltip kind="ability" name={mon.ability} lang={lang} align="right">
              <div className="truncate font-medium text-sky-200 mt-0.5 underline decoration-dotted decoration-sky-400/40 underline-offset-2">
                {formatBattleTermName('ability', mon.ability)}
              </div>
            </BattleTermTooltip>
          ) : (
            <div className="truncate font-medium text-sky-200 mt-0.5">—</div>
          )}
        </div>
      </div>

      {/* 4 Moves */}
      <div>
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {t.movesLabel}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {mon.moves.map((move, idx) => {
            const moveType = getMoveType(move);
            const dotColor = moveType ? TYPE_DOT_COLORS[moveType] : 'bg-slate-600';
            return (
              <BattleTermTooltip
                key={`${move}-${idx}`}
                kind="move"
                name={move}
                lang={lang}
                align={idx % 2 === 1 ? 'right' : 'left'}
              >
                <div className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-950/60 px-2 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-900">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{formatBattleTermName('move', move)}</span>
                </div>
              </BattleTermTooltip>
            );
          })}
        </div>
        {activeForm?.zMoves && (
          <div className="mt-2 flex flex-col gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-2 text-[11px]">
            {activeForm.zMoves.map((z) => (
              <div key={z.slot}>
                <div className="flex flex-wrap items-center gap-x-1.5 text-slate-400">
                  <span>{formatBattleTermName('move', mon.moves[z.slot])}</span>
                  <span aria-hidden="true">→</span>
                  <span className={`h-2 w-2 shrink-0 rounded-full ${TYPE_DOT_COLORS[z.type]}`} aria-hidden="true" />
                  <span className="font-semibold text-amber-200">{z.name}</span>
                </div>
                {z.zPower !== undefined ? (
                  <div className="text-slate-400">
                    {t.zPowerLabel}:{' '}
                    <span className="font-mono text-slate-200">
                      {z.power || '—'}
                      {formatHits(z.hits)}
                    </span>{' '}
                    → <span className="font-mono font-bold text-emerald-400">{z.zPower}</span>
                    {z.power && !z.hits ? (
                      <span className="font-mono text-emerald-400"> ({formatDelta(z.zPower - z.power)})</span>
                    ) : null}
                  </div>
                ) : (
                  <div className="text-emerald-400">{describeZBonus(z, t)}</div>
                )}
              </div>
            ))}
            <div className="text-[11px] text-slate-400">{t.zMoveNote}</div>
          </div>
        )}
      </div>

      {/* Compact Base Stats */}
      {!mon.baseStats && <div className="text-[11px] text-slate-400">{t.noStatData}</div>}
      {mon.baseStats && (
        <div className="rounded-lg border border-slate-800/60 bg-slate-950/40 p-2">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1.5">
              <span>{t.baseStatsLabel}</span>
              <span className="normal-case rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-200">
                {t.statLabels.bst} {getBaseStatTotal(mon.baseStats)}
                {bstDelta !== 0 && (
                  <span className={bstDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {' '}({formatDelta(bstDelta)})
                  </span>
                )}
              </span>
            </span>
            {mon.nature && (
              <span className="normal-case text-slate-400">
                {t.natureLabel}: {mon.nature}
              </span>
            )}
          </div>
          <div
            className="grid grid-cols-2 gap-x-3 gap-y-1"
          >
            {STAT_BARS.map(({ key, color }) => {
              const val = mon.baseStats![key];
              const delta = getStatDelta(baseMon.baseStats, mon.baseStats, key);
              const pct = Math.min(100, Math.round((val / MAX_STAT) * 100));
              return (
                <div key={key} className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className={`shrink-0 font-semibold text-slate-400 ${
                      lang === 'th' ? 'w-16' : 'w-11'
                    }`}
                  >
                    {t.statLabels[key]}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right font-mono text-slate-300">{val}</span>
                  {bstDelta !== 0 && (
                    <span
                      className={`w-6 shrink-0 text-right font-mono font-bold ${
                        delta > 0 ? 'text-emerald-400' : delta < 0 ? 'text-rose-400' : 'text-slate-600'
                      }`}
                    >
                      {delta === 0 ? '–' : formatDelta(delta)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {activeForm?.hp && (
            <div className="mt-2 border-t border-slate-800/80 pt-1.5 text-[11px] text-slate-400">
              <div>
                {t.actualHpLabel}:{' '}
                <span className="font-mono text-slate-200">{activeForm.hp.normal}</span> →{' '}
                <span className="font-mono font-bold text-emerald-400">{activeForm.hp.boosted}</span>{' '}
                <span className="font-mono text-emerald-400">
                  (+{activeForm.hp.boosted - activeForm.hp.normal}, ×{activeForm.hp.multiplier})
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{t.dynamaxNote}</div>
            </div>
          )}
          {activeForm?.kind === 'tera' && (
            <div className="mt-2 border-t border-slate-800/80 pt-1.5 text-[11px] text-slate-400">
              {t.teraNote}
            </div>
          )}
        </div>
      )}

      {/* Weaknesses (Cross-link to Page 1) */}
      {weaknesses.length === 0 && <div />}
      {weaknesses.length > 0 && (
        <div className="border-t border-slate-800/80 pt-2.5">
          <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-rose-400/90">
            {t.weakToLabel}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {weaknesses.map((w) => (
              <TypeBadge
                key={w.type}
                type={w.type}
                label={t.typeNames[w.type]}
                multiplier={w.multiplier}
                onClick={onWeaknessTypeClick}
                title={t.clickTypeHint}
              />
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
