import React from 'react';
import { ArrowUpDown, Bone, ChevronDown, CircleHelp, CloudLightning, CloudRain, Fish, FlaskConical, Info, Landmark, LocateFixed, MapPin, Moon, MoonStar, PackageOpen, Shovel, Star, Sun, SunDim, Sunrise, Sunset, TrendingUp, Waves, type LucideIcon } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getConditions, getFormConditions, type ConditionGroup, type NamedCondition, type PlainCondition, type SpawnCondition } from '../../utils/spawnConditions';

const PLAIN: Record<PlainCondition, [LucideIcon, string]> = {
  day: [Sun, 'bg-amber-300 text-slate-950'],
  night: [Moon, 'bg-indigo-400 text-slate-950'],
  dawn: [Sunrise, 'bg-orange-300 text-slate-950'],
  dusk: [Sunset, 'bg-orange-400 text-slate-950'],
  morning: [Sunrise, 'bg-amber-200 text-slate-950'],
  clear: [SunDim, 'bg-sky-200 text-slate-950'],
  rain: [CloudRain, 'bg-blue-400 text-slate-950'],
  storm: [CloudLightning, 'bg-yellow-300 text-slate-950'],
  under: [Waves, 'bg-cyan-400 text-slate-950'],
  floor: [Waves, 'bg-teal-400 text-slate-950'],
  dig: [Shovel, 'bg-amber-600 text-white'],
  revive: [Bone, 'bg-orange-200 text-slate-950'],
  uncommon: [Star, 'bg-emerald-300 text-slate-950'],
};
const NAMED: Record<NamedCondition, [LucideIcon, string]> = {
  in: [MapPin, 'text-emerald-300'],
  at: [Landmark, 'text-amber-300'],
  also: [Landmark, 'text-amber-300'],
  more: [TrendingUp, 'text-lime-300'],
  morenight: [TrendingUp, 'text-lime-300'],
  near: [LocateFixed, 'text-rose-300'],
  need: [PackageOpen, 'text-fuchsia-300'],
  fish: [Fish, 'text-sky-300'],
  fishonly: [Fish, 'text-sky-300'],
  fishno: [Fish, 'text-sky-300'],
  fishrare: [Fish, 'text-sky-300'],
  nature: [FlaskConical, 'text-violet-300'],
};
/** More groups than this are folded away. */
const OPEN_GROUPS = 2;

const isPlain = (item: SpawnCondition): item is [PlainCondition] => item[0] in PLAIN;

const Row: React.FC<{ icon: LucideIcon; color: string; label?: string; children: React.ReactNode }> = ({ icon: Icon, color, label, children }) => (
  <p className="flex items-start gap-2 text-[13px] leading-snug">
    <Icon aria-hidden className={`mt-px h-4 w-4 shrink-0 ${color}`} />
    <span className="min-w-0 break-words font-semibold text-white">
      {label && <span className="font-medium text-slate-300">{label} </span>}
      {children}
    </span>
  </p>
);

const Items: React.FC<{ items: SpawnCondition[]; t: Translations }> = ({ items, t }) => {
  const x = t.spawnConditions;
  /** "Red Flowers + Blue Flowers" needs both. */
  const name = (text: string) => text.split(' + ').map((one) => x.names[one] ?? one).join(' + ');
  const plain = items.filter(isPlain);
  return (
    <>
      {plain.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {plain.map(([id]) => {
            const [Icon, color] = PLAIN[id];
            return (
              <span key={id} className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-bold leading-tight ${color}`}>
                <Icon aria-hidden className="h-4 w-4 shrink-0" />
                {x.plain[id]}
              </span>
            );
          })}
        </span>
      )}
      {items.map((item) => {
        if (isPlain(item)) return null;
        const key = item.join();
        if (item[0] === 'y') return <Row key={key} icon={ArrowUpDown} color="text-slate-200" label={x.height}>{x.range(item[1], item[2])}</Row>;
        if (item[0] === 'n') return <Row key={key} icon={Info} color="text-slate-300">{x.notes[item[1]]}</Row>;
        if (item[0] === 'morewhen') return <Row key={key} icon={TrendingUp} color="text-lime-300" label={x.moreWhen}>{x.plain[item[1]]}</Row>;
        if (item[0] === 'moon') return <Row key={key} icon={MoonStar} color="text-indigo-300" label={x.moon}>{item.slice(1).map((phase) => x.phases[phase as keyof typeof x.phases]).join(x.or)}</Row>;
        const [kind, ...list] = item as [NamedCondition, ...string[]];
        const [Icon, color] = NAMED[kind];
        return (
          <Row key={key} icon={Icon} color={color} label={list.length ? x.named[kind] : undefined}>
            {list.length ? list.map(name).join(', ') : x.fishAny}
          </Row>
        );
      })}
    </>
  );
};

const Groups: React.FC<{ groups: ConditionGroup[]; label: (name: string) => string; t: Translations }> = ({ groups, label, t }) => (
  <>
    {groups.map(({ name, items }, i) => (
      <div key={name ?? i} className={`flex flex-col gap-1.5 ${name ? 'border-l-2 border-slate-600 pl-2.5' : ''}`}>
        {name && <p className="text-[13px] font-bold leading-snug text-amber-200">{label(name)}</p>}
        <Items items={items} t={t} />
      </div>
    ))}
  </>
);

const BOX = 'rounded-xl border border-slate-700/80 bg-slate-950/60 p-2.5';
const TITLE = 'text-[13px] font-bold text-slate-200';

/** When and where a Pokémon and its forms appear, as short lines with a picture each. */
export const SpawnConditions: React.FC<{ entry: SpawnEntry; t: Translations }> = ({ entry, t }) => {
  const x = t.spawnConditions;
  const conditions = getConditions(entry);
  const forms = getFormConditions(entry);
  const known = conditions ?? [];
  // A text without a meaning yet is shown as it is.
  const raw = conditions ? '' : entry.condition;
  const rawForms = forms ? '' : entry.forms;
  const formLabel = (name: string) => (name === 'wild' ? x.wild : name.endsWith('*') ? x.becomes(name.slice(0, -1)) : x.form(name));
  const formGroups = forms ?? [];
  const formTitle = formGroups.some((g) => g.name) ? t.labelForm : x.moreTitle;
  return (
    <>
      {(known.length > 0 || raw) && (
        <section className={`${BOX} flex flex-col gap-2`}>
          <h4 className={TITLE}>{t.labelCondition}</h4>
          <Groups groups={known} label={(name) => name} t={t} />
          {raw && <Row icon={CircleHelp} color="text-slate-300">{raw}</Row>}
        </section>
      )}
      {formGroups.length > OPEN_GROUPS ? (
        <details className={`${BOX} group relative z-10`}>
          <summary className={`${TITLE} flex min-h-7 cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden`}>
            {formTitle} ({formGroups.length})
            <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2 flex flex-col gap-3">
            <Groups groups={formGroups} label={formLabel} t={t} />
          </div>
        </details>
      ) : (
        (formGroups.length > 0 || rawForms) && (
          <section className={`${BOX} flex flex-col gap-2`}>
            <h4 className={TITLE}>{formTitle}</h4>
            <Groups groups={formGroups} label={formLabel} t={t} />
            {rawForms && <Row icon={CircleHelp} color="text-slate-300">{rawForms}</Row>}
          </section>
        )
      )}
    </>
  );
};
