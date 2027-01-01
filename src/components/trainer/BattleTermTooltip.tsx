import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { Language } from '../../types';
import {
  fetchBattleTerm,
  formatBattleTermName,
  getCachedBattleTerm,
  getLocalizedEffect,
  getThaiEffect,
  type BattleTermDetails,
  type BattleTermKind,
} from '../../utils/battleTerms';
import { TypeBadge } from '../TypeBadge';
import type { Translations } from '../../i18n/translations';

interface BattleTermTooltipProps {
  kind: BattleTermKind;
  name: string;
  lang: Language;
  t: Translations;
  align?: 'left' | 'right' | 'center';
  className?: string;
  children: React.ReactNode;
}

const DAMAGE_CLASS_META: Record<
  'physical' | 'special' | 'status',
  { th: string; en: string; style: string }
> = {
  physical: {
    th: 'กายภาพ',
    en: 'Physical',
    style: 'border-orange-500/40 bg-orange-500/15 text-orange-200',
  },
  special: {
    th: 'พิเศษ',
    en: 'Special',
    style: 'border-sky-500/40 bg-sky-500/15 text-sky-200',
  },
  status: {
    th: 'สถานะ',
    en: 'Status',
    style: 'border-slate-500/40 bg-slate-700/40 text-slate-200',
  },
};

export const BattleTermTooltip: React.FC<BattleTermTooltipProps> = ({
  kind,
  name,
  lang,
  t,
  align = 'left',
  className = '',
  children,
}) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<BattleTermDetails | null | undefined>(() =>
    getCachedBattleTerm(kind, name),
  );
  const wrapperRef = useRef<HTMLDivElement>(null);

  const loadDetails = () => {
    if (!name) return;
    const cached = getCachedBattleTerm(kind, name);
    if (cached !== undefined) {
      setDetails(cached);
      return;
    }
    setLoading(true);
    fetchBattleTerm(kind, name).then((res) => {
      setDetails(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    setDetails(getCachedBattleTerm(kind, name));
    setLoading(false);
    setOpen(false);
    setPinned(false);
  }, [kind, name]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!name) {
    return <div className={className}>{children}</div>;
  }

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    setOpen(true);
    loadDetails();
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    if (!pinned) {
      setOpen(false);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = !(open && pinned);
    setPinned(next);
    setOpen(next);
    if (next) loadDetails();
  };

  const thaiEffect = lang === 'th' ? getThaiEffect(kind, name) : null;
  const effectText = getLocalizedEffect(kind, name, details?.effectEn, lang);

  const alignClass =
    align === 'right'
      ? 'right-0'
      : align === 'center'
        ? 'left-1/2 -translate-x-1/2'
        : 'left-0';

  const damageMeta = details?.damageClass
    ? DAMAGE_CLASS_META[details.damageClass]
    : null;

  const noDataLabel = lang === 'th' ? 'ไม่พบข้อมูล' : 'Not found';
  const powerLabel = lang === 'th' ? 'แรง' : 'Pow';
  const accLabel = lang === 'th' ? 'แม่น' : 'Acc';

  return (
    <div
      ref={wrapperRef}
      className={`relative min-w-0 ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <button
        type="button"
        onClick={handleClick}
        aria-expanded={open}
        className="w-full text-left cursor-help rounded-md focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/70"
      >
        {children}
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute bottom-full z-40 mb-1.5 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-700 bg-slate-900/95 p-2.5 text-left shadow-2xl backdrop-blur-sm ${alignClass}`}
        >
          {/* Term Name (always EN) */}
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-bold text-white">
              {formatBattleTermName(kind, name)}
            </span>
            {loading && <Loader2 className="h-3 w-3 shrink-0 animate-spin text-slate-400" />}
          </div>

          {/* Move Metadata Row */}
          {kind === 'move' && details && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {details.type && (
                <TypeBadge
                  type={details.type}
                  label={t.typeNames[details.type]}
                />
              )}
              {damageMeta && (
                <span
                  className={`rounded-md border px-1.5 py-0.5 text-[12px] font-semibold ${damageMeta.style}`}
                >
                  {lang === 'th' ? damageMeta.th : damageMeta.en}
                </span>
              )}
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[12px] font-medium text-slate-300 tabular-nums">
                {powerLabel}: {details.power ?? '—'}
              </span>
              <span className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[12px] font-medium text-slate-300 tabular-nums">
                {accLabel}: {details.accuracy != null ? `${details.accuracy}%` : '—'}
              </span>
            </div>
          )}

          {/* 1-line Effect Description */}
          <p className="mt-1.5 text-[12px] leading-snug text-slate-300">
            {effectText ? (
              effectText
            ) : loading && !thaiEffect ? (
              <span className="text-slate-500">
                {lang === 'th' ? 'กำลังโหลดข้อมูล...' : 'Loading...'}
              </span>
            ) : (
              <span className="text-slate-500">{noDataLabel}</span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};
