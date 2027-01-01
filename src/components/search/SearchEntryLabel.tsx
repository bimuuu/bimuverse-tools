import React from 'react';
import { Swords } from 'lucide-react';
import type { Language, PageTab, SearchEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BaitGroup, Water } from '../../utils/fishing';
import { isPlaceKnown } from '../../utils/formNames';
import { getFormWay } from '../../utils/formWays';
import { getMenuGroup, getMenuPage } from '../../utils/menu';
import { getPageLabels } from '../../utils/pages';
import { hasThai } from '../../utils/searchName';
import { BiomeTile, getBiomeLook, getGroupLook } from '../biomes/biomeLooks';
import { ItemIcon } from '../items/ItemIcon';
import { PokemonSprite } from '../TypeBadge';

const SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export const PageIcon: React.FC<{ tab: PageTab }> = ({ tab }) => {
  const { icon: Icon, activeClass } = getMenuPage(tab);
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${activeClass}`}>
      <Icon className="h-4 w-4" />
    </span>
  );
};

/** Picture, name and a short note of something the site search found. */
export function describeEntry(entry: SearchEntry, text: string, lang: Language, t: Translations): { icon: React.ReactNode; name: string; note: string } {
  const s = t.search;
  const thai = lang === 'th' || hasThai(text);
  switch (entry.kind) {
    case 'pokemon':
      return { icon: <PokemonSprite src={`${SPRITES}/${entry.form?.sprite || entry.dexId}.png`} alt="" className="h-10 w-10 shrink-0" />, name: entry.name, note: entry.form ? (entry.form.special || getFormWay(entry.dexId, entry.form.label) ? s.formNote : isPlaceKnown(entry.dexId, entry.form.label) ? s.formPlaceNote : s.formStatsNote) : thai ? entry.th : '' };
    case 'item':
      return { icon: <ItemIcon id={entry.id} />, name: entry.name, note: lang === 'th' ? entry.th : '' };
    case 'move':
      return { icon: <PageIcon tab="moves" />, name: entry.name, note: thai ? entry.th : s.moveNote };
    case 'ability':
      return { icon: <PageIcon tab="abilities" />, name: entry.name, note: thai ? entry.th : s.abilityNote };
    case 'biome':
      return { icon: <BiomeTile biome={getBiomeLook(entry.id)} />, name: entry.name, note: (thai && entry.th) || s.biomeNote };
    case 'biomeGroup':
      return { icon: <BiomeTile biome={getGroupLook(entry.id)} />, name: entry.name, note: [thai && entry.th, t.biomesPage.count(entry.count)].filter(Boolean).join(' · ') };
    case 'place':
      return { icon: <PageIcon tab="places" />, name: entry.name, note: (thai && entry.th) || s.placeNote };
    case 'trainer':
      return {
        icon: (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
            <Swords className="h-4 w-4" />
          </span>
        ),
        name: entry.name,
        note: `${t.journey.regions[entry.region]} · ${t.journey.roles[entry.role]}`,
      };
    case 'fishing':
      return {
        icon: <PageIcon tab="fishing" />,
        name: entry.water ? t.fishing.waters[entry.water as Water] : t.fishing.wishes[entry.bait as BaitGroup],
        note: entry.water ? s.fishWater : s.fishBait,
      };
    case 'faq':
      return { icon: <PageIcon tab="help" />, name: t.faq.items[entry.id][0], note: '' };
    case 'page': {
      const group = getMenuGroup(entry.tab);
      return { icon: <PageIcon tab={entry.tab} />, name: getPageLabels(t)[entry.tab], note: group ? t.navGroups[group] : '' };
    }
  }
}
