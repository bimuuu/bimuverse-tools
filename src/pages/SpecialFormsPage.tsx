import React, { useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Search, X } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import {
  countSpecialForms,
  getSpecialForms,
  SPECIAL_FORM_FILTERS,
  type SpecialFormFilter,
} from '../utils/specialForms';
import { PokemonSprite, TypeBadge } from '../components/TypeBadge';
import { SpecialFormBadges } from '../components/forms/SpecialFormBadges';
import { PokemonDetail } from '../components/pokemon/PokemonDetail';

interface SpecialFormsPageProps {
  spawns: SpawnEntry[];
  selectedDexId: number | null;
  onSelect: (dexId: number | null) => void;
  onJumpToSpawnType: (type: PokemonType) => void;
  onJumpToPokemon: (name: string) => void;
  lang: Language;
  t: Translations;
}

const MAX_RESULTS = 48;

export const SpecialFormsPage: React.FC<SpecialFormsPageProps> = ({
  spawns,
  selectedDexId,
  onSelect,
  onJumpToSpawnType,
  onJumpToPokemon,
  lang,
  t,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SpecialFormFilter | null>(null);

  const all = useMemo(() => spawns.map((pokemon) => ({ pokemon, special: getSpecialForms(pokemon.dexId) })), [spawns]);
  const query = search.trim().toLowerCase();

  // No query: only Pokémon with something special. With a query: everyone, so "has none" is also an answer.
  const results = useMemo(() => {
    const matches = all.filter(({ pokemon, special }) => {
      if (filter && !countSpecialForms(special, filter)) return false;
      if (!query) return special !== null;
      return (
        pokemon.name.toLowerCase().includes(query) ||
        Boolean(special?.name.toLowerCase().includes(query)) ||
        String(pokemon.dexId) === query
      );
    });
    if (!query) return matches;
    return matches
      .sort((a, b) => Number(b.special !== null) - Number(a.special !== null))
      .slice(0, MAX_RESULTS);
  }, [all, filter, query]);

  const selected = selectedDexId ? all.find(({ pokemon }) => pokemon.dexId === selectedDexId) : undefined;

  const select = (dexId: number | null) => {
    onSelect(dexId);
    window.scrollTo({ top: 0 });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t.formsTitle}</h1>
        <p className="mt-1 text-sm text-slate-400">{t.formsSubtitle}</p>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (selectedDexId) onSelect(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query && results.length) select(results[0].pokemon.dexId);
            }}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2.5 pl-9 pr-9 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-violet-500"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {!selected && (
          <div role="group" aria-label={t.battleFormLabel} className="flex flex-wrap gap-2">
            {SPECIAL_FORM_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(filter === f ? null : f)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  filter === f
                    ? 'border-violet-500/70 bg-violet-500/20 text-violet-100'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {t.formsFilters[f]}
              </button>
            ))}
          </div>
        )}
      </div>

      {selected ? (
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => select(null)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              {t.formsBack}
            </button>
            <button
              type="button"
              onClick={() => onJumpToPokemon(selected.pokemon.name)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50 hover:bg-emerald-500/15 cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t.formsViewSpawn}
            </button>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
            {!selected.special && (
              <p className="mb-4 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-300">
                {t.formsNone}
              </p>
            )}
            <PokemonDetail
              key={selected.pokemon.dexId}
              pokemon={selected.pokemon}
              special={selected.special}
              startOnSpecial
              onTypeClick={onJumpToSpawnType}
              lang={lang}
              t={t}
            />
          </div>
        </div>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-12 text-center text-sm text-slate-400">
          {t.noResults}
        </div>
      ) : (
        <>
          <p className="mb-3 text-xs text-slate-400">{t.formsCount(results.length)}</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ pokemon, special }) => (
              <button
                key={pokemon.id}
                type="button"
                onClick={() => select(pokemon.dexId)}
                className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/75 p-2.5 text-left transition-colors hover:border-violet-500/50 hover:bg-slate-900 cursor-pointer"
              >
                <PokemonSprite src={pokemon.sprite} alt="" className="h-14 w-14 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-white">{special?.name ?? pokemon.name}</span>
                  <span className="mt-1 flex flex-wrap gap-1">
                    {pokemon.types.map((type) => (
                      <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                    ))}
                  </span>
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {special ? (
                      <SpecialFormBadges entry={special} />
                    ) : (
                      <span className="text-[11px] text-slate-500">{t.formsNoneShort}</span>
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
