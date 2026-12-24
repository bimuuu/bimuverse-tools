import React, { useEffect } from "react";
import { X, ArrowRight, ArrowDown, GitBranch } from "lucide-react";
import type { EvolutionNode } from "../types";
import type { Translations } from "../i18n/translations";
import { PokemonSprite } from "./TypeBadge";
import { toSpeciesSlug } from "../utils/evolution";

interface EvolutionModalProps {
  root: EvolutionNode;
  currentName: string;
  onSelectPokemon: (name: string) => void;
  onClose: () => void;
  t: Translations;
}

interface NodeViewProps {
  node: EvolutionNode;
  currentSlug: string;
  onSelectPokemon: (name: string) => void;
  t: Translations;
  isRoot?: boolean;
}

const EvolutionNodeCard: React.FC<NodeViewProps> = ({
  node,
  currentSlug,
  onSelectPokemon,
  t,
  isRoot = false,
}) => {
  const isCurrent =
    node.slug === currentSlug || node.slug === currentSlug.split("-")[0];
  const hasBranches = node.evolvesTo.length > 1;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
      {/* Arrow + Conditions (for non-root) */}
      {!isRoot && (
        <div className="flex flex-col items-center justify-center gap-1 px-1 text-center shrink-0 min-w-[76px]">
          <ArrowRight className="hidden sm:block h-4 w-4 text-emerald-400" />
          <ArrowDown className="sm:hidden h-4 w-4 text-emerald-400" />
          {node.conditions.length > 0 && (
            <div className="flex flex-col gap-0.5">
              {node.conditions.map((cond, idx) => (
                <span
                  key={`${node.slug}-c-${idx}`}
                  className="rounded-md border border-slate-700 bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-medium text-amber-200 leading-tight max-w-[120px]"
                >
                  {cond}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Pokemon Button */}
      <button
        type="button"
        onClick={() => onSelectPokemon(node.name)}
        title={t.clickToFindPokemon}
        className={`flex flex-col items-center gap-1 rounded-2xl border p-2.5 min-w-[104px] transition-all duration-150 cursor-pointer hover:scale-105 ${
          isCurrent
            ? "border-emerald-500/70 bg-emerald-500/15 ring-2 ring-emerald-500/30 shadow-md"
            : "border-slate-700/80 bg-slate-900/90 hover:border-sky-500/60 hover:bg-slate-800"
        }`}
      >
        <PokemonSprite
          src={node.sprite}
          alt={node.name}
          className="h-16 w-16"
        />
        <span className="text-xs font-bold text-white text-center leading-tight">
          {node.name}
        </span>
        {node.dexId && (
          <span className="text-[10px] font-mono text-slate-400">
            #{String(node.dexId).padStart(4, "0")}
          </span>
        )}
      </button>

      {/* Children */}
      {node.evolvesTo.length > 0 && (
        <div
          className={`flex flex-col gap-2.5 ${
            hasBranches
              ? "border-l border-dashed border-slate-700/80 pl-2 sm:pl-3 ml-1"
              : ""
          }`}
        >
          {node.evolvesTo.map((child) => (
            <EvolutionNodeCard
              key={child.slug}
              node={child}
              currentSlug={currentSlug}
              onSelectPokemon={onSelectPokemon}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const EvolutionModal: React.FC<EvolutionModalProps> = ({
  root,
  currentName,
  onSelectPokemon,
  onClose,
  t,
}) => {
  const currentSlug = toSpeciesSlug(currentName);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.evolutionTitle}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[85vh] overflow-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">
              {t.evolutionTitle} — {currentName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="rounded-xl border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition-colors hover:bg-slate-700 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Chain Tree */}
        <div className="flex justify-center overflow-x-auto py-2">
          <EvolutionNodeCard
            node={root}
            currentSlug={currentSlug}
            onSelectPokemon={onSelectPokemon}
            t={t}
            isRoot
          />
        </div>

        {/* Hint */}
        <p className="mt-4 text-center text-xs text-slate-400">
          {t.clickToFindPokemon}
        </p>
      </div>
    </div>
  );
};
