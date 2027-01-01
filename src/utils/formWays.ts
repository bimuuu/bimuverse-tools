import { ALL_TYPES } from './typeEffectiveness';

/** What is worth knowing when the item is used. */
export type FormNote = 'spend' | 'back' | 'rotom' | 'deoxys' | 'cosplay' | 'day' | 'bond' | 'ange' | 'cube';
/** What changes the form in a battle. */
export type FormMoment = 'blade' | 'sunshine' | 'zen' | 'noice' | 'ash' | 'pirouette' | 'busted' | 'meteor' | 'school' | 'complete' | 'terastal' | 'tera' | 'maskTera';

export type FormWay =
  /** The item is used on the Pokémon, or held by it. */
  | { kind: 'use' | 'hold'; item: { id: string; name: string }; note?: FormNote }
  /** Put together from parts of Zygarde. */
  | { kind: 'build'; item: { id: string; name: string }; cells: number; cores: number; minutes: number }
  | { kind: 'battle'; when: FormMoment };

const item = (name: string, id = name.toLowerCase().replace(/ /g, '_')) => ({ id: `mega_showdown:${id}`, name });
const use = (name: string, note?: FormNote, id?: string): FormWay => ({ kind: 'use', item: item(name, id), note });
const hold = (name: string): FormWay => ({ kind: 'hold', item: item(name) });
const battle = (when: FormMoment): FormWay => ({ kind: 'battle', when });
const build = (cells: number, cores: number, minutes: number): FormWay => ({ kind: 'build', item: item('Reassembly Unit'), cells, cores, minutes });
const all = (labels: string[], way: FormWay): Record<string, FormWay> => Object.fromEntries(labels.map((label) => [label, way]));

const PLATES: Record<string, string> = {
  fire: 'Flame', water: 'Splash', electric: 'Zap', grass: 'Meadow', ice: 'Icicle', fighting: 'Fist', poison: 'Toxic', ground: 'Earth', flying: 'Sky',
  psychic: 'Mind', bug: 'Insect', rock: 'Stone', ghost: 'Spooky', dragon: 'Draco', dark: 'Dread', steel: 'Iron', fairy: 'Pixie',
};
const byType = (name: (type: string, label: string) => string): Record<string, FormWay> =>
  Object.fromEntries(ALL_TYPES.filter((type) => type !== 'normal').map((type) => {
    const label = type[0].toUpperCase() + type.slice(1);
    return [label, hold(name(type, label))];
  }));
const THERIAN = { Therian: use('Reveal Glass', 'back') };

/** From the code of Mega Showdown and the abilities in the battle engine of the modpack. */
const WAYS: Record<number, Record<string, FormWay>> = {
  25: all(['Cosplay', 'Belle', 'Libre', 'PhD', 'Pop-Star', 'Rock-Star'], use('PikaCase', 'cosplay', 'pika_case')),
  386: all(['Attack', 'Speed', 'Defense'], use('Deoxys Meteorite', 'deoxys')),
  421: { Sunshine: battle('sunshine') },
  479: all(['Heat', 'Fan', 'Mow', 'Frost', 'Wash'], use('Rotom Catalogue', 'rotom')),
  483: { Origin: hold('Adamant Crystal') },
  484: { Origin: hold('Lustrous Globe') },
  487: { Origin: hold('Griseous Core') },
  492: { Sky: use('Gracidea Flower', 'day') },
  493: byType((type) => `${PLATES[type]} Plate`),
  555: all(['Zen', 'Galar-Zen'], battle('zen')),
  641: THERIAN,
  642: THERIAN,
  645: THERIAN,
  905: THERIAN,
  648: { Pirouette: battle('pirouette') },
  658: { Bond: use('Ash Cap', 'bond'), Ash: battle('ash') },
  670: { Ange: { kind: 'hold', item: { id: 'zamega:ange', name: 'Ange' }, note: 'ange' } },
  681: { Blade: battle('blade') },
  718: { '10%': build(9, 1, 2), '50%-C': build(95, 5, 10), '10%-C': use('Zygarde Cube', 'cube'), Complete: battle('complete') },
  720: { Unbound: use('Prison Bottle', 'back') },
  741: { 'Pom-Pom': use('Yellow Nectar', 'spend'), 'Pa’u': use('Pink Nectar', 'spend'), Sensu: use('Purple Nectar', 'spend') },
  746: { School: battle('school') },
  773: byType((_, label) => `${label} Memory`),
  774: { Meteor: battle('meteor') },
  778: { Busted: battle('busted') },
  875: { 'Noice-Face': battle('noice') },
  888: { Crowned: hold('Rusted Sword') },
  889: { Crowned: hold('Rusted Shield') },
  1017: {
    Wellspring: hold('Wellspring Mask'),
    Hearthflame: hold('Hearthflame Mask'),
    Cornerstone: hold('Cornerstone Mask'),
    'Teal-Tera': battle('tera'),
    ...all(['Wellspring-Tera', 'Hearthflame-Tera', 'Cornerstone-Tera'], battle('maskTera')),
  },
  1024: { Terastal: battle('terastal'), Stellar: battle('tera') },
};

/** How a form that is neither fused nor found in the wild is reached; undefined when that is not known. */
export const getFormWay = (dexId: number | null | undefined, label: string | undefined): FormWay | undefined => (dexId && label ? WAYS[dexId]?.[label] : undefined);

export type ItemFormWay = Exclude<FormWay, { kind: 'battle' }>;
export interface ItemForm {
  label: string;
  way: ItemFormWay;
}
/** Forms a player changes to with an item they can get. */
export const getItemForms = (dexId: number | null | undefined): ItemForm[] =>
  Object.entries((dexId && WAYS[dexId]) || {}).flatMap(([label, way]) => (way.kind === 'battle' || ('note' in way && way.note === 'ange') ? [] : [{ label, way }]));

/** All of them, for the tests. */
export const FORM_WAYS = Object.entries(WAYS).flatMap(([dexId, ways]) => Object.entries(ways).map(([label, way]) => ({ dexId: Number(dexId), label, way })));
