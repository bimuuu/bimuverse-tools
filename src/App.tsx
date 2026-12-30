import React, { useState, useEffect } from "react";
import spawnsData from "./data/spawns.json";
import trainersData from "./data/trainers.json";
import evolutionData from "./data/evolution-chains.json";
import type {
  BreedingSelection,
  EvolutionDataset,
  EvolutionSelection,
  Language,
  MoneySelection,
  PageTab,
  PokemonType,
  RaidSelection,
  Region,
  SpawnEntry,
  TrainersDataset,
} from "./types";
import { translations } from "./i18n/translations";
import { Header } from "./components/Header";
import { SpawnLookupPage } from "./pages/SpawnLookupPage";
import { FoodPage, type FoodSelection } from "./pages/FoodPage";
import { ItemsPage } from "./pages/ItemsPage";
import { MoneyPage } from "./pages/MoneyPage";
import { readMoney, writeMoney } from "./utils/money";
import { OpenItemContext } from "./utils/openItem";
import { DropsPage, type DropsSelection } from "./pages/DropsPage";
import { BuildsPage } from "./pages/BuildsPage";
import { TrainerScoutingPage } from "./pages/TrainerScoutingPage";
import { SpecialFormsPage } from "./pages/SpecialFormsPage";
import { LegendaryPage } from "./pages/LegendaryPage";
import { ShinyPage } from "./pages/ShinyPage";
import { BreedingPage } from "./pages/BreedingPage";
import { EvolutionPage } from "./pages/EvolutionPage";
import { JourneyPage } from "./pages/JourneyPage";
import { RaidPage } from "./pages/RaidPage";
import { AboutPage } from "./pages/AboutPage";
import { TypeChartPage } from "./pages/TypeChartPage";
import {
  readJourney,
  saveJourney,
  type JourneySelection,
} from "./utils/journey";
import { readBreeding, writeBreeding } from "./utils/breeding";
import { readEvolution, writeEvolution } from "./utils/evolutionWays";
import { readRaid, writeRaid } from "./utils/raid";
import {
  placeMember,
  readSelection,
  saveTeam,
  writeSelection,
  type BuildsSelection,
} from "./utils/team";

