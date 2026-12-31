import {
  Amphora, Anchor, Bone, Building2, Castle, Church, Crown, DoorOpen, Droplets, Eye, Flame, Gem, Hexagon, House, KeyRound, Landmark, Orbit, Pickaxe, Pyramid,
  Sailboat, Ship, Shovel, Skull, Snowflake, Sparkles, Star, Swords, Telescope, Tent, Trophy, WandSparkles, Waves, type LucideIcon,
} from 'lucide-react';
import type { Place, PlaceArea, PlaceKind, PlacesData } from '../../types';

const ICONS: Record<string, LucideIcon> = {
  town: Building2, village: House, 'witch-hut': WandSparkles, outpost: Swords, mansion: Castle, temple: Landmark, pyramid: Pyramid, igloo: Snowflake,
  shipwreck: Ship, 'shipwreck-cove': Anchor, 'fishing-boat': Sailboat, 'ocean-ruins': Waves, 'land-ruins': Amphora, 'ruined-portal': DoorOpen, monument: Church,
  mineshaft: Pickaxe, dungeon: Skull, stronghold: Eye, 'ancient-city': Skull, 'trial-chambers': KeyRound, 'buried-treasure': Gem, 'trail-ruins': Shovel,
  well: Droplets, camp: Tent, 'nether-fortress': Castle, bastion: Flame, 'nether-fossil': Bone, 'end-city': Orbit, 'cobblemon-ruins': Amphora,
  'fossil-site': Bone, 'archaeological-site': Shovel, observatory: Telescope, 'wishing-weald': Star, 'mega-site': Sparkles, megaroid: Gem, 'mage-tower': WandSparkles,
  spire: Castle, 'underground-room': DoorOpen, 'bee-hive': Hexagon, 'glacial-hut': Snowflake, 'valley-lodge': House, 'desert-outpost': Tent,
};

export const getPlaceIcon = (id: string, place: Place): LucideIcon => (place.type === 'gym' ? (place.league ? Trophy : Swords) : (ICONS[id] ?? (place.kinds.some((k) => k.legends) ? Crown : Landmark)));

/** The chosen area, or the one most of its biomes belong to. */
export function getPlaceTheme(data: PlacesData, kind: PlaceKind, area: PlaceArea | ''): PlaceArea {
  if (area && kind.areas.includes(area)) return area;
  if (kind.cave) return 'cave';
  const count = (a: PlaceArea) => (kind.biomes ?? []).filter((b) => data.biomes[b].area === a).length;
  return (!kind.everywhere && [...kind.areas].sort((a, b) => count(b) - count(a))[0]) || 'mountain';
}
