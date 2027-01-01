import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { Language, TrainerMode } from '../../types';
import type { Translations } from '../../i18n/translations';
import { ChoiceRow } from '../Choices';
import { Modal } from '../Modal';
import { ModePicker } from '../trainer/ModePicker';

interface MySettingsProps {
  mode: TrainerMode;
  onMode: (mode: TrainerMode) => void;
  onLangChange: (lang: Language) => void;
  onClose: () => void;
  /** Left out when there is nothing to clear. */
  onClear?: () => void;
  lang: Language;
  t: Translations;
}

const BUTTON = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-1.5 text-sm font-semibold cursor-pointer';
const PLAIN = `${BUTTON} border-slate-600 bg-slate-800 text-white hover:border-violet-300`;

/** What the whole site goes by, and what becomes of the things kept on this device. */
export const MySettings: React.FC<MySettingsProps> = ({ mode, onMode, onLangChange, onClear, onClose, lang, t }) => {
  const m = t.mine;
  const [asking, setAsking] = useState(false);
  // In place of the settings, so that no window opens on top of another.
  if (asking)
    return (
      <Modal key="ask" fit label={m.clearTitle} closeLabel={t.closeModal} onClose={onClose}>
        <h2 className="pr-14 text-xl font-extrabold text-white">{m.clearTitle}</h2>
        <p className="mb-4 mt-2 text-sm leading-relaxed text-slate-200">{m.clearHint}</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onClear} className={`${BUTTON} border-rose-300 bg-rose-300 font-extrabold text-slate-950 hover:bg-rose-200`}>
            <Trash2 className="h-4 w-4 shrink-0" />
            {m.clearNow}
          </button>
          <button type="button" onClick={() => setAsking(false)} className={PLAIN}>
            {t.plans.cancel}
          </button>
        </div>
      </Modal>
    );
  return (
    <Modal key="settings" fit label={m.settings} closeLabel={t.closeModal} onClose={onClose}>
      <h2 className="mb-4 flex min-h-10 items-center pr-14 text-xl font-extrabold text-white">{m.settings}</h2>
      <div className="flex flex-col gap-5">
      <div>
        <ModePicker value={mode} onChange={onMode} accent="violet" t={t} />
        <p className="mt-1.5 text-sm text-slate-300">{m.modeHint}</p>
      </div>
      <div className="max-w-sm">
        <ChoiceRow<Language>
          label={m.language}
          value={lang}
          options={[
            { id: 'th', label: 'ไทย' },
            { id: 'en', label: 'English' },
          ]}
          onChange={onLangChange}
          accent="violet"
        />
      </div>
      <div>
        <h3 className="text-sm font-bold text-white">{m.data}</h3>
        <p className="mb-2 mt-0.5 text-sm text-slate-300">{m.dataHint}</p>
        <button type="button" disabled={!onClear} onClick={() => setAsking(true)} className={`${BUTTON} w-full border-slate-600 bg-slate-800 text-white enabled:hover:border-rose-300 disabled:cursor-default disabled:opacity-50 sm:w-auto`}>
          <Trash2 className="h-4 w-4 shrink-0 text-rose-300" />
          {onClear ? m.clear : m.nothing}
        </button>
      </div>
      </div>
    </Modal>
  );
};
