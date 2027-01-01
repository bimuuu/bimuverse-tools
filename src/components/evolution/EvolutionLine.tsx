import React from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { EvolutionStep, EvolutionTarget } from '../../types';
import { getFamilyLines } from '../../utils/evolutionWays';
import { BigSprite } from '../BigSprite';
import { TYPE_LOOKS } from '../cardLooks';
import { Panel } from '../Panel';
import type { StepTexts } from './EvolutionStepCard';

interface EvolutionLineProps {
  steps: EvolutionStep[];
  texts: StepTexts;
  /** The Pokémon being looked at. */
  current: number;
  onSelect: (dexId: number) => void;
}

/** More than this in one stage are laid out as a grid. */
const FEW = 2;

const Member: React.FC<{ target: EvolutionTarget; texts: StepTexts; current: boolean; onSelect: (dexId: number) => void }> = ({ target, texts, current, onSelect }) => (
  <button
    type="button"
    aria-current={current || undefined}
    onClick={() => onSelect(target[0])}
    className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border-2 px-1 pb-2 pt-2.5 text-center cursor-pointer sm:px-2 ${
      current ? 'border-cyan-300 bg-cyan-300 text-slate-950' : `bg-gradient-to-b text-white ${TYPE_LOOKS[texts.typesOf(target)[0] ?? 'normal'].band} border-transparent hover:border-white`
    }`}
  >
    <BigSprite key={texts.spriteOf(target)} src={texts.spriteOf(target)} className="h-14 w-14 sm:h-16 sm:w-16" />
    <span className="my-auto w-full break-words text-xs font-extrabold leading-tight sm:text-sm">{texts.nameOf(...target)}</span>
  </button>
);

/** The whole family at a glance, one row for each regional line. */
export const EvolutionLine: React.FC<EvolutionLineProps> = ({ steps, texts, current, onSelect }) => (
  <Panel className="flex flex-col gap-4">
    {getFamilyLines(steps).map((stages) => {
      const wide = stages.some((stage) => stage.length > FEW);
      return (
        <div key={stages[0][0].join('/')} className={`flex items-center gap-1.5 sm:gap-3 ${wide ? 'flex-col sm:flex-row' : ''}`}>
          {stages.map((stage, i) => (
            <React.Fragment key={stage[0].join('/')}>
              {i > 0 && (
                <>
                  <ArrowRight aria-hidden className={`h-5 w-5 shrink-0 text-cyan-300 ${wide ? 'hidden sm:block' : ''}`} />
                  {wide && <ArrowDown aria-hidden className="h-5 w-5 shrink-0 text-cyan-300 sm:hidden" />}
                </>
              )}
              <div className={`grid min-w-0 gap-1.5 sm:gap-2 ${stage.length > FEW ? 'w-full grid-cols-3 sm:flex-1 sm:grid-cols-4' : wide ? 'w-28 shrink-0 sm:w-32' : 'max-w-36 flex-1'}`}>
                {stage.map((target) => (
                  <Member key={target.join('/')} target={target} texts={texts} current={target[0] === current} onSelect={onSelect} />
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>
      );
    })}
  </Panel>
);
