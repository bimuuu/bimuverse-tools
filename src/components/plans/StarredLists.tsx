import React, { useContext } from 'react';
import { Star as StarIcon } from 'lucide-react';
import type { Language, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenBerryContext, OpenItemContext } from '../../utils/openItem';
import { useItems } from '../../utils/pokemonDetails';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { ItemIcon } from '../items/ItemIcon';
import { LoadError } from '../LoadError';
import { PlanButtons } from '../pokemon/PlanButtons';
import { TypeBadge } from '../TypeBadge';

const COVER = 'after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-white cursor-pointer';

const Unstar: React.FC<{ name: string; onClick: () => void; t: Translations }> = ({ name, onClick, t }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`${t.stars.remove}: ${name}`}
    title={t.stars.remove}
    className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center self-start rounded-xl bg-slate-950/50 text-yellow-300 hover:bg-slate-950/80 cursor-pointer"
  >
    <StarIcon className="h-5 w-5" fill="currentColor" />
  </button>
);

interface StarredPokemonProps {
  list: SpawnEntry[];
  onOpen: (entry: SpawnEntry) => void;
  onOpenBuilds: (dexId: number) => void;
  onRemove: (star: number, name: string) => void;
  t: Translations;
}

/** Pokémon the player starred; the card opens the details. */
export const StarredPokemon: React.FC<StarredPokemonProps> = ({ list, onOpen, onOpenBuilds, onRemove, t }) => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {list.map((entry) => {
      const look = TYPE_LOOKS[entry.types[0] ?? 'normal'];
      const Mark = look.icon;
      return (
        <li key={entry.id} className={`relative flex flex-col gap-3 overflow-hidden rounded-2xl border-2 bg-slate-900 bg-gradient-to-b p-3 ${look.frame} ${look.band}`}>
          <Mark aria-hidden className={`absolute -right-4 top-6 h-28 w-28 opacity-15 ${look.mark}`} />
          <div className="relative flex flex-1 items-center gap-3">
            <span className="shrink-0 rounded-xl bg-slate-950/50 p-1.5">
              <BigSprite src={entry.sprite} className="h-20 w-20" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-slate-100">#{String(entry.dexId).padStart(4, '0')}</span>
              <h3 className="text-lg font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{entry.name}</h3>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {entry.types.map((type) => (
                  <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                    <TypeBadge type={type} label={t.typeNames[type]} />
                  </span>
                ))}
              </div>
            </div>
            <Unstar name={entry.name} onClick={() => onRemove(entry.dexId!, entry.name)} t={t} />
          </div>
          <button type="button" aria-label={`${t.detailOpen}: ${entry.name}`} onClick={() => onOpen(entry)} className={`absolute inset-0 ${COVER}`} />
          <PlanButtons dexId={entry.dexId!} name={entry.name} onOpenBuilds={onOpenBuilds} onHunted={() => undefined} t={t} />
        </li>
      );
    })}
  </ul>
);

interface StarredItemsProps {
  ids: string[];
  onRemove: (star: string, name: string) => void;
  lang: Language;
  t: Translations;
}

/** Items the player starred; the card tells how to get one. */
export const StarredItems: React.FC<StarredItemsProps> = ({ ids, onRemove, lang, t }) => {
  const { data, failed, retry } = useItems();
  const openItem = useContext(OpenItemContext);
  const openBerry = useContext(OpenBerryContext);
  if (failed) return <LoadError onRetry={retry} t={t} />;
  if (!data) return <div role="status" aria-label={t.detailsLoading} className="h-40 animate-pulse rounded-2xl bg-slate-800/60" />;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {ids.map((id) => {
        const item = data.items[id];
        if (!item) return null; // no longer in the modpack
        return (
          <li key={id} className="relative flex items-center gap-3 rounded-2xl border-2 border-amber-300/50 bg-slate-900 bg-gradient-to-r from-amber-500/35 to-amber-500/5 p-3 hover:border-amber-200">
            <span className="shrink-0 rounded-xl bg-slate-950/50 p-2">
              <ItemIcon id={id} className="h-12 w-12" />
            </span>
            <span className="min-w-0 flex-1">
              <button type="button" onClick={() => (item.grow && id.endsWith('_berry') ? openBerry : openItem)(id)} className={`block text-left text-base font-extrabold leading-tight text-white [overflow-wrap:anywhere] ${COVER}`}>
                {item.name}
              </button>
              {lang === 'th' && item.th && <span className="mt-0.5 block text-sm text-slate-200">{item.th}</span>}
            </span>
            <Unstar name={item.name} onClick={() => onRemove(id, item.name)} t={t} />
          </li>
        );
      })}
    </ul>
  );
};
