import battleTermsTh from '../data/battle_terms_th.json';
import moveTypesData from '../data/move_types.json';
import type { Language, PokemonType } from '../types';

export type BattleTermKind = 'move' | 'item' | 'ability';

export interface BattleTermDetails {
  kind: BattleTermKind;
  slug: string;
  name: string;
  effectEn: string;
  // Move-only fields
  type?: PokemonType;
  damageClass?: 'physical' | 'special' | 'status';
  power?: number | null;
  accuracy?: number | null;
}

const STORAGE_KEY = 'bimuverse-battle-terms-v1';

// Known PokéAPI slug overrides for names whose normalized form differs from PokéAPI
const ALIAS_MAP: Record<BattleTermKind, Record<string, string>> = {
  move: {
    'vice-grip': 'vise-grip',
  },
  item: {
    'kings-rock': 'kings-rock',
    'heavy-duty-boots': 'heavy-duty-boots',
  },
  ability: {
    'as-one-glastrier': 'as-one-glastrier',
    'as-one-spectrier': 'as-one-spectrier',
  },
};

const dict = battleTermsTh as Record<BattleTermKind, Record<string, string>>;
const moveTypeMap = moveTypesData as Record<string, PokemonType>;

// Build compact-key lookup maps so Showdown-style names like "shadowball" or "swiftswim"
// resolve cleanly to both the Thai dictionary and the canonical PokéAPI slug.
const compactToSlug: Record<BattleTermKind, Map<string, string>> = {
  move: new Map(),
  item: new Map(),
  ability: new Map(),
};

(['move', 'item', 'ability'] as BattleTermKind[]).forEach((kind) => {
  for (const slug of Object.keys(dict[kind] || {})) {
    compactToSlug[kind].set(slug.replace(/[^a-z0-9]/g, ''), slug);
  }
});

// Track 404 / not-found terms so developers can inspect and extend ALIAS_MAP
const missingTerms = new Set<string>();

export function getMissingBattleTerms(): string[] {
  return [...missingTerms].sort();
}

export function normalizeSlug(name: string): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/['’.,:()]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function toBattleTermSlug(kind: BattleTermKind, rawName: string): string {
  const cleaned = normalizeSlug(rawName);
  if (ALIAS_MAP[kind]?.[cleaned]) return ALIAS_MAP[kind][cleaned];
  if (dict[kind]?.[cleaned]) return cleaned;

  const compact = cleaned.replace(/[^a-z0-9]/g, '');
  return compactToSlug[kind].get(compact) || cleaned;
}

const DISPLAY_NAME_OVERRIDES: Record<string, string> = {
  'u-turn': 'U-turn',
  'will-o-wisp': 'Will-O-Wisp',
  'x-scissor': 'X-Scissor',
  'power-up-punch': 'Power-Up Punch',
  'freeze-dry': 'Freeze-Dry',
  'baby-doll-eyes': 'Baby-Doll Eyes',
  'heavy-duty-boots': 'Heavy-Duty Boots',
  'soul-heart': 'Soul-Heart',
  'well-baked-body': 'Well-Baked Body',
  'double-edge': 'Double-Edge',
  'v-create': 'V-create',
  'as-one-glastrier': 'As One (Glastrier)',
  'as-one-spectrier': 'As One (Spectrier)',
};

/**
 * Formats compact/lowercase Move, Ability, or Item names (e.g. "rocktomb", "rockhead", "sturdy")
 * into readable Title Case with spaces using the canonical slug map.
 */
