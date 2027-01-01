import type { PokemonType } from '../types';

/** Things in battle that the texts of moves and abilities take for granted. */
export const BASICS = ['status', 'weather', 'terrain', 'hazards'] as const;
export type BasicsTopic = (typeof BASICS)[number];

/** Names as in the game; the keys are ids of battle-data.json. */
export interface BasicsLinks {
  moves?: Record<string, string>;
  abilities?: Record<string, string>;
  /** Items of Cobblemon. */
  items?: Record<string, string>;
}
interface BasicsEntry extends BasicsLinks {
  id: BasicsId;
  /** Types it does nothing to. */
  safe?: PokemonType[];
}
export type BasicsId =
  | 'burn' | 'paralysis' | 'poison' | 'sleep' | 'freeze' | 'confusion'
  | 'sun' | 'rain' | 'sandstorm' | 'snow'
  | 'electric' | 'grassy' | 'misty' | 'psychic'
  | 'stealthRock' | 'spikes' | 'toxicSpikes' | 'stickyWeb';

/** The texts are in the translations under the same ids. */
export const BASICS_ENTRIES: Record<BasicsTopic, BasicsEntry[]> = {
  status: [
    { id: 'burn', safe: ['fire'], moves: { willowisp: 'Will-O-Wisp', scald: 'Scald' }, items: { burn_heal: 'Burn Heal', rawst_berry: 'Rawst Berry' } },
    { id: 'paralysis', safe: ['electric'], moves: { thunderwave: 'Thunder Wave', nuzzle: 'Nuzzle' }, items: { paralyze_heal: 'Paralyze Heal', cheri_berry: 'Cheri Berry' } },
    { id: 'poison', safe: ['poison', 'steel'], moves: { toxic: 'Toxic', poisonpowder: 'Poison Powder' }, items: { antidote: 'Antidote', pecha_berry: 'Pecha Berry' } },
    { id: 'sleep', moves: { spore: 'Spore', hypnosis: 'Hypnosis' }, items: { awakening: 'Awakening', chesto_berry: 'Chesto Berry' } },
    { id: 'freeze', safe: ['ice'], moves: { icebeam: 'Ice Beam', blizzard: 'Blizzard' }, items: { ice_heal: 'Ice Heal', aspear_berry: 'Aspear Berry' } },
    { id: 'confusion', moves: { confuseray: 'Confuse Ray', supersonic: 'Supersonic' }, items: { persim_berry: 'Persim Berry' } },
  ],
  weather: [
    { id: 'sun', moves: { sunnyday: 'Sunny Day' }, abilities: { drought: 'Drought' }, items: { heat_rock: 'Heat Rock' } },
    { id: 'rain', moves: { raindance: 'Rain Dance' }, abilities: { drizzle: 'Drizzle' }, items: { damp_rock: 'Damp Rock' } },
    { id: 'sandstorm', safe: ['rock', 'ground', 'steel'], moves: { sandstorm: 'Sandstorm' }, abilities: { sandstream: 'Sand Stream' }, items: { smooth_rock: 'Smooth Rock' } },
    { id: 'snow', moves: { snowscape: 'Snowscape' }, abilities: { snowwarning: 'Snow Warning' }, items: { icy_rock: 'Icy Rock' } },
  ],
  terrain: [
    { id: 'electric', moves: { electricterrain: 'Electric Terrain' }, abilities: { electricsurge: 'Electric Surge' } },
    { id: 'grassy', moves: { grassyterrain: 'Grassy Terrain' }, abilities: { grassysurge: 'Grassy Surge' } },
    { id: 'misty', moves: { mistyterrain: 'Misty Terrain' }, abilities: { mistysurge: 'Misty Surge' } },
    { id: 'psychic', moves: { psychicterrain: 'Psychic Terrain' }, abilities: { psychicsurge: 'Psychic Surge' } },
  ],
  hazards: [
    { id: 'stealthRock', moves: { stealthrock: 'Stealth Rock', stoneaxe: 'Stone Axe' } },
    { id: 'spikes', safe: ['flying'], moves: { spikes: 'Spikes', ceaselessedge: 'Ceaseless Edge' } },
    { id: 'toxicSpikes', safe: ['flying', 'poison', 'steel'], moves: { toxicspikes: 'Toxic Spikes' }, abilities: { toxicdebris: 'Toxic Debris' } },
    { id: 'stickyWeb', safe: ['flying'], moves: { stickyweb: 'Sticky Web' } },
  ],
};

/** What helps with everything of a topic. */
export const BASICS_HELP: Partial<Record<BasicsTopic, BasicsLinks>> = {
  status: { items: { full_heal: 'Full Heal', lum_berry: 'Lum Berry' } },
  terrain: { items: { terrain_extender: 'Terrain Extender' } },
  hazards: { moves: { rapidspin: 'Rapid Spin', defog: 'Defog' }, items: { heavy_duty_boots: 'Heavy-Duty Boots' } },
};

const CLEARS_HAZARDS = ['rapidspin', 'mortalspin', 'defog'];
/** Texts that only sound like it. */
const NOT_ABOUT = ['sandtomb', 'burnup', 'powdersnow'];
const TEXTS: [BasicsTopic, RegExp][] = [
  ['hazards', /trap of (poison )?spikes|trap of levitating|poison spikes|sticky net|splinters|Stealth Rock/],
  ['terrain', /terrain/i],
  ['weather', /\brain\b|\bsun\b|sunlight|sunny|sandstorm|snowstorm|\bsnow\b|hail/i],
  ['status', /\bburn(s|ed|ing)?\b|paraly[sz]|poison(s|ed|ing)?\b(?!-type| types?)|sleep|frozen|freez|confus|status condition/i],
];

/** Held items, by their id in held.json, that only make sense to who knows the topic. */
export const HELD_TOPICS: Record<string, BasicsTopic> = {
  weather_rocks: 'weather',
  utility_umbrella: 'weather',
  safety_goggles: 'weather',
  terrain_extender: 'terrain',
  terrain_seeds: 'terrain',
  heavy_duty_boots: 'hazards',
  flame_orb: 'status',
  toxic_orb: 'status',
};

/** What to read up on to understand a move or an ability, from its English text. */
export const getBasicsTopic = (id: string, desc: string): BasicsTopic | undefined =>
  CLEARS_HAZARDS.includes(id) ? 'hazards' : id.endsWith('terrain') ? 'terrain' : NOT_ABOUT.includes(id) ? undefined : TEXTS.find(([, words]) => words.test(desc))?.[0];
