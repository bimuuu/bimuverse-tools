import React, { useContext } from 'react';
import { ChevronDown, PackageSearch, Utensils } from 'lucide-react';
import type { BerriesData, Berry, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { berryYield, biomesOfBerry, crossesFor, type Cross } from '../../utils/berries';
import { formatBattleTermName } from '../../utils/battleTerms';
import { OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';
import { Modal } from '../Modal';
import { StarButton } from '../StarButton';
import { BerryPicture } from './BerryPicture';
import { CrossSteps } from './CrossSteps';

const CHIP = 'inline-flex min-h-10 sm:min-h-9 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1 text-left text-xs font-semibold text-slate-200 hover:border-blue-300/60 hover:text-white cursor-pointer';
const ROW = 'rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2';
const MADE_SHOWN = 8;

const Fold: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <details className="group rounded-xl border border-slate-800">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden">
      {title}
      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
    </summary>
    <div className="px-2 pb-2">{children}</div>
  </details>
);

interface BerryModalProps {
  data: BerriesData;
  berry: Berry;
  routes: Map<string, Cross[]>;
  onClose: () => void;
  onOpenBerry: (id: string) => void;
  onOpenFood: () => void;
  lang: Language;
  t: Translations;
}

/** How to get one berry, how to grow it well and what it is for, in that order. */
export const BerryModal: React.FC<BerryModalProps> = ({ data, berry, routes, onClose, onOpenBerry, onOpenFood, lang, t }) => {
  const b = t.berries;
  const openItem = useContext(OpenItemContext);
  const local = (x: { name: string; th?: string }) => (lang === 'th' && x.th) || x.name;
  const biomes = biomesOfBerry(data, berry).map(local).join(', ');
  const route = routes.get(berry.id)!;
  const crosses = crossesFor(data, routes, berry.id);
  const otherPairs = route.length ? crosses.filter((c) => ![c.a, c.b].every((x) => [route[route.length - 1].a, route[route.length - 1].b].includes(x))) : crosses;
  const amount = berryYield(berry);
  const known = new Map(data.berries.map((x) => [x.id, x]));
  const bait = berry.bait && [
    ...(berry.bait.type ?? []).map((x) => b.bait.type(t.typeNames[x])),
    ...(berry.bait.egg ?? []).map((x) => b.bait.egg(formatBattleTermName('item', x))),
    ...(berry.bait.ev ?? []).map((x) => b.bait.ev(t.statLabels[x])),
  ];

  const pair = (c: Cross, result: boolean) => (
    <li key={c.a.id + c.b.id} className={`flex flex-wrap items-center gap-1.5 ${ROW}`}>
      {(result ? [c.b, c.result] : [c.a, c.b]).map((x, i) => (
        <React.Fragment key={x.id}>
          {i > 0 && <span className="text-slate-400">{result ? '→' : '+'}</span>}
          <button type="button" onClick={() => onOpenBerry(x.id)} className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg px-1 font-semibold text-slate-100 hover:text-blue-200 cursor-pointer">
            <BerryPicture berry={x} className="h-6 w-6" />
            {x.name}
          </button>
        </React.Fragment>
      ))}
    </li>
  );
  const mulch = (id: string, goal: string, text: string) => (
    <li key={id} className={ROW}>
      <span className="flex flex-wrap items-center justify-between gap-x-2">
        <strong className="text-sm text-white">{goal}</strong>
        <button type="button" onClick={() => openItem(id)} className="min-h-10 sm:min-h-7 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-200 underline-offset-2 hover:underline cursor-pointer">
          <ItemIcon id={id} className="h-6 w-6" />
          {data.mulches[id].name}
        </button>
      </span>
      <span className="text-xs leading-relaxed text-slate-300">{text}</span>
    </li>
  );

  return (
    <Modal label={berry.name} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-5 text-sm text-slate-200">
        <div className="relative flex min-h-24 gap-3 pr-12">
          <StarButton star={berry.id} name={berry.name} className="right-0 top-13" t={t} />
          <BerryPicture berry={berry} className="h-14 w-14" />
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-white">{berry.name}</h2>
            {lang === 'th' && berry.th && <p className="text-sm text-slate-400">{berry.th}</p>}
            <p className="mt-1 text-sm leading-relaxed text-slate-300">{(lang === 'th' && berry.descTh) || berry.desc}</p>
          </div>
        </div>

        <section className="rounded-xl border border-blue-400/50 bg-blue-400/5 p-3">
          <h3 className="mb-2.5 text-base font-bold text-white">{route.length ? b.crossTitle(route.length) : b.getTitle}</h3>
          {route.length > 0 ? (
            <CrossSteps data={data} steps={route} onOpenBerry={onOpenBerry} t={t} />
          ) : (
            <ul className="flex flex-col gap-2">
              {berry.wild && (
                <li className={ROW}>
                  <strong className="block text-white">{b.pickWild}</strong>
                  <span className="text-slate-300">{berry.wild === 'any' ? b.anyBiome : berry.wild === 'mirage' ? b.mirage : biomes}</span>
                </li>
              )}
              {berry.shop && (
                <li className={ROW}>
                  <strong className="block text-white">{b.buy(t.items.price(berry.shop.price))}</strong>
                  <span className="text-slate-300">{berry.shop[lang]}</span>
                </li>
              )}
            </ul>
          )}
          {otherPairs.length > 0 && (
            <div className="mt-2">
              <Fold title={route.length ? b.otherPairs(otherPairs.length) : b.alsoCross(otherPairs.length)}>
                <ul className="flex flex-col gap-1.5">{otherPairs.map((c) => pair(c, false))}</ul>
              </Fold>
            </div>
          )}
        </section>

        <section>
          <h3 className="mb-2 text-base font-bold text-white">{b.growTitle}</h3>
          <dl className="grid grid-cols-3 gap-2">
            {[
              [b.first, b.duration(berry.first[0])],
              [b.again, b.duration(berry.again[0])],
              [b.amount, amount.plain],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-950/50 px-2 py-2 text-center">
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="mt-0.5 text-base font-bold text-white">{value}</dd>
              </div>
            ))}
          </dl>
          <div className={`mt-2 ${ROW}`}>
            <strong className="block text-white">{b.bestBiomes(amount.preferred)}</strong>
            <span className="text-slate-300">{berry.wild === 'some' ? b.sameBiomes : biomes}</span>
          </div>
          <h4 className="mb-1.5 mt-3 font-semibold text-slate-200">{b.mulchTitle}</h4>
          <ul className="grid gap-2 sm:grid-cols-3">
            {mulch('cobblemon:growth_mulch', b.goals.fast, b.growth(b.duration(berry.first[1]), b.duration(berry.again[1])))}
            {mulch('cobblemon:rich_mulch', b.goals.more, b.rich(amount.rich))}
            {mulch('cobblemon:surprise_mulch', b.goals.cross, b.surprise)}
          </ul>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
            {b.elsewhere}
            {berry.mulches.map((id) => (
              <button key={id} type="button" onClick={() => openItem(id)} className="min-h-10 sm:min-h-7 inline-flex items-center gap-1.5 font-semibold text-amber-200 underline-offset-2 hover:underline cursor-pointer">
                <ItemIcon id={id} className="h-6 w-6" />
                {data.mulches[id].name}
              </button>
            ))}
          </p>
        </section>

        <section className="flex flex-col gap-2.5 border-t border-slate-800 pt-4">
          <h3 className="text-base font-bold text-white">{b.usesTitle}</h3>
          {bait && (
            <div className={`flex flex-wrap items-center justify-between gap-2 ${ROW}`}>
              <span className="min-w-0 flex-1 basis-56">
                <strong className="block text-white">{b.baitTitle}</strong>
                <span className="text-slate-300">{bait.join(', ')}</span>
              </span>
              <button type="button" onClick={onOpenFood} className={CHIP}>
                <Utensils className="h-3.5 w-3.5 text-pink-300" />
                {t.navFood}
              </button>
            </div>
          )}
          {berry.made && (
            <div>
              <p className="mb-1.5 text-xs text-slate-400">{t.items.parts(berry.made.length)}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                {berry.made.slice(0, MADE_SHOWN).map(([id, name]) => (
                  <button key={id} type="button" onClick={() => openItem(id)} className={CHIP}>
                    <ItemIcon id={id} className="h-6 w-6" />
                    {name}
                  </button>
                ))}
                {berry.made.length > MADE_SHOWN && <span className="text-xs text-slate-400">{t.items.more(berry.made.length - MADE_SHOWN)}</span>}
              </div>
            </div>
          )}
          {berry.mixes && (
            <Fold title={b.crossesInto(berry.mixes.length)}>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {berry.mixes.map(([partner, to]) => pair({ a: berry, b: known.get(partner)!, result: known.get(to)! }, true))}
              </ul>
            </Fold>
          )}
          <button type="button" onClick={() => openItem(berry.id)} className={`self-start ${CHIP}`}>
            <PackageSearch className="h-3.5 w-3.5 text-amber-300" />
            {t.items.open}
          </button>
        </section>
      </article>
    </Modal>
  );
};
