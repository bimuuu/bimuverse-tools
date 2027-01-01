import React, { useEffect, useState } from 'react';
import { Star as StarIcon } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import { STARS_SIZE, toggleStar, useStars, type Star } from '../utils/stars';

interface StarButtonProps {
  star: Star;
  /** For screen readers. */
  name: string;
  /** Place; left out: in the top of a window, below its close button. */
  className?: string;
  /** For cards. */
  small?: boolean;
  /** Says it below the button, where there is no room beside it. */
  noteBelow?: boolean;
  t: Translations;
}

const NOTE_MS = 2500;

/** Keeps a Pokémon or an item on the My plans page. */
export const StarButton: React.FC<StarButtonProps> = ({ star, name, className = 'right-4 top-17 sm:right-5', small, noteBelow, t }) => {
  const s = t.stars;
  const on = useStars().includes(star);
  /** Said for a moment after a press: where it went. */
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(''), NOTE_MS);
    return () => clearTimeout(timer);
  }, [note]);
  return (
    <div className={`absolute z-10 flex items-center ${className}`}>
      <span role="status" className={note ? `absolute w-max rounded-lg ${noteBelow ? 'right-0 top-full mt-1 max-w-30 text-center' : 'right-full mr-2 max-w-44'} bg-white px-2.5 py-1.5 text-xs font-bold leading-tight text-slate-950 shadow-lg` : 'sr-only'}>
        {note}
      </span>
      <button
        type="button"
        aria-pressed={on}
        aria-label={`${s.star}: ${name}`}
        title={on ? s.remove : s.star}
        onClick={() => setNote(!toggleStar(star) ? s.full(STARS_SIZE) : on ? s.removed : s.added)}
        className={`flex ${small ? 'relative h-9 w-9 after:absolute after:-inset-1' : 'h-10.5 w-10.5'} items-center justify-center rounded-xl border cursor-pointer ${
          on ? 'border-yellow-300 bg-yellow-300 text-slate-950 hover:bg-yellow-200' : 'border-slate-600 bg-slate-800 text-yellow-300 hover:border-yellow-300'
        }`}
      >
        <StarIcon className="h-5 w-5" fill={on ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
};

/** A card that is one big button, with the star of what it shows on top: a button cannot be inside another. */
export const StarredCard: React.FC<StarButtonProps & { children: React.ReactNode }> = ({ children, ...button }) => (
  <div className="relative grid min-w-0 card-lift">
    {children}
    <StarButton small {...button} />
  </div>
);
