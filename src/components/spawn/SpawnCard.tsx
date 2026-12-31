import React, { useContext } from "react";
import biomeIds from "../../data/biome-ids.json";
import { getGroupId, getGroupQuery } from "../../utils/biomeGroups";
import { OpenBiomeContext, OpenBiomeGroupContext } from "../../utils/openItem";
import { ChevronRight, MapPin, Sparkles, Clock, Layers, GitBranch } from "lucide-react";
import type { EvolutionNode, SpawnEntry, PokemonType } from "../../types";
import type { Translations } from "../../i18n/translations";
import { hasEvolution } from "../../utils/evolution";
import { getSpecialForms } from "../../utils/specialForms";
import { getBiomeLook, getGroupLook } from "../biomes/biomeLooks";
import { SpecialFormBadges } from "../forms/SpecialFormBadges";
import { PokemonCard } from "../pokemon/PokemonCard";

const RARITY_STYLES: Record<string, string> = {
  Common: "border-slate-600/60 bg-slate-700/40 text-slate-200",
  Uncommon: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  Rare: "border-sky-500/40 bg-sky-500/15 text-sky-300",
  "Ultra-Rare": "border-amber-500/50 bg-amber-500/15 text-amber-300",
  Legendary: "border-fuchsia-500/50 bg-fuchsia-500/15 text-fuchsia-300",
  Mythical: "border-rose-500/50 bg-rose-500/15 text-rose-300",
  Unknown: "border-slate-700 bg-slate-800/60 text-slate-400",
};

interface SpawnCardProps {
  entry: SpawnEntry;
  evolutionChain: EvolutionNode | null;
  onOpenEvolution: (root: EvolutionNode, currentName: string) => void;
  onTypeClick: (type: PokemonType) => void;
  onOpenForms: (dexId: number) => void;
  onOpenDetail: (dexId: number) => void;
  t: Translations;
}

export const SpawnCard: React.FC<SpawnCardProps> = ({
  entry,
  evolutionChain,
  onOpenEvolution,
  onTypeClick,
  onOpenForms,
  onOpenDetail,
  t,
}) => {
  const rarityClass = RARITY_STYLES[entry.rarity] || RARITY_STYLES.Unknown;
  const openBiome = useContext(OpenBiomeContext);
  const openGroup = useContext(OpenBiomeGroupContext);
  const canEvolve = hasEvolution(evolutionChain);
  const specialForms = getSpecialForms(entry.dexId);

  return (
    <PokemonCard
      entry={entry}
      onTypeClick={onTypeClick}
      onOpenDetail={onOpenDetail}
      t={t}
      corner={
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold ${rarityClass}`}
        >
          {t.rarityLabel(entry.rarity)}
        </span>
      }
      body={
        <>
          {/* Biomes */}
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/50 p-2">
            <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.labelBiome}</span>
            </div>
            {entry.biomes.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {entry.biomes.map((biome) => {
                  const id = (biomeIds as Record<string, string>)[biome];
                  const group = id ? undefined : getGroupQuery(biome);
                  const box = "inline-flex min-h-8 items-center rounded-md border px-2 py-1 text-xs";
                  const { look, icon: Icon } = group ? getGroupLook(getGroupId(group)) : getBiomeLook(id);
                  return id || group ? (
                    <button
                      key={biome}
                      type="button"
                      title={t.biomesPage.open(biome)}
                      onClick={() => (group ? openGroup(group) : openBiome(id))}
                      className={`${box} relative z-10 gap-1.5 bg-gradient-to-r text-left font-medium text-white hover:brightness-125 cursor-pointer ${look.band} ${look.frame}`}
                    >
                      <Icon aria-hidden className={`h-3.5 w-3.5 shrink-0 ${look.mark}`} />
                      {biome}
                    </button>
                  ) : (
                    <span
                      key={biome}
                      className={`${box} border-slate-700/70 bg-slate-800/70 text-slate-200`}
                    >
                      {biome}
                    </span>
                  );
                })}
              </div>
            ) : (
              <span className="text-xs italic text-slate-400">
                {t.noNaturalSpawn}
              </span>
            )}
          </div>

          {/* Conditions & Special Forms */}
          {((entry.conditions && entry.conditions.length > 0) ||
            entry.condition ||
            entry.forms) && (
            <div className="flex flex-col gap-1.5 pt-0.5 text-xs">
              {((entry.conditions && entry.conditions.length > 0) ||
                entry.condition) && (
                <div className="flex items-start gap-2 text-slate-300">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" />
                  <div className="flex flex-col gap-1">
                    {entry.conditions && entry.conditions.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {entry.conditions.map((cond) => (
                          <span
                            key={cond}
                            className="rounded-md border border-violet-500/35 bg-violet-500/15 px-1.5 py-0.5 text-[12px] font-semibold text-violet-200"
                          >
                            {t.conditionLabel(cond)}
                          </span>
                        ))}
                      </div>
                    )}
                    {entry.condition &&
                      (() => {
                        const normText = (s: string) =>
                          s.toLowerCase().replace(/[^a-z0-9]/g, "");
                        const condTokens = (entry.conditions || []).map(normText);
                        const rawNorm = normText(entry.condition);
                        const isDuplicate =
                          condTokens.length > 0 &&
                          (condTokens.join("") === rawNorm ||
                            condTokens.includes(rawNorm) ||
                            entry.condition
                              .split(/[,/]+/)
                              .map((p) => normText(p))
                              .filter(Boolean)
                              .every((p) => condTokens.includes(p)));
                        if (isDuplicate) return null;
                        return (
                          <span className="text-[12px] text-slate-400">
                            {entry.condition}
                          </span>
                        );
                      })()}
                  </div>
                </div>
              )}
              {entry.forms && (
                <div className="flex items-start gap-2 text-amber-200/90">
                  {entry.forms.includes(":") ? (
                    <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  ) : (
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  )}
                  <div>
                    <span className="font-semibold text-amber-400/90">
                      {t.labelForm}:{" "}
                    </span>
                    <span>{entry.forms}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      }
      action={
        canEvolve && evolutionChain ? (
          <button
            type="button"
            onClick={() => onOpenEvolution(evolutionChain, entry.name)}
            className="relative z-10 min-h-10 sm:min-h-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-[12px] font-semibold text-emerald-300 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-200 cursor-pointer"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>{t.viewEvolution}</span>
          </button>
        ) : (
          <span className="text-[12px] text-slate-500">{t.noEvolution}</span>
        )
      }
    >
      {/* Special forms: opens the details on the first one */}
      {specialForms && entry.dexId && (
        <button
          type="button"
          onClick={() => onOpenForms(entry.dexId!)}
          title={t.formsViewDetail}
          aria-label={`${t.formsViewDetail}: ${entry.name}`}
          className="relative z-10 inline-flex flex-wrap items-center gap-1 rounded-md text-left hover:brightness-125 cursor-pointer"
        >
          <SpecialFormBadges entry={specialForms} />
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        </button>
      )}
    </PokemonCard>
  );
};
