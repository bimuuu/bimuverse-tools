import React from 'react';
import { ArrowRight, ChevronDown, Gem, Hand, HandHelping, MapPin, type LucideIcon } from 'lucide-react';
import type { EvolutionData, EvolutionTarget, Language, PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { EVOLUTION_ITEM_GROUPS, type EvolutionItem, type EvolutionItemGroup } from '../../utils/evolutionWays';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { IngredientTiles } from '../items/IngredientTiles';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';
import type { StepTexts } from './EvolutionStepCard';

const GROUP_ICONS: Record<EvolutionItemGroup, [LucideIcon, string]> = {
  stone: [Gem, 'text-cyan-300'],
  use: [Hand, 'text-amber-300'],
  hold: [HandHelping, 'text-pink-300'],
};
/** Pokémon shown on a card. */
const SHOWN = 3;

/** The type most of the results have gives the item its colour. */
function getItemType({ steps }: EvolutionItem, typesOf: (target: EvolutionTarget) => PokemonType[]): PokemonType {
  const counts = new Map<PokemonType, number>();
  for (const { to } of steps) for (const type of typesOf(to)) counts.set(type, (counts.get(type) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'normal';
}

const ItemCard: React.FC<{ item: EvolutionItem; texts: StepTexts; onSelect: (id: string) => void }> = ({ item, texts, onSelect }) => {
  const { data, nameOf, spriteOf, typesOf, lang, t } = texts;
  const { frame, band } = TYPE_LOOKS[getItemType(item, typesOf)];
  const { name, th } = data.items[item.id];
  const [first] = item.steps;
  const single = item.steps.length === 1;
  const users = [...new Map(item.steps.map(({ from }) => [from.join('/'), from])).values()].slice(0, SHOWN);
  const sprite = (target: EvolutionTarget) => <BigSprite key={target.join('/')} src={spriteOf(target)} className="h-10 w-10 sm:h-14 sm:w-14" />;
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className={`flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border-2 bg-slate-900 text-left shadow-lg card-lift cursor-pointer ${frame}`}
    >
      <span className={`flex w-full flex-1 flex-col items-start gap-2 bg-gradient-to-r p-2.5 sm:flex-row sm:items-center sm:gap-3 sm:p-3 ${band}`}>
        <span className="shrink-0 rounded-xl bg-slate-950/50 p-1.5">
          <ItemIcon id={item.id} className="h-9 w-9 sm:h-11 sm:w-11" />
        </span>
        <span className="w-full min-w-0 sm:flex-1">
          <span className="block break-words text-sm font-extrabold leading-tight text-white sm:text-base">{name}</span>
          {lang === 'th' && th && <span className="mt-0.5 block text-xs text-slate-100">{th}</span>}
        </span>
      </span>
      <span className="flex w-full flex-col items-center gap-2 px-2 py-3">
        <span className="flex items-center justify-center gap-1.5 sm:gap-3">
          {single ? (
            <>
              {sprite(first.from)}
              <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-cyan-300" />
              {sprite(first.to)}
            </>
          ) : (
            users.map(sprite)
          )}
        </span>
        <span className="w-full break-words text-center text-xs font-semibold leading-snug text-slate-200">
          {single ? `${nameOf(...first.from)} → ${nameOf(...first.to)}` : t.evolution.usedBy(item.steps.length)}
        </span>
      </span>
    </button>
  );
};

/** Evolution items by what one does with them, each with the Pokémon that need it. */
export const EvolutionItemList: React.FC<{ items: EvolutionItem[]; texts: StepTexts; onSelect: (id: string) => void }> = ({ items, texts, onSelect }) => (
  <div className="mt-5 flex flex-col gap-7">
    {EVOLUTION_ITEM_GROUPS.map((group) => {
      const list = items.filter((item) => item.group === group);
      if (!list.length) return null;
      const [Icon, color] = GROUP_ICONS[group];
      const [title, hint] = texts.t.evolution.groups[group];
      return (
        <section key={group} aria-labelledby={`evolution-${group}`}>
          <div className="mb-3 flex items-center gap-2.5">
            <span aria-hidden className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 ${color}`}>
              <Icon className="h-5.5 w-5.5" />
            </span>
            <div className="min-w-0">
              <h2 id={`evolution-${group}`} className="text-lg font-extrabold leading-tight text-white">
                {title} <span className="text-sm font-semibold text-slate-400">{list.length}</span>
              </h2>
              <p className="text-sm text-slate-300">{hint}</p>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
            {list.map((item) => (
              <li key={item.id} className="min-w-0">
                <ItemCard item={item} texts={texts} onSelect={onSelect} />
              </li>
            ))}
          </ul>
        </section>
      );
    })}
  </div>
);

/** The chosen item, with where to get it folded: the Pokémon below are what was asked for. */
export const EvolutionItemBanner: React.FC<{ item: EvolutionItem; data: EvolutionData; texts: StepTexts; lang: Language; t: Translations }> = ({ item, data, texts, lang, t }) => {
  const b = t.breeding;
  const { icon: Icon, frame, band, mark } = TYPE_LOOKS[getItemType(item, texts.typesOf)];
  const { name, th, shop, recipe, pot, makes, drops, found } = data.items[item.id];
  const facts = [
    ...(shop ? [b.buy(shop.price, (lang === 'th' && shop.th) || shop.en)] : []),
    ...(drops ? [b.dropsFrom(drops.map((dex) => texts.nameOf(dex)).join(', '))] : []),
    ...(found?.length ? [b.alsoIn(found.map((place) => b.places[place]).join(', '))] : []),
  ];
  return (
    <div className={`overflow-hidden rounded-2xl border-2 bg-slate-900 ${frame}`}>
      <div className={`relative flex items-center gap-3 overflow-hidden bg-gradient-to-r p-3 sm:gap-4 sm:p-4 ${band}`}>
        <Icon aria-hidden className={`absolute -bottom-8 -right-6 h-36 w-36 opacity-15 ${mark}`} />
        <span className="relative shrink-0 rounded-2xl bg-slate-950/50 p-2">
          <ItemIcon id={item.id} className="h-14 w-14 sm:h-16 sm:w-16" />
        </span>
        <div className="relative min-w-0 flex-1">
          <h2 className="break-words text-xl font-extrabold leading-tight text-white sm:text-2xl">{name}</h2>
          {lang === 'th' && th && <p className="text-sm text-slate-100">{th}</p>}
          <p className="mt-1 text-sm font-semibold text-white">{t.evolution.usedBy(item.steps.length)}</p>
        </div>
      </div>
      <details className="group">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold text-slate-100 hover:text-white [&::-webkit-details-marker]:hidden">
          <MapPin aria-hidden className="h-4 w-4 shrink-0 text-amber-300" />
          <span className="flex-1">{b.whereToGet}</span>
          <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid gap-4 border-t border-slate-800 p-4 md:grid-cols-2">
          {recipe && (
            <div>
              <p className="mb-2 text-sm font-semibold text-white">{pot ? b.cook : makes ? b.craftMakes(makes) : b.craft}</p>
              <IngredientTiles items={data.items} parts={recipe} lang={lang} t={t} />
            </div>
          )}
          <div className="flex flex-col items-start gap-2 text-sm leading-relaxed text-slate-200">
            {facts.map((fact) => (
              <p key={fact}>{fact}</p>
            ))}
            <OpenItemButton id={item.id} t={t} />
          </div>
        </div>
      </details>
    </div>
  );
};
