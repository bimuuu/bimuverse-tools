import React, { useState } from 'react';
import { ChevronDown, GitBranch, ShieldCheck } from 'lucide-react';
import type { EvolutionNode, Language, PokemonType, TrainerPokemon, ZMoveOption } from '../../types';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';
import type { Translations } from '../../i18n/translations';
import { getDefensiveWeaknesses } from '../../utils/typeEffectiveness';
import { getBaseStatTotal } from '../../utils/statSummary';
import { getPokemonCategories } from '../../utils/pokemonCategories';
import { CategoryPill } from '../category/CategoryPill';
import { formatBattleTermName, getMoveType } from '../../utils/battleTerms';
import { applyForm, formatBoosts, formatDelta, getStatDelta } from '../../utils/battleForms';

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
import { TypeBadge } from '../TypeBadge';
import { BattleTermTooltip } from './BattleTermTooltip';
import { FormSwitcher } from './FormSwitcher';

/** A type it is weak to. Four times as weak stands out. */
const WeakTo: React.FC<{ type: PokemonType; quad: boolean; onClick: (type: PokemonType) => void; t: Translations }> = ({ type, quad, onClick, t }) => {
  const { icon: Icon, tile, mark } = TYPE_LOOKS[type];
  return (
    <button
      type="button"
      onClick={() => onClick(type)}
      title={t.clickTypeHint}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-bold cursor-pointer hover:brightness-125 sm:min-h-9 ${quad ? `text-slate-950 ${tile}` : 'bg-slate-800 text-slate-100'}`}
    >
      <Icon aria-hidden className={`h-4 w-4 shrink-0 ${quad ? '' : mark}`} />
      {t.typeNames[type]}
      {quad && <span className="rounded bg-slate-950 px-1 text-xs font-extrabold text-white">×4</span>}
    </button>
  );
};

interface TrainerPokemonCardProps {
  mon: TrainerPokemon;
  /** Index into mon.forms, or -1 for the normal form. */
  selectedForm: number;
  onSelectForm: (formIndex: number) => void;
  onOpenCounters: () => void;
  /** True when anyone in the team has a form, so every card keeps the row and stays aligned. */
  showFormRow: boolean;
  /** Stats and evolution line, for the whole team at once. */
  showDetails: boolean;
  /** True when any card has something in the last row. */
  showDetailRow: boolean;
  evolutionChain: EvolutionNode | null;
  onJumpToPokemon: (name: string) => void;
  onOpenEvolution: (dexId: number) => void;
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
/** Written out so that the styles exist. */
const ROW_SPANS: Record<number, string> = { 4: 'md:row-span-4', 5: 'md:row-span-5', 6: 'md:row-span-6' };

export const TrainerPokemonCard: React.FC<TrainerPokemonCardProps> = ({
  mon: baseMon,
  selectedForm,
  onSelectForm,
  onOpenCounters,
  showFormRow,
  showDetails,
  showDetailRow,
  evolutionChain,
  onJumpToPokemon,
  onOpenEvolution,
  onWeaknessTypeClick,
  lang,
  t,
}) => {
  /** Phones show what beats it first; wide screens always show everything. */
  const [open, setOpen] = useState(false);
  const forms = baseMon.forms ?? [];
  const activeForm = forms[selectedForm];
  const mon = applyForm(baseMon, activeForm);
  const bstDelta =
    baseMon.baseStats && mon.baseStats
      ? getBaseStatTotal(mon.baseStats) - getBaseStatTotal(baseMon.baseStats)
      : 0;
  const weaknesses = getDefensiveWeaknesses(mon.types);
  const categories = getPokemonCategories(mon.species);
  const canEvolve = hasEvolution(evolutionChain);
  const compactPath = canEvolve && evolutionChain
    ? getCompactEvolutionPath(evolutionChain, mon.species)
    : [];
  const currentSlug = toSpeciesSlug(mon.species);

  const look = TYPE_LOOKS[mon.types[0] ?? 'normal'];
  const Mark = look.icon;
  const showStats = Boolean(mon.baseStats && (showDetails || activeForm));

  return (
    // Subgrid: each section shares its row with the cards beside it, so sections line up
    // whatever their height. The row span must equal the number of sections below.
    <article className={`flex flex-col gap-3 rounded-2xl border-2 bg-slate-900 pb-3 shadow-lg md:grid md:grid-cols-1 md:grid-rows-subgrid ${look.frame} ${ROW_SPANS[4 + Number(showFormRow) + Number(showDetailRow)]}`}>
      <div className={`relative flex items-center gap-3 overflow-hidden rounded-t-[14px] bg-gradient-to-r p-3 ${look.band}`}>
        <Mark aria-hidden className={`absolute -bottom-6 -right-4 h-28 w-28 opacity-15 ${look.mark}`} />
        <div className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <BigSprite src={mon.sprite} className="h-20 w-20" />
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h4 className="min-w-0 break-words text-lg font-extrabold leading-tight text-white">{mon.species}</h4>
            <span className="shrink-0 rounded-lg bg-slate-950/70 px-2 py-0.5 text-sm font-extrabold text-white">Lv. {mon.level}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {mon.types.map((type) => (
              <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                <TypeBadge type={type} label={t.typeNames[type]} />
              </span>
            ))}
            {categories.map((cat) => (
              <CategoryPill key={cat} category={cat} t={t} />
            ))}
          </div>
        </div>
      </div>

      {/* Battle form switcher (Mega / Dynamax / Tera / Z-Move) */}
      {showFormRow && (
        <div className="px-3">
          {forms.length > 0 ? (
            <FormSwitcher forms={forms} selected={selectedForm} onSelect={onSelectForm} owner={mon.species} t={t} />
          ) : (
            <p className="flex min-h-10 items-center text-xs text-slate-400 sm:min-h-8">{t.noBattleForm}</p>
          )}
        </div>
      )}

      {/* What beats it comes first: that is what visitors look for. */}
      <div className="px-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <h5 className="text-xs font-bold text-rose-200">{t.weakToLabel}</h5>
          <button
            type="button"
            onClick={onOpenCounters}
            aria-label={`${t.counters.open}: ${mon.species}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-pink-300/60 bg-pink-300/10 px-3 text-xs font-bold text-pink-100 hover:bg-pink-300/25 cursor-pointer sm:min-h-8"
          >
            <ShieldCheck aria-hidden className="h-4 w-4 shrink-0" />
            {t.counters.open}
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {weaknesses.map((w) => (
            <WeakTo key={w.type} type={w.type} quad={w.multiplier === 4} onClick={onWeaknessTypeClick} t={t} />
          ))}
          {weaknesses.length === 0 && '—'}
        </div>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-label={`${mon.species}: ${t.cardMore}`}
        onClick={() => setOpen(!open)}
        className="mx-3 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-slate-700 px-3 text-left text-sm font-bold text-slate-100 cursor-pointer md:hidden"
      >
        {t.cardMore}
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div className={`px-3 md:block ${open ? '' : 'hidden'}`}>
        <h5 className="mb-1.5 text-xs font-bold text-slate-300">{t.movesLabel}</h5>
        <div className="grid grid-cols-2 gap-1.5">
          {mon.moves.map((move, idx) => {
            const moveType = getMoveType(move);
            const { icon: TypeIcon, tile } = TYPE_LOOKS[moveType ?? 'normal'];
            return (
              <BattleTermTooltip key={`${move}-${idx}`} kind="move" name={move} lang={lang} t={t} align={idx % 2 === 1 ? 'right' : 'left'}>
                <div className="flex min-h-10 items-center gap-1.5 rounded-lg bg-slate-800/80 px-1.5 py-1 text-[13px] font-semibold text-slate-100 transition-colors hover:bg-slate-700">
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-950 ${tile}`}>
                    {moveType && <TypeIcon aria-label={t.typeNames[moveType]} className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 break-words leading-tight">{formatBattleTermName('move', move)}</span>
                </div>
              </BattleTermTooltip>
            );
          })}
        </div>
      </div>

      <div className={`grid-cols-2 gap-1.5 px-3 md:grid ${open ? 'grid' : 'hidden'}`}>
        <div className="min-w-0">
          <h5 className="mb-1.5 text-xs font-bold text-slate-300">{t.itemLabel}</h5>
          {mon.item ? (
            <BattleTermTooltip kind="item" name={mon.item} lang={lang} t={t} align="left">
              <div className="flex min-h-10 items-center gap-1.5 rounded-lg bg-slate-800/80 px-2 py-1 text-xs font-semibold leading-tight text-amber-200 transition-colors hover:bg-slate-700">
                <ItemIcon id={mon.item} className="h-7 w-7" />
                <span className="min-w-0 break-words">{mon.item}</span>
              </div>
            </BattleTermTooltip>
          ) : (
            <div className="flex min-h-10 items-center rounded-lg bg-slate-800/40 px-2 text-xs text-slate-400">{t.noHeldItem}</div>
          )}
        </div>
        <div className="min-w-0">
          <h5 className="mb-1.5 text-xs font-bold text-slate-300">{t.abilityLabel}</h5>
          {mon.ability ? (
            <BattleTermTooltip kind="ability" name={mon.ability} lang={lang} t={t} align="right">
              <div className="flex min-h-10 items-center rounded-lg bg-slate-800/80 px-2 py-1 text-xs font-semibold leading-tight text-sky-200 transition-colors hover:bg-slate-700">
                <span className="min-w-0 break-words">{formatBattleTermName('ability', mon.ability)}</span>
              </div>
            </BattleTermTooltip>
          ) : (
            <div className="flex min-h-10 items-center rounded-lg bg-slate-800/40 px-2 text-xs text-slate-400">—</div>
          )}
        </div>
      </div>

      {/* Stats, evolution line and what the chosen form changes */}
      {showDetailRow && (
        <div className="flex flex-col gap-2.5 px-3">
        {activeForm?.zMoves && (
          <div className="flex flex-col gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/5 p-2 text-[12px]">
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
            <div className="text-[12px] text-slate-400">{t.zMoveNote}</div>
          </div>
        )}
          {showDetails && !mon.baseStats && <div className="text-[12px] text-slate-400">{t.noStatData}</div>}
          {showStats && (
            <div className="border-t border-slate-800 pt-2.5">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-bold text-slate-300">
                <span>
                  {t.baseStatsLabel} <span className="tabular-nums text-white">{getBaseStatTotal(mon.baseStats!)}</span>
                  {bstDelta !== 0 && <span className={bstDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}> ({formatDelta(bstDelta)})</span>}
                </span>
                {mon.nature && (
                  <span className="font-medium text-slate-400">
                    {t.natureLabel}: {mon.nature}
                    {mon.role && ` · ${t.trainerRoleLabels[mon.role] || mon.role}`}
                  </span>
                )}
              </div>
          {/* One column on phones when changes are shown too, so that the bars keep some length. */}
          <div className={`grid gap-x-3 gap-y-1.5 ${bstDelta !== 0 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'}`}>
            {STAT_BARS.map(({ key, color }) => {
              const val = mon.baseStats![key];
              const delta = getStatDelta(baseMon.baseStats, mon.baseStats, key);
              const pct = Math.min(100, Math.round((val / MAX_STAT) * 100));
              return (
                <div key={key} className="flex min-w-0 items-center gap-1 text-[12px] leading-5">
                  <span
                    className={`shrink-0 whitespace-nowrap font-semibold text-slate-400 ${
                      lang === 'th' ? 'w-[4.75rem]' : 'w-11'
                    }`}
                  >
                    {t.statLabels[key]}
                  </span>
                  <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-800">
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
            <div className="mt-2 border-t border-slate-800/80 pt-1.5 text-[12px] text-slate-400">
              <div>
                {t.actualHpLabel}:{' '}
                <span className="font-mono text-slate-200">{activeForm.hp.normal}</span> →{' '}
                <span className="font-mono font-bold text-emerald-400">{activeForm.hp.boosted}</span>{' '}
                <span className="font-mono text-emerald-400">
                  (+{activeForm.hp.boosted - activeForm.hp.normal}, ×{activeForm.hp.multiplier})
                </span>
              </div>
              <div className="text-[12px] text-slate-400">{t.dynamaxNote}</div>
            </div>
          )}
          {activeForm?.kind === 'tera' && (
            <div className="mt-2 border-t border-slate-800/80 pt-1.5 text-[12px] text-slate-400">
              {t.teraNote}
            </div>
          )}
            </div>
          )}
          {showDetails && (
            <div className="flex flex-wrap items-center gap-1 text-[12px]">
        {compactPath.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => onOpenEvolution(compactPath[0].dexId!)}
              title={t.evolution.open}
              className="mr-0.5 inline-flex items-center gap-1 font-medium text-emerald-300 underline decoration-dotted underline-offset-2 hover:text-emerald-200 cursor-pointer"
            >
              <GitBranch className="h-3 w-3 shrink-0" />
              {t.evolutionLineLabel}:
            </button>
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
          )}
        </div>
      )}
    </article>
  );
};
