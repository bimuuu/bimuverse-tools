/** Lets "mr mime", "Mr. Mime" and "nidoran♀" / "nidoranf" match each other. */
export const normalizeName = (s: string) =>
  s
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/♀/g, 'f')
    .replace(/♂/g, 'm')
    .replace(/[\s.:'’-]/g, '');

export const hasThai = (s: string) => /[\u0E00-\u0E7F]/.test(s);

/** "เเ" and "ํา" look the same as "แ" and "ำ" but are other letters. */
export const squashThai = (s: string) => normalizeName(s).replace(/เเ/g, 'แ').replace(/ํา/g, 'ำ');

const SOUNDS: [RegExp, string][] = [
  [/.์/g, ''],
  [/[็่้๊๋]/g, ''],
  [/[ปผภ]/g, 'พ'],
  [/[กขฆ]/g, 'ค'],
  [/[จฉฌ]/g, 'ช'],
  [/[ตถธฏฐฑฒ]/g, 'ท'],
  [/[ซศษ]/g, 'ส'],
  [/ฎ/g, 'ด'],
  [/ฬ/g, 'ล'],
  [/ณ/g, 'น'],
  [/ญ/g, 'ย'],
  [/ใ/g, 'ไ'],
  [/ี/g, 'ิ'],
  [/ื/g, 'ึ'],
  [/ู/g, 'ุ'],
];
const sounds = new Map<string, string>();
/** Names from other languages are spelled in many ways: "ปิกาจู" and "พิคาชู" come to the same. */
export function getThaiSound(s: string): string {
  let sound = sounds.get(s);
  if (sound === undefined) sounds.set(s, (sound = SOUNDS.reduce((text, [from, to]) => text.replace(from, to), squashThai(s))));
  return sound;
}

/** 0 the whole name, 1 its start, 2 a part of it, 3 only sounds like it, -1 none. */
export function matchThai(name: string, text: string): number {
  const query = squashThai(text);
  const th = squashThai(name);
  if (!query || !th) return -1;
  if (th.includes(query)) return th === query ? 0 : th.startsWith(query) ? 1 : 2;
  const sound = getThaiSound(text);
  return sound.length > 3 && getThaiSound(name).includes(sound) ? 3 : -1;
}

/** Same ranks, for a Pokémon by its name in either language. Its number has to be typed whole. */
export function matchPokemon(pokemon: { name: string; th?: string; dexId?: number | null }, text: string): number {
  if (hasThai(text)) return matchThai(pokemon.th ?? '', text);
  const query = normalizeName(text);
  if (!query) return -1;
  if (String(pokemon.dexId) === query.replace('#', '')) return 0;
  const name = normalizeName(pokemon.name);
  return name === query ? 0 : name.startsWith(query) ? 1 : name.includes(query) ? 2 : -1;
}
