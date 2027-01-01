import React, { useDeferredValue, useMemo } from 'react';
import type { AbilityGoal, BreedingSelection, Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { ABILITY_GOALS, byUse, countOwners } from '../utils/abilities';
import { applyFilters } from '../utils/filterCounts';
import { useFilter } from '../utils/pageFilters';
import { NoResults, SearchHints } from '../components/search/SearchHints';
import { useAbilities, useBattleData } from '../utils/pokemonDetails';
import { useShownCount } from '../utils/shownCount';
import { hasThai, matchPokemon } from '../utils/searchName';
import { AbilityDetail } from '../components/abilities/AbilityDetail';
import { Modal } from '../components/Modal';
import { PageNotes } from '../components/PageNotes';
import { ClearButton } from '../components/ClearButton';
import { LoadError } from '../components/LoadError';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { AbilityCard } from '../components/abilities/AbilityCard';
import { ABILITY_LOOKS } from '../components/cardLooks';
import { FilterBar, getResultsId, TileFilter } from '../components/FilterParts';
import { MoreButton } from '../components/MoreButton';
import { useByDex } from '../utils/byDex';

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

export const AbilitiesPage: React.FC<AbilitiesPageProps> = ({ spawns, selectedId, onSelect, lang, t, ...open }) => {
  const x = t.abilitiesPage;
  const abilities = useAbilities();
  const battle = useBattleData();
  const byDex = useByDex(spawns);
  const [query, setQuery] = useFilter('abilities', 'q');
  const [goal, setGoal] = useFilter<AbilityGoal>('abilities', 'goal', ABILITY_GOALS);
  const [visible, setVisible] = useShownCount('abilities', SHOWN);
  const text = useDeferredValue(query).trim();

  const { list, counts } = useMemo(() => {
    if (!abilities.data || !battle.data) return { list: [], counts: { goal: {} } };
    const infos = battle.data.abilities;
    const found = Object.entries(abilities.data.abilities)
      .map(([id, ability]) => ({ id, ability, info: infos[id], count: countOwners(ability.who), rank: text ? matchPokemon({ name: infos[id].name, th: ability.th }, text) : 0 }))
      .filter((a) => a.rank >= 0)
      .sort((a, b) => a.rank - b.rank || byUse(a.ability, b.ability) || b.count - a.count || a.info.name.localeCompare(b.info.name));
    return applyFilters(found, { goal }, ({ ability }) => ({ goal: ability.goals ?? [] }));
  }, [abilities.data, battle.data, goal, text]);

  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
  };
  const clearGoal = () => change(() => setGoal(''));
  const failed = abilities.failed || battle.failed;
  const shown = selectedId && abilities.data?.abilities[selectedId] && battle.data ? selectedId : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <FilterBar id="abilities-filters" search={query} onSearch={(value) => change(() => setQuery(value))} placeholder={x.searchPlaceholder} active={goal ? [{ label: x.goals[goal], clear: clearGoal }] : []} accent="orange" found={abilities.data && battle.data ? list.length : undefined} t={t}>
          <TileFilter title={x.goalsTitle} ids={ABILITY_GOALS} labels={x.goals} looks={ABILITY_LOOKS} value={goal} onChange={(value) => change(() => setGoal(value))} counts={counts.goal} className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6" />
        </FilterBar>
        <SearchHints
          tab="abilities"
          query={query}
          onQuery={(name) => change(() => setQuery(name))}
          found={abilities.data && battle.data ? list.length : undefined}
          filtered={Boolean(goal)}
          onClearFilters={clearGoal}
          countAll={() => Object.entries(abilities.data!.abilities).filter(([id, ability]) => matchPokemon({ name: battle.data!.abilities[id].name, th: ability.th }, text) >= 0).length}
          lang={lang}
          t={t}
        />
      </Panel>

      {failed ? (
        <LoadError onRetry={() => [abilities, battle].forEach((s) => s.failed && s.retry())} className="mt-4" t={t} />
      ) : !abilities.data || !battle.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : (
        <>
          <div id={getResultsId('abilities-filters')} tabIndex={-1} className="mb-3 mt-4 flex min-h-10 scroll-mt-32 outline-none items-center justify-between gap-2">
            <p role="status" className="text-sm text-slate-300">
              {list.length > 0 && x.count(list.length)}
              {!query && <span className="text-slate-400"> · {t.held.order}</span>}
            </p>
            {(query || goal) && (
              <ClearButton
                onClick={() => {
                  change(() => setQuery(''));
                  clearGoal();
                }}
              >
                {t.resetFilters}
              </ClearButton>
            )}
          </div>
          {list.length === 0 && <NoResults query={text} title={x.none} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, visible).map(({ id, ability, info }) => (
              <AbilityCard key={id} id={id} ability={ability} info={info} goal={goal} withThai={hasThai(text)} onClick={() => onSelect(id)} lang={lang} t={t} />
            ))}
          </div>
          <MoreButton left={list.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="orange" t={t} />
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {shown && (
            <Modal key={shown} label={battle.data.abilities[shown].name} closeLabel={t.closeModal} onClose={() => onSelect(null)}>
              <AbilityDetail id={shown} goal={goal} data={abilities.data} info={battle.data.abilities[shown]} names={battle.data.abilities} byDex={byDex} {...open} lang={lang} t={t} />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};
