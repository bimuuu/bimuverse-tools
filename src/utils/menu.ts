import {
  Backpack,
  Bike,
  Bone,
  BookCheck,
  BookOpen,
  Cherry,
  ChevronsUp,
  CircleHelp,
  Coins,
  Compass,
  Crown,
  Dumbbell,
  Egg,
  Fingerprint,
  Fish,
  Flag,
  Gem,
  GitBranch,
  Grid3X3,
  Info,
  Map as MapIcon,
  MapPin,
  Package,
  PackageSearch,
  PawPrint,
  Sparkles,
  Rocket,
  ShieldCheck,
  Star,
  Swords,
  HeartPulse,
  Keyboard,
  Target,
  Trees,
  UserRound,
  WalletCards,
  Utensils,
  Wand2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { NavGroup, PageTab } from "../types";

export interface MenuPage {
  id: PageTab;
  icon: LucideIcon;
  /** Colour of the page, for a light background with dark text. */
  activeClass: string;
}

/** Sorted by what the player is doing. */
export const MENU: { id: NavGroup; pages: MenuPage[] }[] = [
  {
    id: "explore",
    pages: [
      { id: "start", icon: Rocket, activeClass: "bg-lime-300" },
      { id: "journey", icon: Flag, activeClass: "bg-indigo-400" },
      { id: "tools", icon: Keyboard, activeClass: "bg-fuchsia-300" },
      { id: "biomes", icon: Trees, activeClass: "bg-green-300" },
      { id: "places", icon: MapPin, activeClass: "bg-teal-300" },
      { id: "ride", icon: Bike, activeClass: "bg-cyan-300" },
    ],
  },
  {
    id: "catch",
    pages: [
      { id: "spawns", icon: Compass, activeClass: "bg-emerald-500" },
      { id: "dex", icon: BookCheck, activeClass: "bg-rose-300" },
      { id: "hunt", icon: MapIcon, activeClass: "bg-lime-400" },
      { id: "catching", icon: Target, activeClass: "bg-red-400" },
      { id: "fishing", icon: Fish, activeClass: "bg-sky-400" },
      { id: "fossils", icon: Bone, activeClass: "bg-orange-200" },
      { id: "legendary", icon: Crown, activeClass: "bg-fuchsia-400" },
      { id: "shiny", icon: Star, activeClass: "bg-yellow-300" },
      { id: "alphas", icon: PawPrint, activeClass: "bg-violet-400" },
    ],
  },
  {
    id: "raise",
    pages: [
      { id: "evolution", icon: GitBranch, activeClass: "bg-cyan-400" },
      { id: "breeding", icon: Egg, activeClass: "bg-orange-400" },
      { id: "upgrade", icon: ChevronsUp, activeClass: "bg-blue-300" },
      { id: "training", icon: Dumbbell, activeClass: "bg-purple-400" },
      { id: "forms", icon: Sparkles, activeClass: "bg-violet-400" },
      { id: "powers", icon: Zap, activeClass: "bg-amber-400" },
    ],
  },
  {
    id: "battle",
    pages: [
      { id: "builds", icon: Wand2, activeClass: "bg-teal-400" },
      { id: "counters", icon: ShieldCheck, activeClass: "bg-pink-300" },
      { id: "trainers", icon: Swords, activeClass: "bg-amber-500" },
      { id: "raid", icon: Gem, activeClass: "bg-rose-400" },
      { id: "type-chart", icon: Grid3X3, activeClass: "bg-sky-500" },
      { id: "basics", icon: HeartPulse, activeClass: "bg-fuchsia-300" },
      { id: "moves", icon: BookOpen, activeClass: "bg-green-400" },
      { id: "abilities", icon: Fingerprint, activeClass: "bg-orange-300" },
      { id: "held", icon: Backpack, activeClass: "bg-red-300" },
    ],
  },
  {
    id: "items",
    pages: [
      { id: "items", icon: PackageSearch, activeClass: "bg-amber-300" },
      { id: "drops", icon: Package, activeClass: "bg-lime-400" },
      { id: "food", icon: Utensils, activeClass: "bg-pink-400" },
      { id: "berries", icon: Cherry, activeClass: "bg-blue-400" },
      { id: "money", icon: Coins, activeClass: "bg-emerald-400" },
      { id: "cards", icon: WalletCards, activeClass: "bg-violet-300" },
    ],
  },
];

/** Pages with a button of their own, outside the menus. */
const MINE: MenuPage = { id: "plans", icon: UserRound, activeClass: "bg-violet-300" };
const HELP: MenuPage = { id: "help", icon: CircleHelp, activeClass: "bg-yellow-300" };
const ABOUT: MenuPage = { id: "about", icon: Info, activeClass: "bg-slate-200" };

export const getMenuPage = (tab: PageTab): MenuPage =>
  MENU.flatMap((group) => group.pages).find((page) => page.id === tab) ?? [MINE, HELP].find((page) => page.id === tab) ?? ABOUT;

export const getMenuGroup = (tab: PageTab): NavGroup | undefined =>
  MENU.find((group) => group.pages.some((page) => page.id === tab))?.id;
