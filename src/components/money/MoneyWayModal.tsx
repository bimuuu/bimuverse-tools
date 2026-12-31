import React, { useContext } from 'react';
import { ChevronRight, Gem } from 'lucide-react';
import type { Language, MoneyData, PageTab, Region, TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { MONEY_GUIDES } from '../../i18n/moneyGuides';
import { OpenRaidContext } from '../../utils/openItem';
import { getPageLabels } from '../../utils/pages';
import { RAID_STARS_OF, WILD_LEVELS, formatMoney, getBattlePayout, getTrainerPayout, type MoneyWayId } from '../../utils/money';
import { Modal } from '../Modal';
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
  id: MoneyWayId;
  data: MoneyData;
  /** Teams of the modpack itself. */
  trainers: TrainerEntry[];
  onClose: () => void;
  onOpenPage: (page: PageTab) => void;
  lang: Language;
  t: Translations;
}

/** What each version of a way pays, how to do it, and where to read on. */
export const MoneyWayModal: React.FC<MoneyWayModalProps> = ({ id, data, trainers, onClose, onOpenPage, lang, t }) => {
  const m = t.money;
  const openRaid = useContext(OpenRaidContext);
  const raidStars = RAID_STARS_OF[id];
  const guide = MONEY_GUIDES[lang][id];
  const page = PAGE_OF[id];
  const trainerRow = (tr: TrainerEntry): [string, number] => [`${tr.name} (Lv.${Math.max(...tr.team.map((p) => p.level))})`, getTrainerPayout(tr, data.multiplier).average];
  const groups: { title?: string; rows: [string, number][] }[] =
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
  const list = (rows: [string, number][]) => (
    <ul className="flex flex-col gap-1">
      {rows.map(([name, amount]) => (
        <li key={name} className="flex items-baseline justify-between gap-3 rounded-lg bg-slate-950/50 px-3 py-2">
          <span className="min-w-0 text-slate-100">{name}</span>
          <span className="shrink-0 font-semibold tabular-nums text-emerald-300">{formatMoney(amount)}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <Modal label={guide.name} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4 text-sm text-slate-200">
        <div className="pr-12">
          <h2 className="text-xl font-extrabold text-white">{guide.name}</h2>
          <p className="text-sm text-slate-400">{guide.need}</p>
        </div>
        <section>
          <h3 className="mb-1.5 font-semibold text-white">{m.howTo}</h3>
          <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed text-slate-300 marker:text-slate-500">
            {guide.steps(data).map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        {(page || ITEMS_OF[id]) && (
          <div className="flex flex-wrap items-center gap-2">
            {page && (
              <button type="button" onClick={() => onOpenPage(page)} className="min-h-9 rounded-xl border border-emerald-400/50 bg-emerald-400/10 px-3 text-xs font-semibold text-emerald-100 hover:bg-emerald-400/20 cursor-pointer">
                {m.openPage(getPageLabels(t)[page])}
              </button>
            )}
            {ITEMS_OF[id]?.map((item) => (
              <span key={item} className="rounded-xl border border-slate-700 bg-slate-950/50 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-xs text-slate-200">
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
            <h3 className="mb-1.5 font-semibold text-white">{id === 'expeditions' ? m.perTrip : m.perWin}</h3>
            {groups.length === 1 ? (
              raidStars ? (
                <ul className="flex flex-col gap-1.5">
                  {groups[0].rows.map(([name, amount], i) => (
                    <li key={name}>
                      <button
                        type="button"
                        onClick={() => openRaid({ tier: raidStars[i] })}
                        className="flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-950/50 px-3 text-left hover:border-rose-300/70 hover:bg-slate-800 cursor-pointer"
                      >
                        <Gem aria-hidden className="h-5 w-5 shrink-0 text-rose-300" />
                        <span className="min-w-0 flex-1 font-semibold text-white">{name}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-emerald-300">{formatMoney(amount)}</span>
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
                    <h4 className="mb-1 text-xs font-semibold text-slate-400">{title}</h4>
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
