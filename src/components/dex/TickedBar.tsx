import React, { useContext } from 'react';
import { CheckCheck, X } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { OriginContext } from '../../utils/pageHistory';

interface TickedBarProps {
  text: string;
  /** The rest of its evolution line, if any is not ticked yet. */
  line: string[];
  onLine: () => void;
  onUndo?: () => void;
  /** A next step to take, in place of the way back. */
  action?: { label: string; onClick: () => void };
  onClose: () => void;
  t: Translations;
}

const NAMED = 3;

/** Says what was ticked, and offers the rest of the line or a way back. */
export const TickedBar: React.FC<TickedBarProps> = ({ text, line, onLine, onUndo, action, onClose, t }) => {
  const origin = useContext(OriginContext);
  return (
    // On small screens the way back is at the bottom too, and the button to the top on the right.
    <div className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center pl-3 pr-16 sm:px-20 ${origin ? 'bottom-18 lg:bottom-6' : 'bottom-4 sm:bottom-6'}`}>
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-slate-600 bg-slate-800 p-2 shadow-lg shadow-black/60">
        <div className="flex items-center gap-1.5">
          <p role="status" className="min-w-0 flex-1 pl-1.5 text-sm font-bold leading-tight text-white [overflow-wrap:anywhere]">
            {text}
          </p>
          <button type="button" onClick={action?.onClick ?? onUndo} className={`min-h-11 shrink-0 rounded-xl border px-3 text-sm cursor-pointer ${action ? 'border-teal-300 bg-teal-300 font-extrabold text-slate-950 hover:bg-teal-200' : 'border-slate-500 font-semibold text-white hover:bg-slate-700'}`}>
            {action?.label ?? t.builds.undo}
          </button>
          <button type="button" aria-label={t.closeModal} onClick={onClose} className="flex h-11 w-9 shrink-0 items-center justify-center rounded-xl text-slate-300 hover:text-white cursor-pointer">
            <X aria-hidden className="h-4 w-4" />
          </button>
        </div>
        {line.length > 0 && (
          <button type="button" onClick={onLine} className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-xl bg-emerald-300 px-3 py-1.5 text-left text-sm font-bold leading-tight text-slate-950 hover:bg-emerald-200 cursor-pointer">
            <CheckCheck aria-hidden className="h-5 w-5 shrink-0" />
            <span className="min-w-0">{t.dex.tickLine(line.slice(0, NAMED).join(', '), Math.max(0, line.length - NAMED))}</span>
          </button>
        )}
      </div>
    </div>
  );
};
