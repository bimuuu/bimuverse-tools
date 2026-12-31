import React, { useMemo, useState } from 'react';
import { ChevronDown, Globe, MapPin, Search, Wand2, X } from 'lucide-react';
import type { AbilitiesData, AbilityOwner, BreedingSelection, Language, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ABILITY_SLOTS, countOwners, countSlots, getAbilityWays, getSlot, getWorldEffect, ownerKey, type AbilitySlot, type AbilityWayId } from '../../utils/abilities';
import { getThaiEffect } from '../../utils/battleTerms';
import { hasThai, matchPokemon } from '../../utils/searchName';
import { PokemonSprite, TypeBadge } from '../TypeBadge';
import { AbilityWay } from './AbilityWay';

interface AbilityDetailProps {
  id: string;
  data: AbilitiesData;
  info: { name: string; desc: string };
  names: Record<string, { name: string }>;
  byDex: Map<number, SpawnEntry>;
  onOpenSpawn: (name: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenBreeding: (selection: BreedingSelection) => void;
  onOpenRaid: (dexId: number) => void;
  onOpenForms: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const SHOWN = 20;
const SLOT_STYLES: Record<AbilitySlot, string> = {
  normal: 'bg-slate-700 text-white',
  hidden: 'bg-orange-300 text-slate-950',
  special: 'bg-violet-400 text-slate-950',
};

interface Row {
  key: string;
  owner: AbilityOwner;
  entry: SpawnEntry;
  types: PokemonType[];
  sprite: string;
}

/** One ability: what it does, then every Pokémon that has it and how to get it on that one. */
export const AbilityDetail: React.FC<AbilityDetailProps> = ({ id, data, info, names, byDex, onOpenSpawn, onOpenBuilds, onOpenBreeding, onOpenRaid, onOpenForms, lang, t }) => {
  const x = t.abilitiesPage;
  const ability = data.abilities[id];
  const [slot, setSlot] = useState<AbilitySlot | ''>('');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(SHOWN);
  const rows = useMemo(
    () =>
      ability.who.flatMap((owner): Row[] => {
        const entry = byDex.get(owner[0]);
        if (!entry) return [];
        const form = data.forms[ownerKey(owner)];
        return [{ key: `${ownerKey(owner)}:${owner[1]}`, owner, entry, types: form?.types ?? entry.types, sprite: form?.sprite ?? entry.sprite }];
      }),
    [ability, data, byDex],
  );
  // With a single Pokémon there is nothing to choose from.
  const [openKey, setOpenKey] = useState<string | null>(rows.length === 1 ? rows[0].key : null);
  const counts = countSlots(ability.who);
  const slots = ABILITY_SLOTS.filter((s) => counts[s]);
  const text = query.trim();
  const shown = rows.filter((r) => (!slot || getSlot(r.owner) === slot) && (!text || matchPokemon(r.entry, text) >= 0));
  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
    setOpenKey(null);
  };
  const world = getWorldEffect(id);
  const nameOf = ({ owner: [, , form], entry }: Row) => (form ? `${entry.name} (${form.replace(/-/g, ' ')})` : entry.name);

  const tell = (way: AbilityWayId, row: Row): { text: string; chance?: string; onOpen?: () => void } => {
    const [dex, , form] = row.owner;
    const key = ownerKey(row.owner);
    const name = nameOf(row);
    const own = data.normals[key];
    const how = data.hidden[key];
    const { chances, slots: seasonings, distance } = data;
    switch (way) {
      case 'always':
        return { text: x.how.always(name) };
      case 'share':
        return { text: x.how.share(name, own.filter((other) => other !== id).map((other) => names[other].name).join(', ')), chance: `1/${own.length}` };
      case 'capsule':
        return { text: x.how.capsule };
      case 'meal': {
        const wild = byDex.get(how.wild!)?.name ?? row.entry.name;
        return { text: `${x.how.meal(wild, seasonings, chances.sauce, distance)}${how.wild === dex ? '' : ` ${x.how.evolve(row.entry.name)}`}`, chance: `~${Math.round(chances.sauce * seasonings)}%` };
      }
      case 'patch':
        return { text: x.how.patch, chance: '100%' };
      case 'raid':
        return { text: x.how.raid, chance: `${chances.raid}%`, onOpen: () => onOpenRaid(dex) };
      case 'breed':
        return { text: x.how.breed(how.breed!), chance: '60%', onOpen: () => onOpenBreeding({ dexId: dex, form, hidden: true }) };
      case 'fish':
        return { text: x.how.fish, chance: `${chances.bait}%` };
      case 'form': {
        const { item, move } = data.forms[key];
        return { text: item ? x.how.formItem(item) : move ? x.how.formMove(move) : x.how.form, onOpen: () => onOpenForms(dex) };
      }
    }
  };

  return (
    <article className="flex flex-col gap-4">
      <header className="pr-14">
        <h2 className="text-2xl font-extrabold text-white">{info.name}</h2>
        {lang === 'th' && ability.th && <p className="text-sm text-slate-400">{ability.th}</p>}
        <p className="mt-2.5 text-base leading-relaxed text-slate-100">{(lang === 'th' && getThaiEffect('ability', id)) || info.desc}</p>
      </header>
      {world && (
        <p className="flex gap-3 rounded-xl border border-emerald-400/50 bg-emerald-400/10 p-3 text-sm leading-relaxed text-emerald-50">
          <Globe className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <span>
            <strong className="block font-bold text-white">{x.worldTitle}</strong>
            {x.world[world]}
          </span>
        </p>
      )}

      <section aria-labelledby="ability-owners">
        <h3 id="ability-owners" className="text-base font-bold text-white">
          {x.whoTitle(countOwners(ability.who))}
        </h3>
        {rows.length > 1 && <p className="mt-0.5 text-sm text-slate-400">{x.whoHint}</p>}
        {(slots.length > 1 || rows.length > 6) && (
          <div className="mt-3 flex flex-col gap-3">
            {slots.length > 1 && (
              <div role="group" aria-label={x.slotLabel} className="flex flex-wrap gap-1.5">
                {(['', ...slots] as (AbilitySlot | '')[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={slot === s}
                    onClick={() => change(() => setSlot(s))}
                    className={`min-h-10 rounded-lg border px-3 text-sm font-semibold cursor-pointer ${
                      slot === s ? 'border-orange-300 bg-orange-300 text-slate-950' : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {s ? x.slots[s] : t.moveSources.all} <span className="font-normal">{s ? counts[s] : countOwners(ability.who)}</span>
                  </button>
                ))}
              </div>
            )}
            {rows.length > 6 && (
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => change(() => setQuery(e.target.value))}
                  placeholder={t.movesPage.pokemonPlaceholder}
                  aria-label={t.movesPage.pokemonLabel}
                  autoComplete="off"
                  className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/90 pl-9 pr-11 text-sm text-white placeholder-slate-400 outline-none focus:border-orange-300"
                />
                {query && (
                  <button type="button" onClick={() => change(() => setQuery(''))} aria-label={t.clearSearch} className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {shown.length === 0 && <p className="mt-3 rounded-xl border border-dashed border-slate-700 px-4 py-6 text-center text-sm text-slate-300">{t.movesPage.noPokemon}</p>}
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {shown.slice(0, visible).map((r) => {
            const open = openKey === r.key;
            const kind = getSlot(r.owner);
            const [dex, , form] = r.owner;
            const ways = open ? getAbilityWays(data, r.owner) : [];
            return (
              <li key={r.key} className={open ? 'rounded-2xl border border-orange-300/50 bg-orange-300/5 p-1.5 sm:col-span-2' : ''}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenKey(open ? null : r.key)}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-950/50 px-2.5 py-2 text-left hover:border-orange-300/60 hover:bg-slate-800/60 cursor-pointer"
                >
                  <PokemonSprite src={r.sprite} alt="" className="h-12 w-12 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-white">{nameOf(r)}</span>
                    {hasThai(text) && <span className="block truncate text-xs text-slate-400">{r.entry.th}</span>}
                    <span className="mt-1 flex flex-wrap gap-1">
                      {r.types.map((v) => (
                        <TypeBadge key={v} type={v} label={t.typeNames[v]} />
                      ))}
                    </span>
                  </span>
                  <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${SLOT_STYLES[kind]}`}>{x.slots[kind]}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="mt-1.5 flex flex-col gap-1.5">
                    {ways.map((way, i) => (
                      <AbilityWay key={way} way={way} {...tell(way, r)} easiest={i === 0 && ways.length > 1} t={t} />
                    ))}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenBuilds(dex, kind === 'special' ? undefined : form)}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-teal-500/50 bg-teal-500/15 px-2 text-xs font-semibold text-teal-100 hover:bg-teal-500/25 cursor-pointer"
                      >
                        <Wand2 className="h-4 w-4 shrink-0" />
                        {t.search.actions.builds}
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenSpawn(r.entry.name)}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-2 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/25 cursor-pointer"
                      >
                        <MapPin className="h-4 w-4 shrink-0" />
                        {t.search.actions.spawns}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {shown.length > visible && (
          <button type="button" onClick={() => setVisible(visible + SHOWN * 2)} className="mt-3 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-800/60 text-sm font-semibold text-slate-200 hover:border-orange-300/60 hover:text-white cursor-pointer">
            {t.loadMore} ({shown.length - visible})
          </button>
        )}
      </section>
    </article>
  );
};