const typedSpawns = spawnsData as SpawnEntry[];
const typedTrainers = trainersData as TrainersDataset;
const typedEvolutions = evolutionData as EvolutionDataset;

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageTab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "forms") return "forms";
    if (tab === "legendary") return "legendary";
    if (tab === "builds") return "builds";
    if (tab === "drops") return "drops";
    if (tab === "food") return "food";
    if (tab === "items") return "items";
    if (tab === "money") return "money";
    if (tab === "shiny") return "shiny";
    if (tab === "breeding") return "breeding";
    if (tab === "evolution") return "evolution";
    if (tab === "journey") return "journey";
    if (tab === "raid") return "raid";
    if (tab === "trainers") return "trainers";
    if (tab === "type-chart") return "type-chart";
    if (tab === "about") return "about";
    return "spawns";
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem("bimuverse-lang");
    return saved === "th" ? "th" : "en";
  });

  const [spawnTypeFilter, setSpawnTypeFilter] = useState<PokemonType | "">(
    () => {
      const params = new URLSearchParams(window.location.search);
      // The raid page has a type of its own.
      if (params.get("tab") === "raid") return "";
      return (params.get("type") as PokemonType) || "";
    },
  );

  const [spawnSearch, setSpawnSearch] = useState<string>("");

  const [formsDexId, setFormsDexId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") === "forms"
      ? Number(params.get("pokemon")) || null
      : null;
  });

  const [legendaryId, setLegendaryId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") === "legendary"
      ? Number(params.get("pokemon")) || null
      : null;
  });

  // Filter the legendary page starts with, when opened from the journey
  const [legendaryRegion, setLegendaryRegion] = useState<Region | "">("");

  const [journey, setJourney] = useState<JourneySelection>(() =>
    readJourney(new URLSearchParams(window.location.search)),
  );
  useEffect(() => saveJourney(journey), [journey]);

  const [raid, setRaid] = useState<RaidSelection>(() =>
    readRaid(new URLSearchParams(window.location.search)),
  );

  const [shinyId, setShinyId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") === "shiny"
      ? Number(params.get("pokemon")) || null
      : null;
  });

  const [breeding, setBreeding] = useState<BreedingSelection>(() =>
    readBreeding(new URLSearchParams(window.location.search)),
  );

  const [evolution, setEvolution] = useState<EvolutionSelection>(() =>
    readEvolution(new URLSearchParams(window.location.search)),
  );

  // Pokémon whose details are open on the spawn page
  const [spawnDetailId, setSpawnDetailId] = useState<number | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get("tab") ?? "spawns") === "spawns"
      ? Number(params.get("pokemon")) || null
      : null;
  });

  const [builds, setBuilds] = useState<BuildsSelection>(() =>
    readSelection(new URLSearchParams(window.location.search)),
  );
  useEffect(() => {
    if (!builds.shared) saveTeam(builds.team);
  }, [builds.team, builds.shared]);

  const [drops, setDrops] = useState<DropsSelection>(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      view: params.get("view") === "jobs" ? "jobs" : "items",
      item: (params.get("tab") === "drops" && params.get("item")) || undefined,
    };
  });

  // Item whose ways are open on the item page
  const [itemId, setItemId] = useState<string | null>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("tab") === "items" ? params.get("item") : null;
  });

  const [money, setMoney] = useState<MoneySelection>(() =>
    readMoney(new URLSearchParams(window.location.search)),
  );

  const [food, setFood] = useState<FoodSelection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") !== "food") return {};
    return {
      dexId: Number(params.get("pokemon")) || undefined,
      form: params.get("form") ?? undefined,
      spot: params.get("place") ?? undefined,
      fishing: params.has("fishing"),
    };
  });

  const [trainerId, setTrainerId] = useState<string>(
    () => new URLSearchParams(window.location.search).get("trainer") || "",
  );

  useEffect(() => {
    localStorage.setItem("bimuverse-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync URL query params for shareability & back button support
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("tab", activeTab);
    if (activeTab === "spawns" && spawnTypeFilter) {
      params.set("type", spawnTypeFilter);
    }
    if (activeTab === "spawns" && spawnDetailId) {
      params.set("pokemon", String(spawnDetailId));
    }
    if (activeTab === "forms" && formsDexId) {
      params.set("pokemon", String(formsDexId));
    }
    if (activeTab === "legendary" && legendaryId) {
      params.set("pokemon", String(legendaryId));
    }
    if (activeTab === "shiny" && shinyId) {
      params.set("pokemon", String(shinyId));
    }
    if (activeTab === "breeding") {
      writeBreeding(params, breeding);
    }
    if (activeTab === "evolution") {
      writeEvolution(params, evolution);
    }
    if (activeTab === "journey") {
      params.set("region", journey.region);
      if (journey.mode !== "default") params.set("mode", journey.mode);
    }
    if (activeTab === "raid") {
      writeRaid(params, raid);
    }
    if (activeTab === "builds") {
      writeSelection(params, builds);
    }
    if (activeTab === "drops") {
      if (drops.view === "jobs") params.set("view", "jobs");
      if (drops.item) params.set("item", drops.item);
    }
    if (activeTab === "items" && itemId) {
      params.set("item", itemId);
    }
    if (activeTab === "money") {
      writeMoney(params, money);
    }
    if (activeTab === "food" && food.dexId) {
      params.set("pokemon", String(food.dexId));
      if (food.form) params.set("form", food.form);
      if (food.spot) params.set("place", food.spot);
      if (food.fishing) params.set("fishing", "1");
    }
    if (activeTab === "trainers" && trainerId) {
      params.set("trainer", trainerId);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", nextUrl);
  }, [activeTab, spawnTypeFilter, spawnDetailId, formsDexId, legendaryId, shinyId, breeding, evolution, journey, raid, builds, drops, food, itemId, money, trainerId]);

  const handleJumpToSpawnType = (type: PokemonType) => {
    setSpawnTypeFilter(type);
    setActiveTab("spawns");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleJumpToPokemon = (name: string) => {
    setSpawnTypeFilter("");
    setSpawnSearch(name);
    setActiveTab("spawns");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Changes keep the rest of the selection, so a chosen opponent stays when a Pokémon is added.
  const openBuilds = (change: (current: BuildsSelection) => BuildsSelection) => {
    setBuilds(change);
    setActiveTab("builds");
    window.scrollTo({ top: 0 });
  };
  // Closes the details, which would be open again on the way back.
  const closeDetails = () => {
    setSpawnDetailId(null);
    setFormsDexId(null);
    setLegendaryId(null);
    setRaid((current) => ({ ...current, dexId: undefined }));
  };
  const handleBuildPokemon = (dexId: number, form?: string) => {
    closeDetails();
    openBuilds((current) => placeMember(current, { dexId, form }));
  };

  const handleOpenLegendary = (dexId: number) => {
    closeDetails();
    setLegendaryId(dexId);
    setActiveTab("legendary");
    window.scrollTo({ top: 0 });
  };

  const handleOpenRaid = (dexId: number) => {
    closeDetails();
    setRaid({ dexId });
    setActiveTab("raid");
    window.scrollTo({ top: 0 });
  };

  const handleFindShiny = (dexId: number) => {
    closeDetails();
    setShinyId(dexId);
    setActiveTab("shiny");
    window.scrollTo({ top: 0 });
  };

  const handleOpenBreeding = (selection: BreedingSelection) => {
    setBreeding(selection);
    setActiveTab("breeding");
    window.scrollTo({ top: 0 });
  };

  const handleOpenEvolution = (dexId: number) => {
    setEvolution({ view: "pokemon", dexId });
    setActiveTab("evolution");
    window.scrollTo({ top: 0 });
  };

  const handleOpenItem = (id: string) => {
    setItemId(id);
    setActiveTab("items");
    window.scrollTo({ top: 0 });
  };

  const handleFindFood = (dexId: number, form?: string) => {
    closeDetails();
    setFood({ dexId, form });
    setActiveTab("food");
    window.scrollTo({ top: 0 });
  };

  const handleBuildForTrainer = (id: string) =>
    openBuilds((current) => ({
      ...current,
      trainerId: id,
      foeForms: undefined,
      level: undefined,
      slot: null,
      guest: undefined,
    }));

  const handleOpenPage = (tab: PageTab) => {
    setLegendaryRegion("");
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  const t = translations[lang];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={handleOpenPage}
        lang={lang}
        onLangChange={setLang}
        t={t}
      />

      <OpenItemContext.Provider value={handleOpenItem}>
      <main className="flex-1 pb-12">
        {activeTab === "spawns" ? (
          <SpawnLookupPage
            spawns={typedSpawns}
            evolutionData={typedEvolutions}
            search={spawnSearch}
            onSearchChange={setSpawnSearch}
            selectedType={spawnTypeFilter}
            onTypeChange={setSpawnTypeFilter}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            onOpenEvolution={handleOpenEvolution}
            detailDexId={spawnDetailId}
            onDetailChange={setSpawnDetailId}
            lang={lang}
            t={t}
          />
        ) : activeTab === "forms" ? (
          <SpecialFormsPage
            spawns={typedSpawns}
            selectedDexId={formsDexId}
            onSelect={setFormsDexId}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "legendary" ? (
          <LegendaryPage
            spawns={typedSpawns}
            selectedDexId={legendaryId}
            onSelect={setLegendaryId}
            initialRegion={legendaryRegion}
            onJumpToSpawnType={handleJumpToSpawnType}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenRaid={handleOpenRaid}
            lang={lang}
            t={t}
          />
        ) : activeTab === "builds" ? (
          <BuildsPage
            spawns={typedSpawns}
            trainersData={typedTrainers}
            selection={builds}
            onChange={setBuilds}
            onOpenBreeding={handleOpenBreeding}
            lang={lang}
            t={t}
          />
        ) : activeTab === "drops" ? (
          <DropsPage
            spawns={typedSpawns}
            selection={drops}
            onChange={setDrops}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "food" ? (
          <FoodPage
            spawns={typedSpawns}
            selection={food}
            onChange={setFood}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "items" ? (
          <ItemsPage
            spawns={typedSpawns}
            selectedId={itemId}
            onSelect={setItemId}
            onOpenDrops={(item) => {
              setDrops({ view: "items", item });
              handleOpenPage("drops");
            }}
            onOpenEvolution={(item) => {
              setEvolution({ view: "items", item });
              handleOpenPage("evolution");
            }}
            onOpenBreeding={() => handleOpenPage("breeding")}
            onOpenMoney={(goal, item) => {
              setMoney({ goal, item });
              handleOpenPage("money");
            }}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "money" ? (
          <MoneyPage
            trainersData={typedTrainers}
            selection={money}
            onChange={setMoney}
            onOpenPage={handleOpenPage}
            lang={lang}
            t={t}
          />
        ) : activeTab === "shiny" ? (
          <ShinyPage
            spawns={typedSpawns}
            evolutionData={typedEvolutions}
            selectedDexId={shinyId}
            onSelect={setShinyId}
            onOpenLegendary={handleOpenLegendary}
            onOpenBreeding={(dexId) => handleOpenBreeding({ dexId, shiny: true })}
            onOpenFood={handleFindFood}
            lang={lang}
            t={t}
          />
        ) : activeTab === "breeding" ? (
          <BreedingPage
            spawns={typedSpawns}
            selection={breeding}
            onChange={setBreeding}
            onOpenSpawn={handleJumpToPokemon}
            onOpenRaid={handleOpenRaid}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "evolution" ? (
          <EvolutionPage
            spawns={typedSpawns}
            selection={evolution}
            onChange={setEvolution}
            onOpenSpawn={handleJumpToPokemon}
            lang={lang}
            t={t}
          />
        ) : activeTab === "journey" ? (
          <JourneyPage
            trainersData={typedTrainers}
            selection={journey}
            onChange={setJourney}
            onOpenTrainer={(id) => {
              setTrainerId(id);
              handleOpenPage("trainers");
            }}
            onOpenBuilds={handleBuildForTrainer}
            onOpenLegendaries={(region) => {
              closeDetails();
              handleOpenPage("legendary");
              setLegendaryRegion(region);
            }}
            lang={lang}
            t={t}
          />
        ) : activeTab === "raid" ? (
          <RaidPage
            spawns={typedSpawns}
            selection={raid}
            onChange={setRaid}
            onJumpToSpawnType={handleJumpToSpawnType}
            onOpenBuilds={handleBuildPokemon}
            onOpenFood={handleFindFood}
            onOpenShiny={handleFindShiny}
            onOpenLegendary={handleOpenLegendary}
            lang={lang}
            t={t}
          />
        ) : activeTab === "trainers" ? (
          <TrainerScoutingPage
            trainersData={typedTrainers}
            evolutionData={typedEvolutions}
            selectedTrainerId={trainerId}
            onSelectTrainer={setTrainerId}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            onOpenBuilds={handleBuildForTrainer}
            onOpenEvolution={handleOpenEvolution}
            lang={lang}
            t={t}
          />
        ) : activeTab === "about" ? (
          <AboutPage onOpenPage={handleOpenPage} lang={lang} t={t} />
        ) : (
          <TypeChartPage
            spawns={typedSpawns}
            onJumpToSpawnType={handleJumpToSpawnType}
            t={t}
          />
        )}
      </main>
      </OpenItemContext.Provider>

      <footer className="border-t border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <span className="text-xs text-slate-400">{t.appTitle}</span>
          <button
            type="button"
            onClick={() => handleOpenPage("about")}
            className="min-h-8 text-xs font-medium text-slate-400 underline-offset-4 hover:text-slate-200 hover:underline cursor-pointer"
          >
            {t.aboutLabel}
          </button>
        </div>
      </footer>
    </div>
  );
};

export default App;
