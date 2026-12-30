import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { DropsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatAmount, formatChance, formatRange, getPastureRate, type DropItem, type DropSource } from '../../utils/drops';
import { Modal } from '../Modal';
import { PokemonSprite } from '../TypeBadge';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';
import { PastureNotes } from './DropTables';

const PAGE_SIZE = 30;

interface ItemSourcesModalProps {
  item: DropItem;
  data: DropsData;
  onClose: () => void;
  onOpenPokemon: (source: DropSource) => void;
  onViewSpawn: (name: string) => void;
  lang: Language;
  t: Translations;
}

/** Every Pokémon and pasture job that gives an item, best first. */
export const ItemSourcesModal: React.FC<ItemSourcesModalProps> = ({ item, data, onClose, onOpenPokemon, onViewSpawn, lang, t }) => {
  const [visible, setVisible] = useState(PAGE_SIZE);
  return (
    <Modal label={item.name} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4">
        <div className="pr-12">
          <div className="flex items-center gap-3">
            <ItemIcon id={item.id} className="h-12 w-12" />
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-white">{item.name}</h2>
              {lang === 'th' && item.th && <p className="text-sm text-slate-400">{item.th}</p>}
            </div>
          </div>
          {item.noPasture && <p className="mt-1 text-sm text-amber-200">{t.drops.noPastureNote}</p>}
          <OpenItemButton id={item.id} t={t} />
        </div>

        {item.jobs.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-sm font-semibold text-slate-200">{t.drops.fromJobs}</h3>
            <ul className="flex flex-col gap-1.5">
              {item.jobs.map(({ group, job, row: [, chance, min, max] }) => (
                <li key={job.id} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm">
                  <span className="font-semibold text-slate-100">{group.text.text[lang].name}</span>
                  <span className="text-xs text-slate-300">
                    {[t.drops.perRound(formatChance(chance)), t.drops.pieces(formatRange(min, max)), job.cooldown && t.drops.every(job.cooldown)]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.sources.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-sm font-semibold text-slate-200">{t.drops.fromPokemon(item.sources.length)}</h3>
            <ul className="flex flex-col gap-1.5">
              {item.sources.slice(0, visible).map((source, i) => {
                const { pokemon, form, place, row } = source;
                const rate = getPastureRate(data, row);
                const [, chance, min, max] = row;
                return (
                  <li key={i} className="flex items-stretch gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenPokemon(source)}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 py-1 pl-1.5 pr-3 text-left transition-colors hover:border-slate-600 cursor-pointer"
                    >
                      <PokemonSprite src={pokemon.sprite} alt="" className="h-11 w-11 shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white">
                          {pokemon.name}
                          {form && ` (${form.replace(/-/g, ' ')})`}
                        </span>
                        <span className="block text-xs text-slate-400">
                          {place ? t.drops.places[place] : t.rarityLabel(pokemon.rarity)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs text-slate-400">
                        {rate !== null && (
                          <span className="block">
                            <span className="font-mono text-sm font-bold text-lime-300">{formatAmount(rate)}</span> {t.drops.perHour}
                          </span>
                        )}
                        <span className="block">{t.drops.onDefeat(formatChance(chance), formatRange(min, max))}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onViewSpawn(pokemon.name)}
                      aria-label={`${t.formsViewSpawn}: ${pokemon.name}`}
                      title={t.formsViewSpawn}
                      className="flex w-11 shrink-0 items-center justify-center rounded-xl border border-slate-800 text-emerald-300 hover:border-emerald-500/50 hover:bg-emerald-500/15 cursor-pointer"
                    >
                      <MapPin className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {visible < item.sources.length && (
              <button
                type="button"
                onClick={() => setVisible((n) => n + PAGE_SIZE)}
                className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900 py-2 text-sm font-semibold text-slate-100 hover:border-lime-500/60 cursor-pointer"
              >
                {t.loadMore} ({item.sources.length - visible})
              </button>
            )}
          </section>
        )}
        <PastureNotes data={data} t={t} />
      </article>
    </Modal>
  );
};
