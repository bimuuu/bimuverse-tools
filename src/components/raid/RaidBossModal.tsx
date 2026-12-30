import React, { useState } from 'react';
import { BarChart3, ChevronDown, Crown, Wand2 } from 'lucide-react';
import type { Language, PokemonType, RaidBoss, RaidData, RaidSelection, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { hasLegendaryGuide } from '../../utils/legendary';
import { useBattleData } from '../../utils/pokemonDetails';
import { KIND_STYLES, canBeTera, fits, formatPercent, getOneIn, getSafeTypes } from '../../utils/raid';
import { ALL_TYPES } from '../../utils/typeEffectiveness';
import { FilterSelect } from '../FilterSelect';
import { Modal } from '../Modal';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { AttackAdvice } from './AttackAdvice';
import { ItemIcon } from '../items/ItemIcon';
import { LootList } from './LootList';

interface RaidBossModalProps {
  data: RaidData;
  pokemon: SpawnEntry;
  /** All bosses of this Pokémon. */
  bosses: RaidBoss[];
  /** What was chosen on the page: decides what is shown first. */
  selection: RaidSelection;
  onClose: () => void;
  onOpenStats: () => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const shortcut = 'inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold cursor-pointer';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-3">
    <h3 className="mb-2 text-sm font-bold text-white">{title}</h3>
    {children}
  </section>
);

export const RaidBossModal: React.FC<RaidBossModalProps> = ({ data, pokemon, bosses, selection, onClose, onOpenStats, onOpenBuilds, onOpenLegendary, lang, t }) => {
  const r = t.raid;
  const battle = useBattleData();
  const [index, setIndex] = useState(() => Math.max(0, bosses.findIndex((b) => fits(b, selection))));
  const boss = bosses[index];
  const [crystal, setCrystal] = useState<PokemonType | ''>(selection.type ?? '');
  const tera = crystal && canBeTera(boss, crystal) ? crystal : '';
  const tier = data.tiers[boss.tier - 1];

  const moves = battle.data ? boss.moves.map((id) => ({ id, ...battle.data!.moves[id] })) : [];
  const safe = getSafeTypes(moves.filter((m) => m.category !== 'status').map((m) => m.type));
  const title = (b: RaidBoss) => [`${b.tier}★`, b.kind === 'gmax' && r.kinds.gmax, b.form].filter(Boolean).join(' ');
  const item = (id: string) => (lang === 'th' && data.items[id].th) || data.items[id].en;
  const receives =
    boss.kind === 'mega' || boss.battleOnly ? r.getsNormal : boss.kind === 'gmax' ? r.getsGmax : boss.tera ? r.getsTera : '';

  return (
    <Modal label={`${r.open}: ${pokemon.name}`} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4">
        <header className="flex items-start gap-3 pr-12">
          <PokemonSprite key={boss.sprite ?? ''} src={boss.sprite ?? pokemon.sprite} alt="" className="h-20 w-20 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-white">
              {pokemon.name} {boss.form && <span className="text-base font-bold text-slate-300">{boss.form}</span>}
            </h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <span className="rounded-md border border-amber-400/50 bg-amber-400/15 px-1.5 py-0.5 text-[12px] font-bold text-amber-200">{boss.tier}★</span>
              {(boss.kind === 'mega' || boss.kind === 'gmax') && (
                <span className={`rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${KIND_STYLES[boss.kind]}`}>{r.kinds[boss.kind]}</span>
              )}
              {boss.types.map((type) => (
                <TypeBadge key={type} type={type} label={t.typeNames[type]} />
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={() => onOpenBuilds(boss.dexId, boss.build)} className={`${shortcut} border-teal-400/50 bg-teal-400/15 text-teal-100 hover:bg-teal-400/25`}>
                <Wand2 className="h-3.5 w-3.5" />
                {t.builds.open}
              </button>
              <button type="button" onClick={onOpenStats} className={`${shortcut} border-slate-700/80 bg-slate-800/70 text-violet-200 hover:border-violet-400/60`}>
                <BarChart3 className="h-3.5 w-3.5" />
                {t.detailOpen}
              </button>
              {hasLegendaryGuide(pokemon) && (
                <button type="button" onClick={() => onOpenLegendary(boss.dexId)} className={`${shortcut} border-fuchsia-400/50 bg-fuchsia-400/15 text-fuchsia-100 hover:bg-fuchsia-400/25`}>
                  <Crown className="h-3.5 w-3.5" />
                  {r.otherWay}
                </button>
              )}
            </div>
          </div>
        </header>

        {bosses.length > 1 && (
          <div role="group" aria-label={r.versions} className="flex flex-wrap gap-1.5">
            {bosses.map((b, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={`min-h-9 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                  i === index ? 'border-rose-400 bg-rose-400 text-slate-950' : 'border-slate-700 bg-slate-800/70 text-slate-200 hover:border-rose-400/60'
                }`}
              >
                {title(b)}
              </button>
            ))}
          </div>
        )}

        <Section title={r.meet}>
          <p className="text-sm text-slate-200">{r.chance(boss.tier, formatPercent(boss.chance))}</p>
          <p className="mt-0.5 text-xs text-slate-400">{r.oneIn(getOneIn(data, boss).toLocaleString('en'))}</p>
        </Section>

        <Section title={r.fight}>
          {boss.tera && (
            <div className="mb-3 max-w-sm">
              <FilterSelect
                id="raid-crystal"
                label={r.crystalLabel(formatPercent(boss.tera))}
                value={tera}
                onChange={(v) => setCrystal(v as PokemonType | '')}
                options={ALL_TYPES.filter((x) => canBeTera(boss, x)).map((x) => ({ value: x, label: `Tera ${t.typeNames[x]}` }))}
                allLabel={r.notTera}
                accent="rose"
              />
              {!tera && <p className="mt-1.5 text-xs text-amber-200">{r.chooseTera}</p>}
            </div>
          )}
          <AttackAdvice types={tera ? [tera] : boss.types} t={t} />
          <div className="mt-3 border-t border-slate-800 pt-3">
            <p className="mb-1.5 text-xs font-medium text-slate-400">{r.moves}</p>
            {battle.failed ? (
              <button type="button" onClick={battle.retry} className="min-h-9 rounded-lg border border-rose-400/50 px-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 cursor-pointer">
                {t.detailsFailed} {t.retry}
              </button>
            ) : !battle.data ? (
              <div role="status" aria-label={t.detailsLoading} className="h-16 animate-pulse rounded-lg bg-slate-800/60" />
            ) : (
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {moves.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-sm">
                    <span className="min-w-0 truncate font-medium text-slate-100">{m.name}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {m.power && <span className="text-xs tabular-nums text-slate-400">{m.power}</span>}
                      <TypeBadge type={m.type} label={t.typeNames[m.type]} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {boss.extra && <p className="mt-1.5 text-xs text-slate-400">{r.extraMoves(boss.extra)}</p>}
          </div>
          {safe.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-medium text-slate-400">{boss.extra ? r.safeTypesKnown : r.safeTypes}</p>
              <div className="flex flex-wrap gap-1.5">
                {safe.map((type) => (
                  <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                ))}
              </div>
            </div>
          )}
        </Section>

        <Section title={r.reward}>
          <p className="text-sm text-slate-200">{r.rewardLine(pokemon.name, tier.level, tier.ivs)}</p>
          {receives && <p className="mt-0.5 text-xs text-slate-400">{receives}</p>}
          {boss.loot && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400">{r.ownLoot}</span>
              {boss.loot.map(([id, chance, count]) => (
                <span key={id} className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-100">
                  <ItemIcon id={id} className="h-5 w-5" />
                  {item(id)}
                  {count ? ` ×${count}` : ''} {formatPercent(chance)}%
                </span>
              ))}
            </div>
          )}
          <details className="group mt-2 border-t border-slate-800 pt-1">
            <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-slate-200 [&::-webkit-details-marker]:hidden">
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
              {r.allLoot}
            </summary>
            <p className="mb-1 text-xs text-slate-400">{r.lootHint}</p>
            <LootList data={data} tier={boss.tier} lang={lang} t={t} />
          </details>
        </Section>
        <p className="text-xs text-slate-400">{r.source}</p>
      </article>
    </Modal>
  );
};