export function formatBattleTermName(kind: BattleTermKind, rawName: string): string {
  const trimmed = String(rawName || '').trim();
  if (!trimmed) return '';

  // Already formatted with uppercase letters or spaces — preserve original display casing
  if (trimmed !== trimmed.toLowerCase() || /[\s()]/.test(trimmed)) {
    return trimmed;
  }

  const slug = toBattleTermSlug(kind, trimmed);
  if (DISPLAY_NAME_OVERRIDES[slug]) return DISPLAY_NAME_OVERRIDES[slug];

  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getMoveType(rawName: string): PokemonType | null {
  const slug = toBattleTermSlug('move', rawName);
  return moveTypeMap[slug] || null;
}

export function getThaiEffect(kind: BattleTermKind, rawName: string): string | null {
  const slug = toBattleTermSlug(kind, rawName);
  return dict[kind]?.[slug] || null;
}

export function getLocalizedEffect(
  kind: BattleTermKind,
  rawName: string,
  effectEn: string | undefined,
  lang: Language,
): string {
  if (lang === 'th') {
    const th = getThaiEffect(kind, rawName);
    if (th) return th;
  }
  return effectEn || '';
}

// In-memory cache + localStorage persistence
const memoryCache = new Map<string, BattleTermDetails | null>();
const inflight = new Map<string, Promise<BattleTermDetails | null>>();
let storageLoaded = false;

function loadStorageCache() {
  if (storageLoaded) return;
  storageLoaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, BattleTermDetails | null>;
    for (const [k, v] of Object.entries(parsed)) {
      memoryCache.set(k, v);
    }
  } catch {
    // ignore storage errors
  }
}

function saveStorageCache() {
  try {
    const obj: Record<string, BattleTermDetails | null> = {};
    for (const [k, v] of memoryCache.entries()) {
      obj[k] = v;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // ignore quota/storage errors
  }
}

function cleanEffectText(text: string | undefined, effectChance?: number | null): string {
  if (!text) return '';
  let result = text.replace(/\s+/g, ' ').replace(/\f/g, ' ').trim();
  if (effectChance != null) {
    result = result.replace(/\$effect_chance%/g, `${effectChance}%`);
  }
  return result;
}

function extractEnglishEffect(data: {
  effect_chance?: number | null;
  effect_entries?: { short_effect?: string; effect?: string; language?: { name?: string } }[];
  flavor_text_entries?: { text?: string; flavor_text?: string; language?: { name?: string } }[];
}): string {
  const enEntry = data.effect_entries?.find((e) => e.language?.name === 'en');
  if (enEntry?.short_effect) {
    return cleanEffectText(enEntry.short_effect, data.effect_chance);
  }
  if (enEntry?.effect) {
    const firstSentence = enEntry.effect.split(/(?<=\.)\s/)[0];
    return cleanEffectText(firstSentence, data.effect_chance);
  }
  const enFlavor = data.flavor_text_entries?.find((e) => e.language?.name === 'en');
  if (enFlavor) {
    return cleanEffectText(enFlavor.text || enFlavor.flavor_text, data.effect_chance);
  }
  return '';
}

export function getCachedBattleTerm(
  kind: BattleTermKind,
  rawName: string,
): BattleTermDetails | null | undefined {
  loadStorageCache();
  const slug = toBattleTermSlug(kind, rawName);
  const key = `${kind}:${slug}`;
  return memoryCache.has(key) ? memoryCache.get(key) : undefined;
}

export async function fetchBattleTerm(
  kind: BattleTermKind,
  rawName: string,
): Promise<BattleTermDetails | null> {
  loadStorageCache();
  const slug = toBattleTermSlug(kind, rawName);
  if (!slug) return null;

  const key = `${kind}:${slug}`;
  if (memoryCache.has(key)) {
    return memoryCache.get(key) ?? null;
  }

  const existing = inflight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/${kind}/${slug}`);
      if (!res.ok) {
        const entryLabel = `${kind}:${rawName} (slug: ${slug}, status: ${res.status})`;
        if (!missingTerms.has(entryLabel)) {
          missingTerms.add(entryLabel);
          console.warn(`[BattleTerms] Not found on PokéAPI -> ${entryLabel}`);
        }
        memoryCache.set(key, null);
        saveStorageCache();
        return null;
      }
      const data = await res.json();
      const details: BattleTermDetails = {
        kind,
        slug,
        name: rawName,
        effectEn: extractEnglishEffect(data),
      };
      if (kind === 'move') {
        details.type = data.type?.name as PokemonType | undefined;
        details.damageClass = data.damage_class?.name as
          | 'physical'
          | 'special'
          | 'status'
          | undefined;
        details.power = data.power ?? null;
        details.accuracy = data.accuracy ?? null;
      }
      memoryCache.set(key, details);
      saveStorageCache();
      return details;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}
