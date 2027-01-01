import React, { useContext, useState } from 'react';
import { Ban, Flame, PackageSearch, RotateCcw } from 'lucide-react';
import type { HeldCard, HeldData } from '../../types';
import { HELD_TOPICS } from '../../utils/basics';
import { OpenItemContext } from '../../utils/openItem';
import { BasicsTopicButton } from '../basics/BasicsButton';
import { ItemIcon } from '../items/ItemIcon';
import { ItemWays } from '../items/ItemWays';
import type { WayTexts } from '../items/WayDetails';
import { StarButton } from '../StarButton';
import { PokemonSprite } from '../TypeBadge';
import { MoreButton } from '../MoreButton';

interface HeldDetailProps {
  card: HeldCard;
  forms: HeldData['forms'];
  /** Which item of a group to start with. */
  start: number;
  texts: WayTexts;
  onOpenDrops: (id: string) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
}

const SHOWN = 12;
const BOX = 'flex gap-3 rounded-xl border p-3 text-sm leading-relaxed';

/** One held item: what it does, whether it is lost, every way to get it, and who suits it. */
export const HeldDetail: React.FC<HeldDetailProps> = ({ card, forms, start, texts, onOpenDrops, onOpenBuilds }) => {
  const { data, pokemonOf, lang, t } = texts;
  const x = t.held;
  const openItem = useContext(OpenItemContext);
  const [at, setAt] = useState(start);
  const [visible, setVisible] = useState(SHOWN);
  const id = card.items[at];
  const item = data.items[id];
  const group = card.items.length > 1;
  const who = card.who[at].flatMap(([dex, form]) => {
    const entry = pokemonOf(dex);
    if (!entry) return [];
    return [{ dex, form, name: form ? `${entry.name} (${form.replace(/-/g, ' ')})` : entry.name, sprite: (form && forms[`${dex}/${form}`]) || entry.sprite }];
  });
  const effect = group && card.id !== 'power_items' ? (lang === 'th' && item.descTh) || item.desc : card[lang];

  return (
    <article className="flex flex-col gap-4 text-sm text-slate-200">
      <header className="relative min-h-24 pr-12">
        <StarButton key={id} star={id} name={item.name} className="right-0 top-13" t={t} />
        <div className="flex items-center gap-3">
          <span className="shrink-0 rounded-xl bg-slate-950/60 p-2">
            <ItemIcon id={id} className="h-14 w-14" />
          </span>
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold leading-tight text-white">{item.name}</h2>
            {lang === 'th' && item.th && <p className="text-sm text-slate-400">{item.th}</p>}
          </div>
        </div>
        <p className="mt-3 text-base leading-relaxed text-slate-100">{group ? effect!.split(' · ')[0] : effect}</p>
        {card.only && <p className="mt-1 font-bold text-amber-200">{x.only(card.only)}</p>}
        {HELD_TOPICS[card.id] && <BasicsTopicButton topic={HELD_TOPICS[card.id]} className="mt-1" t={t} />}
      </header>

      {group && (
        <div>
          <h3 className="mb-2 text-sm font-bold text-white">{x.pick}</h3>
          <div role="group" aria-label={x.pick} className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {card.items.map((other, i) => (
              <button
                key={other}
                type="button"
                aria-pressed={i === at}
                onClick={() => {
                  setAt(i);
                  setVisible(SHOWN);
                }}
                className={`flex min-h-12 min-w-0 items-center gap-2 rounded-xl border-2 px-2 py-1 text-left cursor-pointer ${
                  i === at ? 'border-red-300 bg-red-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-red-300/70'
                }`}
              >
                <ItemIcon id={other} className="h-8 w-8" />
                <span className="min-w-0 text-[13px] font-semibold leading-tight">
                  {data.items[other].name}
                  {card.notes && <span className={`block text-xs font-medium ${i === at ? 'text-slate-800' : 'text-slate-300'}`}>{card.notes[i][lang === 'th' ? 1 : 0]}</span>}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {card.none && (
        <p className={`${BOX} border-slate-600 bg-slate-800/60`}>
          <Ban className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
          {x.noneNote}
        </p>
      )}
      {card.gone && (
        <p className={`${BOX} ${card.gone.length ? 'border-rose-400/50 bg-rose-400/10 text-rose-50' : 'border-slate-700 bg-slate-950/50'}`}>
          {card.gone.length ? <Flame className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" /> : <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />}
          <span>{card.gone.length === 0 ? x.keptNote : card.gone.length === 3 ? x.lostNote.always : card.gone.includes('wild') ? x.lostNote.notPlayers : x.lostNote.notWild}</span>
        </p>
      )}

      <h3 className="-mb-2 text-base font-bold text-white">{x.waysTitle}</h3>
      <ItemWays key={id} id={id} texts={texts} onOpenItem={openItem} onOpenDrops={onOpenDrops} />
      <button type="button" onClick={() => openItem(id)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-300/40 bg-amber-300/10 px-3 font-semibold text-amber-100 hover:bg-amber-300/20 cursor-pointer">
        <PackageSearch className="h-4 w-4 shrink-0" />
        {x.openFinder}
      </button>

      {who.length > 0 && (
        <section>
          <h3 className="text-base font-bold text-white">{x.whoTitle(who.length)}</h3>
          <p className="mb-2 mt-0.5 text-sm text-slate-400">{x.whoHint}</p>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {who.slice(0, visible).map((p) => (
              <li key={`${p.dex}/${p.form}`}>
                <button
                  type="button"
                  onClick={() => onOpenBuilds(p.dex, p.form)}
                  className="flex h-full w-full flex-col items-center gap-1 rounded-xl bg-slate-800/80 px-1 pb-2 pt-1.5 text-center hover:bg-slate-700 cursor-pointer"
                >
                  <PokemonSprite src={p.sprite} alt="" className="h-16 w-16" />
                  <span className="w-full break-words text-xs font-bold leading-tight text-white">{p.name}</span>
                </button>
              </li>
            ))}
          </ul>
          <MoreButton left={who.length - visible} onClick={() => setVisible(visible + SHOWN * 2)} accent="red" className="mt-2" t={t} />
        </section>
      )}
    </article>
  );
};
