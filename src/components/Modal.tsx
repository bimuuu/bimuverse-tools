import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { BackFromWindow } from './BackToOrigin';

interface ModalProps {
  label: string;
  closeLabel: string;
  onClose: () => void;
  /** As tall as its content, for a short question. */
  fit?: boolean;
  children: React.ReactNode;
}

/** Open windows. They can close in any order, so the page scrolls again only when the last one is gone. */
let openCount = 0;

/** The dialog every details window uses: full screen on phones, centred card above. */
export const Modal: React.FC<ModalProps> = ({ label, closeLabel, onClose, fit, children }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    openCount += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      openCount -= 1;
      if (!openCount) document.body.style.overflow = '';
      dialog?.close(); // returns focus to the card
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`window-in m-auto h-dvh max-h-dvh w-full max-w-3xl overflow-y-auto overscroll-contain bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 sm:rounded-2xl sm:border sm:border-slate-700 ${fit ? 'sm:h-fit sm:max-h-[90dvh]' : 'sm:h-[90dvh]'}`}
    >
      <div className="p-4 sm:p-5">
        <div className="sticky top-3 z-20 flex h-0 items-start justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:p-2 text-slate-200 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <BackFromWindow />
        {children}
      </div>
    </dialog>
  );
};
