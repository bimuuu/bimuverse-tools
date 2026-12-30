import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Appears after about two screens of scrolling. */
export const ScrollTopButton: React.FC<{ label: string }> = ({ label }) => {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 2);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  if (!visible) return null;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
      className="fixed bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-slate-600 bg-slate-800/95 text-slate-100 shadow-lg shadow-black/50 hover:bg-slate-700 cursor-pointer sm:bottom-6 sm:right-6"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
};
