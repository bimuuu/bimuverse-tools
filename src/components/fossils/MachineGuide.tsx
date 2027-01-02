import React, { useContext } from 'react';
import { ChevronRight, Clock, FlaskRound, Monitor, PawPrint, ScanSearch, Sparkles, type LucideIcon } from 'lucide-react';
import type { FossilsData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { OpenAlphasContext, OpenItemContext } from '../../utils/openItem';
import { ItemIcon } from '../items/ItemIcon';
import { Panel } from '../Panel';

const Step: React.FC<{ number: number; title: string; hint: string; children?: React.ReactNode }> = ({ number, title, hint, children }) => (
  <Panel as="li" border="border-2 border-orange-200/30" className="flex min-w-0 flex-col">
    <div className="flex gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-200 text-xl font-extrabold text-slate-950">{number}</span>
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold leading-tight text-white">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">{hint}</p>
      </div>
    </div>
    {children && <div className="mt-4">{children}</div>}
  </Panel>
);

/** How the three blocks stand: the monitor on the analyzer, the tank, two blocks high, next to it. */
const Blocks: React.FC<{ data: FossilsData }> = ({ data }) => {
  const openItem = useContext(OpenItemContext);
  const block = (id: string, Icon: LucideIcon, look: string) => (
    <button type="button" onClick={() => openItem(id)} className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2 text-center text-sm font-bold leading-tight text-white cursor-pointer ${look}`}>
      <Icon aria-hidden className="h-9 w-9" />
      {data.items[id].name}
    </button>
  );
  return (
    <div className="mx-auto grid max-w-xs auto-rows-[6.5rem] grid-cols-2 gap-1.5">
      {block('cobblemon:monitor', Monitor, 'border-sky-300/60 bg-sky-500/25 hover:border-sky-200')}
      {block('cobblemon:restoration_tank', FlaskRound, 'row-span-2 border-emerald-300/60 bg-emerald-500/25 hover:border-emerald-200')}
      {block('cobblemon:fossil_analyzer', ScanSearch, 'border-violet-300/60 bg-violet-500/25 hover:border-violet-200')}
    </div>
  );
};

/** From building the Resurrection Machine to taking the Pokémon out, in four steps. */
export const MachineGuide: React.FC<{ data: FossilsData; lang: Language; t: Translations }> = ({ data, lang, t }) => {
  const x = t.fossilsPage;
  const openItem = useContext(OpenItemContext);
  const openAlphas = useContext(OpenAlphasContext);
  const { machine, materials, items } = data;
  const facts: [LucideIcon, string, string, string][] = [
    [Clock, 'text-sky-300', x.minutes(machine.minutes), x.minutesNote],
    [Sparkles, 'text-yellow-300', x.oneIn(machine.shiny), 'Shiny'],
  ];
  return (
    <>
      <dl className="grid grid-cols-3 gap-2 sm:gap-3">
        {facts.map(([Icon, color, value, label]) => (
          <div key={label} className="flex flex-col items-center rounded-2xl border border-slate-700 bg-slate-900 px-1 py-3 text-center">
            <Icon aria-hidden className={`h-6 w-6 ${color}`} />
            <dd className="mt-1.5 text-lg font-extrabold leading-tight tabular-nums text-white sm:text-2xl">{value}</dd>
            <dt className="mt-0.5 text-xs font-semibold text-slate-300 sm:text-sm">{label}</dt>
          </div>
        ))}
        <div className="relative flex flex-col items-center rounded-2xl border border-violet-300/60 bg-violet-400/15 px-1 py-3 text-center hover:border-violet-300">
          <PawPrint aria-hidden className="h-6 w-6 text-violet-300" />
          <dd className="mt-1.5 text-lg font-extrabold leading-tight tabular-nums text-white sm:text-2xl">{x.oneIn(machine.alpha)}</dd>
          <dt className="mt-0.5 text-xs font-semibold sm:text-sm">
            {/* The whole box can be pressed. */}
            <button type="button" aria-label={t.alphas.about} title={t.alphas.about} onClick={() => openAlphas()} className="inline-flex items-center gap-0.5 font-bold text-violet-100 after:absolute after:inset-0 after:rounded-2xl cursor-pointer">
              Alpha
              <ChevronRight aria-hidden className="h-4 w-4" />
            </button>
          </dt>
        </div>
      </dl>
      <ol className="mt-4 grid gap-4 lg:grid-cols-2">
        <Step number={1} title={x.steps.build[0]} hint={x.steps.build[1]}>
          <Blocks data={data} />
        </Step>
        <Step number={2} title={x.steps.fossil[0]} hint={x.steps.fossil[1]}>
          <div aria-hidden className="grid grid-cols-5 gap-2 rounded-xl bg-slate-950/60 p-3 sm:gap-3">
            {data.fossils.map((id) => (
              <span key={id} className="flex justify-center">
                <ItemIcon id={id} className="h-10 w-10 sm:h-12 sm:w-12" />
              </span>
            ))}
          </div>
        </Step>
        <Step number={3} title={x.steps.fill[0]} hint={x.steps.fill[1]}>
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {materials.map(([id, count]) => (
              <li key={id} className="min-w-0">
                <button type="button" onClick={() => openItem(id)} className="flex h-full w-full flex-col items-center gap-1 rounded-xl bg-slate-800/80 px-1 py-2 text-center hover:bg-slate-700 cursor-pointer">
                  <ItemIcon id={id} className="h-9 w-9" />
                  <span className="text-lg font-extrabold leading-none tabular-nums text-orange-200">×{count}</span>
                  <span className="w-full break-words text-xs font-bold leading-tight text-white">{items[id].name}</span>
                  {lang === 'th' && items[id].th && <span className="w-full break-words text-xs leading-tight text-slate-300">{items[id].th}</span>}
                </button>
              </li>
            ))}
          </ul>
        </Step>
        <Step number={4} title={x.steps.take[0]} hint={x.steps.take[1]}>
          <ul className="grid gap-2.5">
            {[x.ownerNote(machine.ownerMinutes), ...x.breakNotes].map(([title, text]) => (
              <li key={title} className="rounded-xl border-2 border-amber-300/50 bg-amber-300/10 px-3.5 py-3">
                <strong className="block text-base font-bold text-amber-200">{title}</strong>
                <span className="mt-0.5 block text-sm leading-relaxed text-slate-100">{text}</span>
              </li>
            ))}
          </ul>
        </Step>
      </ol>
    </>
  );
};
