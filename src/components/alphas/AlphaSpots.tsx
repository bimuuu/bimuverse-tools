import React, { useContext, useState } from 'react';
import { ArrowUpDown, Earth, Landmark, LocateFixed, MapPin, MoonStar, Pickaxe, Ship, type LucideIcon } from 'lucide-react';
import type { AlphasData, AlphaSpot, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import { readBiome } from '../../utils/alphas';
import { OpenBiomeContext, OpenBiomeGroupContext } from '../../utils/openItem';
import type { MoonPhase, PlainCondition } from '../../utils/spawnConditions';
import { getBiomeLook, getGroupLook } from '../biomes/biomeLooks';
import { placeName } from '../food/SpotCard';
import { Panel } from '../Panel';
import { PLAIN, Row } from '../spawn/SpawnConditions';

const SHOWN = 6;
/** In the order of the game. */
const PHASES: MoonPhase[] = ['full', 'waninggibbous', 'lastquarter', 'waningcrescent', 'new', 'waxingcrescent', 'firstquarter', 'waxinggibbous'];
const BOX = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-left text-[13px] font-semibold leading-tight text-white sm:min-h-9';

/** The first few, and a button for the rest. */
const Short: React.FC<{ children: React.ReactNode[]; t: Translations }> = ({ children, t }) => {
  const [all, setAll] = useState(false);
  const long = children.length > SHOWN + 1;
  return (
    <div className="flex flex-wrap gap-1.5">
      {long && !all ? children.slice(0, SHOWN) : children}
      {long && (
        <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="min-h-10 rounded-lg bg-violet-300 px-2.5 text-[13px] font-bold text-slate-950 hover:bg-violet-200 cursor-pointer sm:min-h-9">
          {all ? t.fewerBiomes : t.moreBiomes(children.length - SHOWN)}
        </button>
      )}
    </div>
  );
};

const SpotBox: React.FC<{ spot: AlphaSpot; data: AlphasData; lang: Language; t: Translations }> = ({ spot, data, lang, t }) => {
  const openBiome = useContext(OpenBiomeContext);
  const openGroup = useContext(OpenBiomeGroupContext);
  const x = t.alphas;
  const c = t.spawnConditions;

  const biomes = spot.biomes.map((text) => {
    const { group, except, biome } = readBiome(text);
    if (group === '')
      return (
        <span key={text} className={`${BOX} border-emerald-300/50 bg-emerald-400/15`}>
          <Earth aria-hidden className="h-4 w-4 shrink-0 text-emerald-300" />
          {x.overworld}
        </span>
      );
    const { look, icon: Icon } = group ? getGroupLook(group) : getBiomeLook(biome!);
    const whole = group && data.groups.find((g) => g.id === group)!.name;
    const out = except.map((id) => data.biomes[id].name).join(', ');
    return (
      <button
        key={text}
        type="button"
        onClick={() => (whole ? openGroup(out ? `${whole} except ${out}` : whole) : openBiome(biome!))}
        className={`${BOX} bg-gradient-to-r hover:brightness-125 cursor-pointer ${look.band} ${look.frame}`}
      >
        <Icon aria-hidden className={`h-4 w-4 shrink-0 ${look.mark}`} />
        <span>
          {whole || data.biomes[biome!].name}
          {out && <span className="block text-xs font-medium text-slate-200">{x.except(out)}</span>}
        </span>
      </button>
    );
  });

  const plain: PlainCondition[] = [
    ...(spot.time ? [spot.time] : []),
    ...(spot.rain === 0 ? (['clear'] as const) : spot.rain ? (['rain'] as const) : []),
    ...(spot.thunder ? (['storm'] as const) : []),
    ...(spot.position === 'submerged' && !spot.lava ? (['under'] as const) : spot.position === 'seafloor' ? (['floor'] as const) : []),
  ];
  const own: [LucideIcon, string][] = [
    ...(spot.cave ? [[Pickaxe, t.food.underground] as [LucideIcon, string]] : []),
    ...(spot.lava ? [[Ship, t.food.positionsInLava] as [LucideIcon, string]] : spot.position === 'surface' ? [[Ship, t.food.positions.surface] as [LucideIcon, string]] : []),
    ...(spot.slime ? [[MapPin, t.food.slimeChunk] as [LucideIcon, string]] : []),
  ];
  const names = (list: number[]) => [...new Set(list.map((ref) => placeName(data, ref, lang)))];

  return (
    <li className="flex flex-col gap-2.5 rounded-xl bg-slate-950/60 p-3">
      {biomes.length > 0 && <Short t={t}>{biomes}</Short>}
      {spot.in && (
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-[13px] font-semibold text-slate-200">
            <Landmark aria-hidden className="h-4 w-4 shrink-0 text-amber-300" />
            {x.inside}
          </p>
          <Short t={t}>
            {names(spot.in).map((name) => (
              <span key={name} className={`${BOX} border-amber-300/40 bg-amber-300/10`}>
                {name}
              </span>
            ))}
          </Short>
        </div>
      )}
      {plain.length + own.length > 0 && (
        <p className="flex flex-wrap gap-1.5">
          {plain.map((id) => {
            const [Icon, color] = PLAIN[id];
            return (
              <span key={id} className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-bold leading-tight ${color}`}>
                <Icon aria-hidden className="h-4 w-4 shrink-0" />
                {c.plain[id]}
              </span>
            );
          })}
          {own.map(([Icon, text]) => (
            <span key={text} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-2 py-1 text-[13px] font-bold leading-tight text-slate-950">
              <Icon aria-hidden className="h-4 w-4 shrink-0" />
              {text}
            </span>
          ))}
        </p>
      )}
      {spot.near && (
        <Row icon={LocateFixed} color="text-rose-300" label={c.named.near}>
          {names(spot.near).join(c.or)}
        </Row>
      )}
      {spot.below !== undefined && (
        <Row icon={ArrowUpDown} color="text-slate-200" label={c.height}>
          {c.range(null, spot.below)}
        </Row>
      )}
      {spot.moon && (
        <Row icon={MoonStar} color="text-indigo-300" label={c.moon}>
          {spot.moon.map((phase) => c.phases[PHASES[phase]]).join(c.or)}
        </Row>
      )}
    </li>
  );
};

/** Every place where it leads a herd; any one of them will do. */
export const AlphaSpots: React.FC<{ spots: AlphaSpot[]; data: AlphasData; lang: Language; t: Translations }> = ({ spots, data, lang, t }) => (
  <Panel as="section" border="border-2 border-emerald-400/40">
    <h3 className="text-base font-bold text-white">{t.alphas.whereTitle}</h3>
    {spots.length > 1 && <p className="mt-0.5 text-sm text-slate-300">{t.alphas.anyOf(spots.length)}</p>}
    <ul className="mt-2.5 grid gap-2.5">
      {spots.map((spot, i) => (
        <SpotBox key={i} spot={spot} data={data} lang={lang} t={t} />
      ))}
    </ul>
  </Panel>
);
