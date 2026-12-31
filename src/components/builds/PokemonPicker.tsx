import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { hasThai, matchPokemon } from '../../utils/searchName';
import { PokemonSprite, TypeBadge } from '../TypeBadge';

interface PokemonPickerProps {
  spawns: SpawnEntry[];
  label: string;
  selected: SpawnEntry | undefined;
  onSelect: (dexId: number) => void;
  t: Translations;
}

const MAX_RESULTS = 8;

/** Search box that shows the chosen Pokémon until the user types. */
export const PokemonPicker: React.FC<PokemonPickerProps> = ({ spawns, label, selected, onSelect, t }) => {
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const matches = useMemo(() => {
    const text = query?.trim() ?? '';
    if (!text) return [];
    return spawns
      .map((s) => ({ s, rank: s.dexId ? matchPokemon(s, text) : -1 }))
      .filter(({ rank }) => rank >= 0)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, MAX_RESULTS)
      .map(({ s }) => s);
  }, [spawns, query]);

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setQuery(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const choose = (entry: SpawnEntry | undefined) => {
    if (!entry?.dexId) return;
    onSelect(entry.dexId);
    setQuery(null);
  };
  const open = Boolean(query?.trim());

  return (
    <div ref={boxRef} className="relative">
      <label htmlFor="builds-pokemon" className="mb-1 block text-[12px] font-medium text-slate-400">
        {label}
      </label>
      <Search className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 text-slate-400" />
      <input
        id="builds-pokemon"
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls="builds-pokemon-list"
        aria-activedescendant={open && matches[active] ? `builds-option-${matches[active].dexId}` : undefined}
        autoComplete="off"
        value={query ?? selected?.name ?? ''}
        placeholder={t.searchPlaceholder}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((i) => Math.max(0, Math.min(matches.length - 1, i + step)));
          } else if (e.key === 'Enter') choose(matches[active]);
          else if (e.key === 'Escape') setQuery(null);
          else if (e.key === 'Tab') setQuery(null);
        }}
        className="w-full rounded-xl border border-slate-700/80 bg-slate-950/90 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-teal-500"
      />
      {open && (
        <ul
          id="builds-pokemon-list"
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
        >
          {matches.map((s, idx) => (
            <li
              key={s.id}
              id={`builds-option-${s.dexId}`}
              role="option"
              aria-selected={idx === active}
              onPointerEnter={() => setActive(idx)}
              onClick={() => choose(s)}
              className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 ${idx === active ? 'bg-slate-800' : ''}`}
            >
              <PokemonSprite src={s.sprite} alt="" className="h-8 w-8 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-white">{s.name}</span>
                {hasThai(query ?? '') && <span className="block truncate text-xs text-slate-400">{s.th}</span>}
              </span>
              <span className="flex shrink-0 gap-1">
                {s.types.map((type) => (
                  <TypeBadge key={type} type={type} label={t.typeNames[type]} />
                ))}
              </span>
            </li>
          ))}
          {matches.length === 0 && <li className="px-3 py-3 text-center text-xs text-slate-400">{t.quickPokemonNoMatch}</li>}
        </ul>
      )}
    </div>
  );
};
