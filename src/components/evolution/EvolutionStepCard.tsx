import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { EvolutionStep, EvolutionTarget, EvolutionWay, PokemonType } from '../../types';
import { describeWay, getBiomeNames, getLookName, getStepItems, type WayTexts } from '../../utils/evolutionWays';
import { BreedingItem } from '../breeding/BreedingItem';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { TypeBadge } from '../TypeBadge';
import { Panel } from '../Panel';

export interface StepTexts extends WayTexts {
  spriteOf: (target: EvolutionTarget) => string;
  typesOf: (target: EvolutionTarget) => PokemonType[];
}

interface EvolutionStepCardProps {
  step: EvolutionStep;
  texts: StepTexts;
  /** The Pokémon being looked at. */
  current?: number;
  /** Leaves out the guides, where the page already shows them. */
  compact?: boolean;
  onSelect: (dexId: number) => void;
}

const Side: React.FC<{ target: EvolutionTarget; texts: StepTexts; current: boolean; onSelect: (dexId: number) => void }> = ({ target, texts, current, onSelect }) => {
  const types = texts.typesOf(target);
  const { frame, band } = TYPE_LOOKS[types[0] ?? 'normal'];
  return (
    <button
      type="button"
      aria-current={current || undefined}
      onClick={() => onSelect(target[0])}
      className={`flex min-w-0 flex-col items-center gap-1.5 rounded-xl border-2 bg-gradient-to-b px-1.5 pb-2.5 pt-3 text-center cursor-pointer ${band} ${
        current ? 'border-cyan-300' : frame
      }`}
    >
      <BigSprite key={texts.spriteOf(target)} src={texts.spriteOf(target)} className="h-20 w-20" />
      <span className="mt-1 w-full break-words text-sm font-extrabold leading-tight text-white">{texts.nameOf(...target)}</span>
      <span className="mt-auto flex flex-wrap justify-center gap-1">
        {types.map((type) => (
          <span key={type} className="inline-flex rounded-md bg-slate-950/70">
            <TypeBadge type={type} label={texts.t.typeNames[type]} />
          </span>
        ))}
      </span>
    </button>
  );
};

const Way: React.FC<{ way: EvolutionWay; texts: StepTexts }> = ({ way, texts }) => {
  const e = texts.t.evolution;
  return (
    <div>
      <ul className="flex flex-wrap gap-1.5">
        {describeWay(way, texts).map((text) => (
          <li key={text} className="rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-2 py-1 text-xs font-semibold leading-snug text-cyan-100">
            {text}
          </li>
        ))}
      </ul>
      {way.by === 'trade' && !way.with && <p className="mt-1 text-xs text-slate-400">{e.orTrade}</p>}
    </div>
  );
};

/** One evolution: who becomes what, what it takes, and where to get the items. */
export const EvolutionStepCard: React.FC<EvolutionStepCardProps> = ({ step, texts, current, compact, onSelect }) => {
  const { data, nameOf, lang, t } = texts;
  const e = t.evolution;
  const usual = step.ways.filter((w) => w.wild === undefined);
  const wild = step.ways.filter((w) => w.wild !== undefined);
  const biomes = [...new Set(usual.flatMap((w) => w.needs ?? []).flatMap((n) => (n[0] === 'biomes' || n[0] === 'notBiomes' ? [n[1]] : [])))].filter(
    (set) => data.biomeSets[set].length > 3,
  );
  const tips = [...new Set(usual.flatMap((w) => w.needs ?? []).flatMap(([kind]) => e.tips[kind] ?? []))];
  const groups = [...new Set(step.looks?.map(([group]) => group))];
  const items = compact ? [] : getStepItems(data, step);
  return (
    <Panel as="article" className="flex flex-col gap-3">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2">
        <Side target={step.from} texts={texts} current={step.from[0] === current} onSelect={onSelect} />
        <ArrowRight className="h-5 w-5 self-center text-cyan-300" aria-hidden />
        <Side target={step.to} texts={texts} current={step.to[0] === current} onSelect={onSelect} />
      </div>

      <div className="space-y-2">
        {usual.map((way, i) => (
          <React.Fragment key={JSON.stringify(way)}>
            {i > 0 && <p className="text-xs font-semibold text-slate-400">{e.orElse}</p>}
            <Way way={way} texts={texts} />
          </React.Fragment>
        ))}
        {tips.map((tip) => (
          <p key={tip} className="text-xs leading-relaxed text-slate-300">
            {tip}
          </p>
        ))}
      </div>

      {(biomes.length > 0 || groups.length > 0 || wild.length > 0) && (
        <div className="space-y-1 text-xs leading-relaxed text-slate-300">
          {biomes.map((set) => (
            <details key={set}>
              <summary className="min-h-10 py-2.5 sm:min-h-7 cursor-pointer sm:py-1 font-semibold hover:text-white">{e.allBiomes(data.biomeSets[set].length)}</summary>
              <p className="pb-1 text-slate-400">{getBiomeNames(data, set, lang).join(', ')}</p>
            </details>
          ))}
          {groups.map((group) => {
            const rows = step.looks!.filter(([g]) => g === group);
            return (
              <details key={group}>
                <summary className="min-h-10 py-2.5 sm:min-h-7 cursor-pointer sm:py-1 font-semibold hover:text-white">{e.looks[group](rows.length)}</summary>
                <ul className="divide-y divide-slate-800 pb-1">
                  {rows.map(([, look, how]) => (
                    <li key={look} className="py-1.5">
                      <span className="font-semibold text-slate-100">{getLookName(look, t)}</span>
                      <span className="text-slate-400">
                        {' · '}
                        {describeWay({ by: 'level', ...how, needs: how.needs?.filter(([kind]) => kind !== 'biomes') }, texts)
                          .concat(how.needs?.flatMap((n) => (n[0] === 'biomes' ? getBiomeNames(data, n[1], lang).join(', ') : [])) ?? [])
                          .join(' · ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
          {wild.length > 0 && (
            <details>
              <summary className="min-h-10 py-2.5 sm:min-h-7 cursor-pointer sm:py-1 font-semibold hover:text-white">{e.wildTitle}</summary>
              {wild.map((way) => (
                <div key={JSON.stringify(way)} className="space-y-1.5 pb-1 text-slate-400">
                  <p>{e.wildHint(nameOf(...step.from), nameOf(...step.to), getBiomeNames(data, way.wild!, lang).join(', '))}</p>
                  <Way way={way} texts={texts} />
                </div>
              ))}
            </details>
          )}
        </div>
      )}

      {items.length > 0 && (
        <div className="mt-auto grid gap-2">
          {items.map((id) => (
            <BreedingItem key={id} data={data} id={id} nameOf={nameOf} lang={lang} t={t} />
          ))}
        </div>
      )}
    </Panel>
  );
};
