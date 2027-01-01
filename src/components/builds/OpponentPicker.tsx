import React, { useState } from 'react';
import { Swords, X } from 'lucide-react';
import type { Region, TrainerEntry, TrainerMode } from '../../types';
import type { JourneySelection } from '../../utils/journey';
import type { NextTrainer } from '../../utils/resume';
import type { Translations } from '../../i18n/translations';
import { getTopLevel, getTrainers } from '../../utils/trainers';
import { useTrainers } from '../../utils/trainerTeams';
import { Modal } from '../Modal';
import { BattleSizeBadge } from '../trainer/BattleSizeBadge';
import { getModeLabels } from '../trainer/ModePicker';
import { RegionModeBar } from '../trainer/RegionModeBar';
import { TrainerEmblem } from '../trainer/TrainerEmblem';
import { getTrainerLook } from '../trainer/trainerLooks';
import { TrainersLoading } from '../trainer/TrainersLoading';
import { TrainerTiles } from '../trainer/TrainerTiles';

interface OpponentPickerProps {
  trainer?: TrainerEntry;
  /** One is chosen, but not loaded yet. */
  waiting: boolean;
  /** The one that is next on the player's journey. */
  next?: NextTrainer;
  /** Where the window opens if no one is chosen. */
  journey: Pick<JourneySelection, 'region' | 'mode'>;
  onChange: (trainerId: string) => void;
  /** Offers to go without an opponent. */
  onClear?: () => void;
  t: Translations;
}

/** The trainer to build against, picked from badges in a window. */
export const OpponentPicker: React.FC<OpponentPickerProps> = ({ trainer, waiting, next, journey, onChange, onClear, t }) => {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<Region>(journey.region);
  const [mode, setMode] = useState<TrainerMode>(journey.mode);
  const teams = useTrainers(open ? [mode] : []);
  const show = () => {
    const start = trainer ?? next ?? journey;
    setRegion(start.region);
    setMode(start.mode);
    setOpen(true);
  };
  const look = trainer && getTrainerLook(trainer);
  const describe = (at: Region, level: number, how: TrainerMode) => `${t.journey.regions[at]} · Lv. ${level} · ${getModeLabels(t)[how]}`;
  const offered = !trainer && !waiting && next;
  const offeredLook = offered && getTrainerLook(offered);
  const TAG = 'shrink-0 rounded-md bg-lime-300 px-1.5 py-0.5 text-xs font-extrabold leading-tight text-slate-950';
  return (
    <div className={`flex min-w-0 gap-2 ${offered ? 'flex-col sm:flex-row' : ''}`}>
      {offered && offeredLook && (
        <button
          type="button"
          onClick={() => onChange(offered.id)}
          className={`flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-xl border-2 bg-slate-900 bg-gradient-to-r px-3 py-2 text-left cursor-pointer hover:border-white ${offeredLook.frame} ${offeredLook.band}`}
        >
          <TrainerEmblem spot={offered} className="h-11 w-11" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-bold text-lime-200">{t.builds.next}</span>
            <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base font-extrabold leading-tight text-white">
              {offered.name}
              <BattleSizeBadge trainer={offered} t={t} />
            </span>
            <span className="block text-xs font-medium text-slate-100">{describe(offered.region, offered.level, offered.mode)}</span>
          </span>
          <span className="shrink-0 rounded-lg bg-lime-300 px-2.5 py-1.5 text-xs font-extrabold text-slate-950">{t.builds.pickNext}</span>
        </button>
      )}
      {offered ? (
        <button type="button" aria-haspopup="dialog" onClick={show} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-teal-300 cursor-pointer">
          <Swords aria-hidden className="h-4.5 w-4.5 shrink-0 text-teal-300" />
          {t.builds.pickOther}
        </button>
      ) : (
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        className={`flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-xl border-2 px-3 py-2 text-left cursor-pointer ${
          look ? `bg-slate-900 bg-gradient-to-r ${look.frame} ${look.band}` : 'border-dashed border-teal-300/60 bg-teal-300/10 hover:bg-teal-300/20'
        }`}
      >
        {trainer ? (
          <TrainerEmblem spot={trainer} className="h-11 w-11" />
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-300 text-slate-950">
            <Swords className="h-6 w-6" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-base font-extrabold leading-tight text-white">
            {trainer ? trainer.name : waiting ? t.detailsLoading : t.builds.pickOpponent}
            {trainer && <BattleSizeBadge trainer={trainer} t={t} />}
            {trainer && trainer.id === next?.id && <span className={TAG}>{t.builds.nextTag}</span>}
          </span>
          <span className="block text-xs font-medium text-slate-100">
            {trainer ? describe(trainer.region, getTopLevel(trainer), trainer.mode) : waiting ? '' : t.builds.noOpponent}
          </span>
        </span>
        {trainer && <span className="shrink-0 rounded-lg bg-slate-950/70 px-2.5 py-1.5 text-xs font-bold text-white">{t.builds.changeOpponent}</span>}
      </button>
      )}
      {open && (
        <Modal label={t.builds.pickOpponent} closeLabel={t.closeModal} onClose={() => setOpen(false)}>
          <h2 className="mb-4 pr-14 text-xl font-extrabold text-white">{t.builds.pickOpponent}</h2>
          <RegionModeBar region={region} mode={mode} onRegion={setRegion} onMode={setMode} accent="teal" t={t} />
          <div className="mt-4">
            {teams.waiting ? <TrainersLoading failed={teams.failed} className="h-72" t={t} /> : <TrainerTiles
              trainers={getTrainers(teams.data, mode, region).filter((x) => x.team.length > 0)}
              selectedId={trainer?.id}
              nextId={next?.id}
              onSelect={(id) => {
                setOpen(false);
                // The same one again keeps the sets and the level.
                if (id !== trainer?.id) onChange(id);
              }}
              t={t}
            />}
          </div>
          {/* Far from the button that closes the window. */}
          {onClear && (trainer || waiting) && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onClear();
              }}
              className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-600 bg-slate-800 px-4 text-sm font-bold text-white hover:border-rose-300 cursor-pointer"
            >
              <X aria-hidden className="h-4.5 w-4.5 shrink-0 text-rose-300" />
              {t.builds.clearOpponent}
            </button>
          )}
        </Modal>
      )}
    </div>
  );
};
