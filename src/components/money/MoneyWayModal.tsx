import React, { useContext } from 'react';
import { ChevronRight, Gem } from 'lucide-react';
import type { Language, MoneyData, PageTab, Region, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { MONEY_GUIDES } from '../../i18n/moneyGuides';
import { OpenRaidContext } from '../../utils/openItem';
import { getPageLabels } from '../../utils/pages';
import { RAID_STARS_OF, WILD_LEVELS, formatMoney, getBattlePayout, getTrainerPayout, type MoneyWay, type MoneyWayId } from '../../utils/money';
import { getAce } from '../../utils/trainers';
import { MONEY_LOOKS } from '../cardLooks';
import { Modal } from '../Modal';
import { PokemonSprite } from '../TypeBadge';
import { WindowHeader } from '../WindowParts';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemButton } from '../items/OpenItemButton';

const REGIONS: Region[] = ['kanto', 'johto', 'hoenn', 'sinnoh'];
const PAGE_OF: Partial<Record<MoneyWayId, PageTab>> = {
  wild: 'spawns', gyms: 'trainers', champions: 'trainers', gimmighoul: 'drops', dive: 'drops',
};
const ITEMS_OF: Partial<Record<MoneyWayId, string[]>> = {
  ppUp: ['cobblemon:vivichoke_seeds', 'cobblemon:medicinal_leek', 'cobblemon:pp_up'],
  gimmighoul: ['cobblemon:relic_coin'],
};
const ITEM_NAMES: Record<string, string> = { 'cobblemon:vivichoke_seeds': 'Vivichoke Seeds', 'cobblemon:medicinal_leek': 'Medicinal Leek', 'cobblemon:pp_up': 'PP Up', 'cobblemon:relic_coin': 'Relic Coin' };

interface MoneyWayModalProps {
  way: MoneyWay;
  data: MoneyData;
  /** Teams of the modpack itself. */
  trainers: TrainerEntry[];
  onClose: () => void;
  onOpenPage: (page: PageTab) => void;
  lang: Language;
  t: Translations;
}

type Row = [name: string, amount: number, sprite?: string];

/** What each version of a way pays, how to do it, and where to read on. */
export const MoneyWayModal: React.FC<MoneyWayModalProps> = ({ way: { id, unit, min, max }, data, trainers, onClose, onOpenPage, lang, t }) => {
  const m = t.money;
  const openRaid = useContext(OpenRaidContext);
  const raidStars = RAID_STARS_OF[id];
  const guide = MONEY_GUIDES[lang][id];
  const page = PAGE_OF[id];
  const trainerRow = (tr: TrainerEntry): Row => {
    const ace = getAce(tr);
    return [`${tr.name} · Lv. ${ace?.level}`, getTrainerPayout(tr, data.multiplier).average, ace?.sprite];
  };
  const groups: { title?: string; rows: Row[] }[] =
    id === 'wild' ? [{ rows: WILD_LEVELS.map((level) => [`Lv. ${level}`, getBattlePayout([level], data.multiplier).average]) }]
    : raidStars ? [{ rows: raidStars.map((stars) => [`${stars} ★ · Lv. ${data.raids[stars - 1][1]}`, data.raids[stars - 1][0]]) }]
    : id === 'champions' ? [{ rows: trainers.filter((tr) => tr.role === 'champion').map(trainerRow) }]
    : id === 'gyms'
      ? REGIONS.map((region) => ({
          title: region[0].toUpperCase() + region.slice(1),
          rows: trainers.filter((tr) => tr.region === region && tr.role !== 'champion').sort((a, b) => a.order - b.order).map(trainerRow),
        }))
    : id === 'expeditions' ? [{ rows: data.expeditions.map(([name, money, minutes]) => [`${name} · ${m.duration(minutes)}`, money]) }]
    : [];
  const list = (rows: Row[]) => (
    <ul className="flex flex-col gap-1">
      {rows.map(([name, amount, sprite]) => (
        <li key={name} className="flex min-h-11 items-center gap-2 rounded-xl bg-slate-800/80 px-3 py-1">
          {sprite && <PokemonSprite src={sprite} alt="" className="h-9 w-9" />}
          <span className="min-w-0 flex-1 font-semibold text-white">{name}</span>
          <span className="shrink-0 text-base font-extrabold tabular-nums text-emerald-300">{formatMoney(amount)}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <Modal label={guide.name} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4 text-sm text-slate-200">
        <WindowHeader look={MONEY_LOOKS[id]} icon={MONEY_LOOKS[id].icon} title={guide.name} subtitle={guide.need} />
        <p className="rounded-xl bg-slate-800/80 px-4 py-3 text-emerald-300">
          <span className="text-3xl font-extrabold tabular-nums">{min === max ? formatMoney(min) : `${formatMoney(min)}–${formatMoney(max)}`}</span> <span className="whitespace-nowrap font-semibold">{m.units[unit]}</span>
        </p>
        <section>
          <h3 className="mb-2 text-base font-bold text-white">{m.howTo}</h3>
          <ol className="flex flex-col gap-2 leading-relaxed text-slate-100">
            {guide.steps(data).map((step, i) => (
              <li key={step} className="flex gap-2.5">
                <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-slate-950 ${MONEY_LOOKS[id].tile}`}>{i + 1}</span>
                <span className="min-w-0">{step}</span>
              </li>
            ))}
          </ol>
        </section>
        {(page || ITEMS_OF[id]) && (
          <div className="flex flex-wrap items-center gap-2">
            {page && (
              <button type="button" onClick={() => onOpenPage(page)} className="min-h-11 rounded-xl bg-emerald-300 px-4 text-sm font-extrabold text-slate-950 transition-colors hover:bg-emerald-200 cursor-pointer">
                {m.openPage(getPageLabels(t)[page])}
              </button>
            )}
            {ITEMS_OF[id]?.map((item) => (
              <span key={item} className="rounded-xl bg-slate-800/80 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                  <ItemIcon id={item} className="h-6 w-6" />
                  {ITEM_NAMES[item]}
                </span>
                <OpenItemButton id={item} t={t} />
              </span>
            ))}
          </div>
        )}
        {groups.length > 0 && (
          <section>
            <h3 className="mb-2 text-base font-bold text-white">{id === 'expeditions' ? m.perTrip : m.perWin}</h3>
            {groups.length === 1 ? (
              raidStars ? (
                <ul className="flex flex-col gap-1.5">
                  {groups[0].rows.map(([name, amount], i) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => openRaid({ tier: raidStars[i] })}
                        className="flex min-h-12 w-full items-center gap-2.5 rounded-xl bg-slate-800/80 px-3 text-left transition-colors hover:bg-slate-700 cursor-pointer"
                      >
                        <Gem aria-hidden className="h-5 w-5 shrink-0 text-rose-300" />
                        <span className="min-w-0 flex-1 font-semibold text-white">{name}</span>
                        <span className="shrink-0 text-base font-extrabold tabular-nums text-emerald-300">{formatMoney(amount)}</span>
                        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-slate-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                list(groups[0].rows)
              )
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {groups.map(({ title, rows }) => (
                  <div key={title}>
                    <h4 className="mb-1.5 text-sm font-bold text-slate-200">{title}</h4>
                    {list(rows)}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </article>
    </Modal>
  );
};
