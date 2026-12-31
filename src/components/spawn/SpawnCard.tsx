import React, { useContext, useState } from "react";
import biomeIds from "../../data/biome-ids.json";
import { getGroupId, getGroupQuery } from "../../utils/biomeGroups";
import { HuntContext, OpenBiomeContext, OpenBiomeGroupContext } from "../../utils/openItem";
import { Check, ChevronDown, ChevronRight, GitBranch, Map as MapIcon, MapPin, Wand2 } from "lucide-react";
import type { EvolutionNode, SpawnEntry, PokemonType } from "../../types";
import type { Translations } from "../../i18n/translations";
import { hasEvolution } from "../../utils/evolution";
import { getSpecialForms } from "../../utils/specialForms";
import { getBiomeLook, getGroupLook } from "../biomes/biomeLooks";
import { SpecialFormBadges } from "../forms/SpecialFormBadges";
import { RARITY_STYLES } from "../cardLooks";
import { PokemonCard } from "../pokemon/PokemonCard";
import { SpawnConditions } from "./SpawnConditions";

/** Longer lists start with the biomes it comes in most. */
const FIRST_BIOMES = 6;

const shortcut = "relative z-10 inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl border-2 px-2 text-sm font-bold leading-tight cursor-pointer disabled:cursor-default disabled:opacity-50";

interface SpawnCardProps {
  entry: SpawnEntry;
  evolutionChain: EvolutionNode | null;
  onOpenEvolution: (root: EvolutionNode, currentName: string) => void;
  onTypeClick: (type: PokemonType) => void;
  onOpenForms: (dexId: number) => void;
  onOpenDetail: (dexId: number) => void;
  onOpenBuilds: (dexId: number) => void;
  /** Puts it in the hunt plan or takes it out. */
  onHunt: (dexId: number) => void;
  t: Translations;
}

export const SpawnCard: React.FC<SpawnCardProps> = ({
  entry,
  evolutionChain,
  onOpenEvolution,
  onTypeClick,
  onOpenForms,
  onOpenDetail,
  onOpenBuilds,
  onHunt,
  t,
}) => {
  const rarityClass = RARITY_STYLES[entry.rarity] || RARITY_STYLES.Unknown;
  const openBiome = useContext(OpenBiomeContext);
  const openGroup = useContext(OpenBiomeGroupContext);
  const [allBiomes, setAllBiomes] = useState(false);
  const long = entry.biomes.length > FIRST_BIOMES + 1;
  const hunt = useContext(HuntContext);
  const { dexId } = entry;
  const inPlan = Boolean(dexId && hunt.has({ dexId }));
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
                {(long && !allBiomes ? entry.biomes.slice(0, FIRST_BIOMES) : entry.biomes).map((biome) => {
                  const id = (biomeIds as Record<string, string>)[biome];
                  const group = id ? undefined : getGroupQuery(biome);
                  const box = "inline-flex min-h-8 items-center rounded-md border px-2 py-1 text-xs";
                  const { look, icon: Icon } = group ? getGroupLook(getGroupId(group)) : getBiomeLook(id);
                  return id || group ? (
                    <button
                      key={biome}
                      type="button"
                      title={t.biomesPage.open(biome)}
                      onClick={() => (group ? openGroup(group, entry.dexId) : openBiome(id, entry.dexId))}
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
                {long && (
                  <button
                    type="button"
                    aria-expanded={allBiomes}
                    onClick={() => setAllBiomes(!allBiomes)}
                    className="relative z-10 inline-flex min-h-10 items-center gap-1 rounded-md bg-emerald-400 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-emerald-300 sm:min-h-8 cursor-pointer"
                  >
                    {allBiomes ? t.fewerBiomes : t.moreBiomes(entry.biomes.length - FIRST_BIOMES)}
                    <ChevronDown aria-hidden className={`h-3.5 w-3.5 transition-transform ${allBiomes ? "rotate-180" : ""}`} />
                  </button>
                )}
              </div>
            ) : (
              <span className="text-xs italic text-slate-400">
                {t.noNaturalSpawn}
              </span>
            )}
          </div>

          <SpawnConditions entry={entry} t={t} />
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
      shortcuts={
        dexId && (
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onOpenBuilds(dexId)} aria-label={`${t.navBuilds}: ${entry.name}`} className={`${shortcut} border-teal-400/60 bg-teal-400/10 text-teal-100 hover:bg-teal-400/25`}>
              <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
              {t.navBuilds}
            </button>
            <button
              type="button"
              aria-pressed={inPlan}
              aria-label={`${t.navHunt}: ${entry.name}`}
              title={hunt.full && !inPlan ? t.hunt.fullShort : undefined}
              disabled={hunt.full && !inPlan}
              onClick={() => onHunt(dexId)}
              className={`${shortcut} ${inPlan ? "border-lime-400 bg-lime-400 text-slate-950 hover:bg-lime-300" : "border-lime-400/60 bg-lime-400/10 text-lime-100 hover:bg-lime-400/25"}`}
            >
              {inPlan ? <Check aria-hidden className="h-4 w-4 shrink-0" /> : <MapIcon aria-hidden className="h-4 w-4 shrink-0" />}
              {inPlan ? t.hunt.inPlan : hunt.full ? t.hunt.fullShort : t.navHunt}
            </button>
          </div>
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
