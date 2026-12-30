import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Language, PokemonType, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { getSpecialForms } from '../../utils/specialForms';
import { PokemonDetail } from './PokemonDetail';

interface PokemonDetailModalProps {
  pokemon: SpawnEntry;
  /** Open on the first special form instead of the normal one. */
  startOnSpecial?: boolean;
  onClose: () => void;
  onTypeClick: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  lang: Language;
  t: Translations;
}

export const PokemonDetailModal: React.FC<PokemonDetailModalProps> = ({
  pokemon,
  startOnSpecial,
  onClose,
  onTypeClick,
  onOpenBuilds,
  lang,
  t,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      dialog?.close(); // returns focus to the card
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={pokemon.name}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-auto h-dvh max-h-dvh w-full max-w-3xl overflow-y-auto overscroll-contain bg-slate-900 text-slate-100 shadow-2xl backdrop:bg-slate-950/80 sm:h-[90dvh] sm:rounded-2xl sm:border sm:border-slate-700"
    >
      <div className="p-4 sm:p-5">
        <div className="sticky top-3 z-20 flex h-0 items-start justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <PokemonDetail
          key={pokemon.id}
          pokemon={pokemon}
          special={getSpecialForms(pokemon.dexId)}
          startOnSpecial={startOnSpecial}
          onTypeClick={onTypeClick}
          onOpenBuilds={onOpenBuilds}
          lang={lang}
          t={t}
        />
      </div>
    </dialog>
  );
};
