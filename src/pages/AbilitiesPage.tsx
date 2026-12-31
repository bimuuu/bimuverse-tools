import React, { useDeferredValue, useMemo, useState } from 'react';
import { CloudSun, Flame, Gauge, Globe, Heart, HeartPulse, Lock, RotateCcw, Search, Shield, ShieldOff, Skull, Swords, TrendingDown, TrendingUp, X, Zap, type LucideIcon } from 'lucide-react';
import type { AbilityGoal, BreedingSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { ABILITY_GOALS, ABILITY_SLOTS, countOwners, countSlots, getWorldEffect, type AbilitySlot } from '../utils/abilities';
import { getThaiEffect } from '../utils/battleTerms';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useAbilities, useBattleData } from '../utils/pokemonDetails';
import { hasThai, matchPokemon } from '../utils/searchName';
import { AbilityDetail } from '../components/abilities/AbilityDetail';
import { Modal } from '../components/Modal';
import { PageNotes } from '../components/PageNotes';

interface AbilitiesPageProps {
  spawns: SpawnEntry[];
  /** Ability whose window is open. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  onOpenRaid: (dexId: number) => void;
  onOpenForms: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 24;
const GOAL_ICONS: Record<AbilityGoal, [LucideIcon, string]> = {
  field: [CloudSun, 'text-cyan-300'],
  immune: [ShieldOff, 'text-violet-300'],
  power: [Swords, 'text-orange-400'],
  raise: [TrendingUp, 'text-emerald-300'],
  lower: [TrendingDown, 'text-rose-300'],
  speed: [Gauge, 'text-sky-300'],
  first: [Zap, 'text-yellow-300'],
  bulk: [Shield, 'text-blue-300'],
  heal: [Heart, 'text-pink-300'],
  cure: [HeartPulse, 'text-teal-300'],
  inflict: [Skull, 'text-fuchsia-300'],
  trap: [Lock, 'text-stone-300'],
};
const SLOT_COLORS: Record<AbilitySlot, string> = { normal: 'text-slate-200', hidden: 'text-orange-200', special: 'text-violet-200' };

export const AbilitiesPage: React.FC<AbilitiesPageProps> = ({ spawns, selectedId, onSelect, lang, t, ...open }) => {
  const x = t.abilitiesPage;
  const abilities = useAbilities();
  const battle = useBattleData();
  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId!, s])), [spawns]);
  const [query, setQuery] = useFilter('abilities', 'q');
  const [goal, setGoal] = useFilter<AbilityGoal>('abilities', 'goal', ABILITY_GOALS);
  const [visible, setVisible] = useState(SHOWN);
  const text = useDeferredValue(query).trim();
  const filtered = Boolean(query || goal);

  const list = useMemo(() => {
    if (!abilities.data || !battle.data) return [];
    const infos = battle.data.abilities;
    return Object.entries(abilities.data.abilities)
      .map(([id, ability]) => ({ id, ability, info: infos[id], count: countOwners(ability.who), rank: text ? matchPokemon({ name: infos[id].name, th: ability.th }, text) : 0 }))
      .filter((a) => a.rank >= 0 && (!goal || a.ability.goals?.includes(goal)))
      .sort((a, b) => a.rank - b.rank || b.count - a.count || a.info.name.localeCompare(b.info.name));
  }, [abilities.data, battle.data, goal, text]);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clear = () =>
    change(() => {
      setQuery('');
      setGoal('');
    });
  const failed = abilities.failed || battle.failed;
  const shown = selectedId && abilities.data?.abilities[selectedId] && battle.data ? selectedId : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 sm:mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{x.title}</h1>
        <p className="mt-1 text-sm text-slate-400">{x.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-orange-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => change(() => setQuery(e.target.value))}
            placeholder={x.searchPlaceholder}
            aria-label={x.searchPlaceholder}
            autoComplete="off"
            className="h-12 w-full rounded-xl border-2 border-orange-300/50 bg-slate-950 pl-11 pr-11 text-base text-white placeholder-slate-400 outline-none focus:border-orange-300"
          />
          {query && (
            <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <SearchHints
          tab="abilities"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={abilities.data && battle.data ? list.length : undefined}
          filtered={Boolean(goal)}
          onClearFilters={() => change(() => setGoal(''))}
          countAll={() => Object.entries(abilities.data!.abilities).filter(([id, ability]) => matchPokemon({ name: battle.data!.abilities[id].name, th: ability.th }, text) >= 0).length}
          lang={lang}
          t={t}
        />

        <h2 className="mb-2 mt-4 text-sm font-bold text-white">{x.goalsTitle}</h2>
        <div role="group" aria-label={x.goalsTitle} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {ABILITY_GOALS.map((id) => {
            const [Icon, color] = GOAL_ICONS[id];
            const active = goal === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => change(() => setGoal(active ? '' : id))}
                className={`flex min-h-12 items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left text-[13px] font-semibold leading-tight cursor-pointer ${
                  active ? 'border-orange-300 bg-orange-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-orange-300/70'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${active ? '' : color}`} />
                {x.goals[id]}
              </button>
            );
          })}
        </div>
      </div>

      {failed ? (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3 py-2.5 text-sm text-rose-200">
          {t.detailsFailed}
          <button type="button" onClick={() => [abilities, battle].forEach((s) => s.failed && s.retry())} className="min-h-10 rounded-lg border border-rose-400/50 px-2.5 py-1 text-xs font-semibold hover:bg-rose-500/20 cursor-pointer sm:min-h-0">
            {t.retry}
          </button>
        </div>
      ) : !abilities.data || !battle.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div className="mb-3 mt-4 flex min-h-10 items-center justify-between gap-2">
            <p role="status" className="text-sm text-slate-300">
              {x.count(list.length)}
            </p>
            {filtered && (
              <button type="button" onClick={clear} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer sm:min-h-9">
                <RotateCcw className="h-3.5 w-3.5" />
                {t.movesPage.clear}
              </button>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} t={t} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ id, ability, info }) => {
              const counts = countSlots(ability.who);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelect(id)}
                  className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/75 p-4 text-left transition-colors hover:border-orange-300/60 hover:bg-slate-900 cursor-pointer"
                >
                  <span className="flex w-full items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block text-base font-bold text-white">{info.name}</span>
                      {hasThai(text) && ability.th && <span className="block text-xs text-slate-400">{ability.th}</span>}
                    </span>
                    {getWorldEffect(id) && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-400/15 px-2 py-0.5 text-xs font-bold text-emerald-200">
                        <Globe className="h-3.5 w-3.5" />
                        {x.worldBadge}
                      </span>
                    )}
                  </span>
                  <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">{(lang === 'th' && getThaiEffect('ability', id)) || info.desc}</span>
                  <span className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs">
                    {ABILITY_SLOTS.filter((slot) => counts[slot]).map((slot) => (
                      <span key={slot} className={`font-semibold ${SLOT_COLORS[slot]}`}>
                        {x.slots[slot]} <span className="text-sm font-extrabold tabular-nums">{counts[slot]}</span>
                      </span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          {list.length > visible && (
            <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-orange-300/60 hover:text-white cursor-pointer">
              {t.loadMore} ({list.length - visible})
            </button>
          )}
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {shown && (
            <Modal key={shown} label={battle.data.abilities[shown].name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <AbilityDetail id={shown} data={abilities.data} info={battle.data.abilities[shown]} names={battle.data.abilities} byDex={byDex} {...open} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
