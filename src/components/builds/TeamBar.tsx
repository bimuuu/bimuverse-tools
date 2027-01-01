import React, { useEffect, useState } from 'react';
import { Check, LayoutGrid, Link2, Map as MapIcon, Plus, Trash2, X } from 'lucide-react';
import { BigSprite } from '../BigSprite';
import type { PokemonType } from '../../types';
import type { Translations } from '../../i18n/translations';
import { TYPE_LOOKS } from '../cardLooks';
import { TEAM_SIZE } from '../../utils/team';
import { Panel } from '../Panel';

export interface TeamSlot {
  name: string;
  sprite: string;
  type?: PokemonType;
}

interface TeamBarProps {
  team: TeamSlot[];
  /** Null: the overview is open. Undefined: something outside the team is shown. */
  slot: number | null | undefined;
  onSlot: (slot: number) => void;
  /** Shows what the whole team can do, further down the page. */
  onOverview: () => void;
  onRemove: (index: number) => void;
  onClear: () => void;
  /** Set right after clearing. */
  onUndoClear?: () => void;
  shared: boolean;
  onBackToMine: () => void;
  onKeepShared: () => void;
  /** Where to catch the whole team. */
  onHunt: () => void;
  /** The search box that fills the team. */
  children: React.ReactNode;
  t: Translations;
}

/** Marks the order in which the page is filled in. */
export const StepNumber: React.FC<{ n: number }> = ({ n }) => (
  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-300 text-base font-extrabold text-slate-950">{n}</span>
);

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 py-1.5 text-sm font-bold leading-tight cursor-pointer';
const PLAIN = `${BUTTON} border border-slate-600 bg-slate-800 text-white`;
/** What to do next with the team. */
const MAIN = `${BUTTON} min-h-12 font-extrabold text-slate-950`;

export const TeamBar: React.FC<TeamBarProps> = ({ team, slot, onSlot, onOverview, onRemove, onClear, onUndoClear, shared, onBackToMine, onKeepShared, onHunt, children, t }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = () => navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true), () => undefined);

  return (
    <Panel as="section" aria-label={t.builds.team} raised className="mb-4">
      {shared && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
          <span className="min-w-0 flex-1 basis-48">{t.builds.sharedTeam}</span>
          <button type="button" onClick={onBackToMine} className={`${PLAIN} hover:border-teal-300`}>
            {t.builds.backToMine}
          </button>
          <button type="button" onClick={onKeepShared} className={`${PLAIN} hover:border-teal-300`}>
            {t.builds.keepShared}
          </button>
        </div>
      )}
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="flex min-h-11 items-center gap-2.5 text-base font-extrabold text-white">
          <StepNumber n={1} />
          {t.builds.team}
          <span className="text-sm font-semibold text-slate-400">
            {team.length}/{TEAM_SIZE}
          </span>
        </h2>
        {team.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={copy}
              className={copied ? `${BUTTON} border border-emerald-300 bg-emerald-300 text-slate-950` : `${PLAIN} hover:border-sky-300`}
            >
              {copied ? <Check className="h-4.5 w-4.5 shrink-0" /> : <Link2 className="h-4.5 w-4.5 shrink-0 text-sky-300" />}
              <span aria-live="polite">{copied ? t.builds.copied : t.builds.copyLink}</span>
            </button>
            <button type="button" onClick={onClear} className={`${PLAIN} hover:border-rose-300`}>
              <Trash2 className="h-4.5 w-4.5 shrink-0 text-rose-300" />
              {t.builds.clearTeam}
            </button>
          </div>
        )}
      </div>
      {onUndoClear && (
        <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-3 pr-1.5 text-xs text-slate-200">
          {t.builds.teamCleared}
          <button type="button" onClick={onUndoClear} className={`${PLAIN} hover:border-teal-300`}>
            {t.builds.undo}
          </button>
        </div>
      )}
      <div className="mb-3 lg:max-w-md">{children}</div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {Array.from({ length: TEAM_SIZE }, (_, i) => {
          const mon = team[i];
          // Every empty box adds to the next free position.
          const selected = slot === i;
          const look = mon && TYPE_LOOKS[mon.type ?? 'normal'];
          return (
            <li key={i} className="relative">
              <button
                type="button"
                aria-pressed={selected}
                aria-label={mon ? mon.name : `${t.builds.emptySlot} ${i + 1}`}
                onClick={() => onSlot(Math.min(i, team.length))}
                className={`flex h-full min-h-28 w-full flex-col items-center justify-center rounded-xl border-2 px-1 py-1.5 text-center transition-colors cursor-pointer ${
                  look
                    ? `bg-gradient-to-b ${look.band} ${selected ? 'border-white ring-2 ring-white/40' : look.frame}`
                    : `border-dashed bg-slate-950/30 ${selected ? 'border-teal-300' : 'border-slate-700 hover:border-teal-500/50'}`
                }`}
              >
                {mon ? (
                  <>
                    <BigSprite src={mon.sprite} className="h-16 w-16 sm:h-20 sm:w-20" />
                    <span className="mt-1 text-xs font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{mon.name}</span>
                  </>
                ) : (
                  <span className="flex flex-col items-center gap-1 text-xs text-slate-400">
                    <Plus className="h-5 w-5" />
                    {t.builds.emptySlot}
                  </span>
                )}
              </button>
              {mon && (
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  aria-label={`${t.builds.removeFromTeam}: ${mon.name}`}
                  title={t.builds.removeFromTeam}
                  className="group absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition-colors group-hover:border-rose-500/60 group-hover:bg-rose-500/20 group-hover:text-rose-200">
                    <X className="h-3.5 w-3.5" />
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {team.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
          <button type="button" onClick={onOverview} className={`${MAIN} bg-teal-300 hover:bg-teal-200`}>
            <LayoutGrid className="h-5 w-5 shrink-0" />
            {t.builds.overview}
          </button>
          <button type="button" onClick={onHunt} className={`${MAIN} bg-lime-400 hover:bg-lime-300`}>
            <MapIcon className="h-5 w-5 shrink-0" />
            {t.hunt.open}
          </button>
        </div>
      )}
    </Panel>
  );
};
