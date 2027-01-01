import React, { useState } from "react";
import type { PokemonType } from "../types";
import { TYPE_COLORS } from "../utils/typeEffectiveness";

interface TypeBadgeProps {
  type: PokemonType;
  label?: string;
  multiplier?: 2 | 4;
  onClick?: (type: PokemonType) => void;
  title?: string;
  size?: "sm" | "md";
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({
  type,
  label: labelProp,
  multiplier,
  onClick,
  title,
  size = "sm",
}) => {
  const color = TYPE_COLORS[type] || TYPE_COLORS.normal;
  const label = labelProp || type.charAt(0).toUpperCase() + type.slice(1);
  const sizeClass =
    size === "sm" ? "px-2 py-0.5 text-[12px]" : "px-2.5 py-1 text-xs";

  const content = (
    <>
      <span className="font-semibold tracking-wide">{label}</span>
      {multiplier && (
        <span
          className={`ml-1 rounded px-1 py-0 text-[12px] font-bold ${
            multiplier === 4
              ? "bg-rose-500/80 text-white"
              : "bg-white/15 text-white"
          }`}
        >
          ×{multiplier}
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => onClick(type)}
        title={title}
        className={`relative inline-flex items-center rounded-md border transition-all duration-150 min-h-8 after:absolute after:-inset-x-0.5 after:-inset-y-1.5 sm:after:hidden cursor-pointer hover:scale-105 hover:brightness-125 active:scale-95 ${color.bg} ${color.text} ${color.border} ${sizeClass}`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-md border ${color.bg} ${color.text} ${color.border} ${sizeClass}`}
    >
      {content}
    </span>
  );
};

interface PokemonSpriteProps {
  src: string;
  alt: string;
  className?: string;
}

export const PokemonSprite: React.FC<PokemonSpriteProps> = ({
  src,
  alt,
  className = "h-16 w-16",
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-500 ${className}`}
        aria-label={alt}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-7 w-7 opacity-70"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h6m6 0h6" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-contain pixelated select-none drop-shadow ${className}`}
    />
  );
};
