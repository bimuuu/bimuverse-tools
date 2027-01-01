import React, { useEffect, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';

const COPIED_MS = 2000;

/** Copies a link to send to a friend. */
export const CopyLinkButton: React.FC<{ link: string; label: string; t: Translations }> = ({ link, label, t }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      window.prompt(label, link); // not allowed to copy: here it can be done by hand
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-bold leading-tight cursor-pointer ${
        copied ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-slate-600 bg-slate-800 text-white hover:border-sky-300'
      }`}
    >
      {copied ? <Check className="h-4.5 w-4.5 shrink-0" /> : <Link2 className="h-4.5 w-4.5 shrink-0 text-sky-300" />}
      <span aria-live="polite">{copied ? t.builds.copied : label}</span>
    </button>
  );
};
