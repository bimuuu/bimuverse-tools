import React, { useState } from 'react';
import { ArrowRight, Check, Pencil, ShieldCheck, Trash2, Users } from 'lucide-react';
import type { TrainerEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { NAME_SIZE } from '../../utils/plans';
import { TEAM_SIZE } from '../../utils/team';
import { getTopLevel } from '../../utils/trainers';
import { BigSprite } from '../BigSprite';
import type { TeamSlot } from '../builds/TeamBar';
import { TYPE_LOOKS } from '../cardLooks';
import { getModeLabels } from '../trainer/ModePicker';
import { TrainerEmblem } from '../trainer/TrainerEmblem';
import { getTrainerLook } from '../trainer/trainerLooks';

interface PlanCardProps {
  name: string;
  team: TeamSlot[];
  trainer?: TrainerEntry;
  /** Chosen by the player instead of the trainer's. */
  level?: number;
  /** From the progress on the Journey page. */
  state?: 'next' | 'beaten';
  onOpen: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onCounters: () => void;
  t: Translations;
}

const SMALL = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-900/80 px-3 text-sm font-semibold text-white cursor-pointer';

/** One kept plan: who it is for, the team, and a button that opens it again. */
export const PlanCard: React.FC<PlanCardProps> = ({ name, team, trainer, level, state, onOpen, onRename, onDelete, onCounters, t }) => {
  const p = t.plans;
  /** Text while renaming. */
  const [draft, setDraft] = useState<string | null>(null);
  const look = trainer && getTrainerLook(trainer);
  return (
    <li className={`flex flex-col gap-3 rounded-2xl border-2 bg-slate-900 bg-gradient-to-b p-3 sm:p-4 ${look ? `${look.frame} ${look.band}` : 'border-violet-300/50 from-violet-400/40 to-violet-400/5'}`}>
      <div className="flex items-center gap-3">
        {trainer ? (
          <TrainerEmblem spot={trainer} className="h-12 w-12" />
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-slate-950">
            <Users className="h-6 w-6" />
          </span>
        )}
        {draft === null ? (
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{name}</h3>
            <p className="mt-0.5 text-xs font-medium text-slate-100">
              {trainer ? `${t.journey.regions[trainer.region]} · Lv. ${getTopLevel(trainer)} · ${getModeLabels(t)[trainer.mode]}` : p.noTrainer}
            </p>
            {level && <p className="text-xs font-medium text-slate-100">{p.level(level)}</p>}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onRename(draft.trim());
              setDraft(null);
            }}
            className="flex min-w-0 flex-1 gap-2"
          >
            <input
              autoFocus
              value={draft}
              maxLength={NAME_SIZE}
              aria-label={p.name}
              placeholder={p.name}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && setDraft(null)}
              className="min-h-11 w-full min-w-0 rounded-xl border border-slate-500 bg-slate-950 px-3 text-base font-bold text-white outline-none focus:border-violet-300"
            />
            <button type="submit" aria-label={p.keepName} title={p.keepName} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-300 text-slate-950 hover:bg-violet-200 cursor-pointer">
              <Check className="h-5 w-5" />
            </button>
          </form>
        )}
        {draft === null && state && (
          <span className={`shrink-0 self-start rounded-lg px-2 py-1 text-xs font-extrabold text-slate-950 ${state === 'next' ? 'bg-lime-300' : 'bg-slate-200'}`}>{p.states[state]}</span>
        )}
      </div>

      <ul className="grid flex-1 grid-cols-3 content-start gap-1.5 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
        {team.slice(0, TEAM_SIZE).map((mon, i) => (
          <li key={i} className={`flex flex-col items-center rounded-xl border bg-slate-950/60 bg-gradient-to-b px-0.5 pb-1.5 pt-1 text-center ${TYPE_LOOKS[mon.type ?? 'normal'].frame} ${TYPE_LOOKS[mon.type ?? 'normal'].band}`}>
            <BigSprite src={mon.sprite} className="h-14 w-14" />
            <span className="mt-0.5 text-[11px] font-bold leading-tight text-white [overflow-wrap:anywhere]">{mon.name}</span>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onOpen} className="inline-flex min-h-11 flex-1 basis-full items-center justify-center gap-1.5 rounded-xl bg-white px-3 text-sm font-extrabold text-slate-950 hover:bg-slate-200 cursor-pointer sm:basis-auto">
          {p.open}
          <ArrowRight className="h-4 w-4 shrink-0" />
        </button>
        {trainer && (
          <button type="button" onClick={onCounters} className={`${SMALL} flex-1 hover:border-pink-300 sm:flex-none`}>
            <ShieldCheck className="h-4 w-4 shrink-0 text-pink-300" />
            {t.navCounters}
          </button>
        )}
        <button type="button" onClick={() => setDraft(draft === null ? name : null)} aria-label={`${p.rename}: ${name}`} title={p.rename} className={`${SMALL} hover:border-violet-300`}>
          <Pencil className="h-4 w-4" />
        </button>
        <button type="button" onClick={onDelete} aria-label={`${p.remove}: ${name}`} title={p.remove} className={`${SMALL} hover:border-rose-400 hover:text-rose-200`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
};
