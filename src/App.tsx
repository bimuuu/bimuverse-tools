import React, { useState, useEffect } from 'react';
import spawnsData from './data/spawns.json';
import trainersData from './data/trainers.json';
import evolutionData from './data/evolution-chains.json';
import type { EvolutionDataset, Language, PageTab, PokemonType, SpawnEntry, TrainersDataset } from './types';
import { translations } from './i18n/translations';
import { Header } from './components/Header';
import { SpawnLookupPage } from './pages/SpawnLookupPage';
import { TrainerScoutingPage } from './pages/TrainerScoutingPage';
import { TypeChartPage } from './pages/TypeChartPage';

const typedSpawns = spawnsData as SpawnEntry[];
const typedTrainers = trainersData as TrainersDataset;
const typedEvolutions = evolutionData as EvolutionDataset;

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PageTab>(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'trainers') return 'trainers';
    if (tab === 'type-chart') return 'type-chart';
    return 'spawns';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('bimuverse-lang');
    return saved === 'en' ? 'en' : 'th';
  });

  const [spawnTypeFilter, setSpawnTypeFilter] = useState<PokemonType | ''>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('type') as PokemonType) || '';
  });

  const [spawnSearch, setSpawnSearch] = useState<string>('');

  useEffect(() => {
    localStorage.setItem('bimuverse-lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync URL query params for shareability & back button support
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('tab', activeTab);
    if (activeTab === 'spawns' && spawnTypeFilter) {
      params.set('type', spawnTypeFilter);
    }
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [activeTab, spawnTypeFilter]);

  const handleJumpToSpawnType = (type: PokemonType) => {
    setSpawnTypeFilter(type);
    setActiveTab('spawns');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToPokemon = (name: string) => {
    setSpawnTypeFilter('');
    setSpawnSearch(name);
    setActiveTab('spawns');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = translations[lang];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        lang={lang}
        onLangChange={setLang}
        t={t}
      />

      <main className="flex-1 pb-12">
        {activeTab === 'spawns' ? (
          <SpawnLookupPage
            spawns={typedSpawns}
            evolutionData={typedEvolutions}
            search={spawnSearch}
            onSearchChange={setSpawnSearch}
            selectedType={spawnTypeFilter}
            onTypeChange={setSpawnTypeFilter}
            onJumpToPokemon={handleJumpToPokemon}
            t={t}
          />
        ) : activeTab === 'trainers' ? (
          <TrainerScoutingPage
            trainersData={typedTrainers}
            evolutionData={typedEvolutions}
            onJumpToSpawnType={handleJumpToSpawnType}
            onJumpToPokemon={handleJumpToPokemon}
            lang={lang}
            t={t}
          />
        ) : (
          <TypeChartPage
            spawns={typedSpawns}
            onJumpToSpawnType={handleJumpToSpawnType}
            t={t}
          />
        )}
      </main>
    </div>
  );
};

export default App;
