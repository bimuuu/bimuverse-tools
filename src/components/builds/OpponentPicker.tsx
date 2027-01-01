import React, { useState } from 'react';
import { Swords, X } from 'lucide-react';
import type { Region, TrainerEntry, TrainerMode } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getTopLevel, getTrainers } from '../../utils/trainers';
import { useTrainers } from '../../utils/trainerTeams';
import { Modal } from '../Modal';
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
  /** Undefined: build for no one in particular. */
  onChange: (trainerId: string | undefined) => void;
  t: Translations;
}

/** The trainer to build against, picked from badges in a window. */
export const OpponentPicker: React.FC<OpponentPickerProps> = ({ trainer, waiting, onChange, t }) => {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<Region>('kanto');
  const [mode, setMode] = useState<TrainerMode>('default');
  const teams = useTrainers(open ? [mode] : []);
  const show = () => {
    if (trainer) {
      setRegion(trainer.region);
      setMode(trainer.mode);
    }
    setOpen(true);
  };
  const look = trainer && getTrainerLook(trainer);
  return (
    <div className="flex min-w-0 gap-2">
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
          <span className="block break-words text-base font-extrabold leading-tight text-white">{trainer ? trainer.name : waiting ? t.detailsLoading : t.builds.pickOpponent}</span>
          <span className="block text-xs font-medium text-slate-100">
            {trainer ? `${t.journey.regions[trainer.region]} · Lv. ${getTopLevel(trainer)} · ${getModeLabels(t)[trainer.mode]}` : waiting ? '' : t.builds.noOpponent}
          </span>
        </span>
        {trainer && <span className="hidden shrink-0 rounded-lg bg-slate-950/70 sm:block px-2.5 py-1.5 text-xs font-bold text-white">{t.builds.changeOpponent}</span>}
      </button>
      {(trainer || waiting) && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          aria-label={t.builds.clearOpponent}
          title={t.builds.clearOpponent}
          className="flex w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-200 hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
        >
          <X className="h-5 w-5" />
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
              onSelect={(id) => {
                setOpen(false);
                onChange(id);
              }}
              t={t}
            />}
          </div>
        </Modal>
      )}
    </div>
  );
};
