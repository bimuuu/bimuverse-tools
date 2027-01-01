import React, { useMemo, useState } from 'react';
import { Globe } from 'lucide-react';
import type { AbilitiesData, AbilityGoal, AbilityOwner, BreedingSelection, Language, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ABILITY_SLOTS, countOwners, countSlots, countUsed, getAbilityWays, getRecommended, getSlot, getWorldEffect, ownerKey, type AbilitySlot, type AbilityWayId } from '../../utils/abilities';
import { getThaiEffect } from '../../utils/battleTerms';
import { hasThai, matchPokemon } from '../../utils/searchName';
import { getAbilityLook } from '../cardLooks';
import { Choice } from '../Choices';
import { WindowHeader } from '../WindowParts';
import { BasicsButton } from '../basics/BasicsButton';
import { AbilityWay } from './AbilityWay';
import { SearchBox } from '../SearchBox';
import { MoreButton } from '../MoreButton';
import { GoToButtons } from '../pokemon/GoToButtons';
import { PokemonRow } from '../pokemon/PokemonRow';

interface AbilityDetailProps {
  id: string;
  /** What it was searched for; gives the colour, as on its card. */
  goal: AbilityGoal | '';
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
  /** Its recommended sets use this ability. */
  recommended: boolean;
}

/** One ability: what it does, then every Pokémon that has it and how to get it on that one. */
export const AbilityDetail: React.FC<AbilityDetailProps> = ({ id, goal, data, info, names, byDex, onOpenSpawn, onOpenBuilds, onOpenBreeding, onOpenRaid, onOpenForms, lang, t }) => {
  const x = t.abilitiesPage;
  const ability = data.abilities[id];
  const [slot, setSlot] = useState<AbilitySlot | ''>('');
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(SHOWN);
  const rows = useMemo(() => {
    const best = getRecommended(ability);
    return [...best, ...ability.who.filter((owner) => !best.includes(owner))].flatMap((owner): Row[] => {
      const entry = byDex.get(owner[0]);
      if (!entry) return [];
      const form = data.forms[ownerKey(owner)];
      return [{ key: `${ownerKey(owner)}:${owner[1]}`, owner, entry, types: form?.types ?? entry.types, sprite: form?.sprite ?? entry.sprite, recommended: best.includes(owner) }];
    });
  }, [ability, data, byDex]);
  // With a single Pokémon there is nothing to choose from.
  const [openKey, setOpenKey] = useState<string | null>(rows.length === 1 ? rows[0].key : null);
  const counts = countSlots(ability.who);
  const used = countUsed(ability);
  const slots = ABILITY_SLOTS.filter((s) => counts[s]);
  const text = query.trim();
  const shown = rows.filter((r) => (!slot || getSlot(r.owner) === slot) && (!text || matchPokemon(r.entry, text) >= 0));
  const change = (set: () => void) => {
    set();
    setVisible(SHOWN);
    setOpenKey(null);
  };
  const world = getWorldEffect(id);
  const look = getAbilityLook(ability.goals, goal);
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
      <WindowHeader look={look} icon={look.icon} title={info.name} subtitle={lang === 'th' ? ability.th : undefined} note={ability.goals?.map((g) => x.goals[g]).join(' · ')} />
      <p className="text-base leading-relaxed text-slate-100">{(lang === 'th' && getThaiEffect('ability', id)) || info.desc}</p>
      <BasicsButton id={id} desc={info.desc} t={t} />
      {world && (
        <p className="flex gap-3 rounded-xl bg-emerald-400/15 p-3 text-sm leading-relaxed text-emerald-50">
          <Globe className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
          <span>
            <strong className="block font-bold text-white">{x.worldTitle}</strong>
            {x.world[world]}
          </span>
        </p>
      )}

      <section aria-labelledby="ability-owners">
        <h3 id="ability-owners" className="text-lg font-bold text-white">
          {x.whoTitle(countOwners(ability.who))}
        </h3>
        {used > 0 && rows.length > 1 && (
          <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-200">
            <span className="rounded-md bg-emerald-300 px-2 py-0.5 text-[13px] font-bold text-slate-950">{t.held.users(used)}</span>
            {x.usedFirst}
          </p>
        )}
        {rows.length > 1 && <p className="mt-1 text-sm text-slate-300">{x.whoHint}</p>}
        {(slots.length > 1 || rows.length > 6) && (
          <div className="mt-3 flex flex-col gap-3">
            {slots.length > 1 && (
              <div role="group" aria-label={x.slotLabel} className="flex flex-wrap gap-1.5">
                {(['', ...slots] as (AbilitySlot | '')[]).map((s) => (
                  <Choice key={s} active={slot === s} accent="orange" onClick={() => change(() => setSlot(s))}>
                    {s ? x.slots[s] : t.moveSources.all} <span className="tabular-nums opacity-75">{s ? counts[s] : countOwners(ability.who)}</span>
                  </Choice>
                ))}
              </div>
            )}
            {rows.length > 6 && (
              <SearchBox value={query} onChange={(value) => change(() => setQuery(value))} placeholder={t.movesPage.pokemonPlaceholder} label={t.movesPage.pokemonLabel} small accent="orange" t={t} />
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
              <PokemonRow
                key={r.key}
                name={nameOf(r)}
                otherName={hasThai(text) ? r.entry.th : undefined}
                sprite={r.sprite}
                types={r.types}
                note={r.recommended && <span className="inline-block rounded-md bg-emerald-300 px-2 py-0.5 text-xs font-bold text-slate-950">{x.recommended}</span>}
                side={<span className={`max-w-16 shrink-0 rounded-md px-2 py-0.5 text-center text-xs font-bold leading-tight sm:max-w-none ${SLOT_STYLES[kind]}`}>{x.slots[kind]}</span>}
                open={open}
                onToggle={() => setOpenKey(open ? null : r.key)}
                accent="orange"
                t={t}
              >
                {ways.map((way, i) => (
                  <AbilityWay key={way} way={way} {...tell(way, r)} easiest={i === 0 && ways.length > 1} t={t} />
                ))}
                <GoToButtons onOpenBuilds={() => onOpenBuilds(dex, kind === 'special' ? undefined : form)} onOpenSpawn={() => onOpenSpawn(r.entry.name)} t={t} />
              </PokemonRow>
            );
          })}
        </ul>
        <MoreButton left={shown.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="orange" className="mt-3" t={t} />
      </section>
    </article>
  );
};
