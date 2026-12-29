import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TRAINERS_DIR = path.join(ROOT, 'client-data', 'trainers');
const OUT_PATH = path.join(ROOT, 'scripts', 'cache', 'default-trainers.json');

// Trainer order/role per region. Displayed names are read from each file's `name.literal`,
// so they match the COBBLEVERSE datapack (e.g. Valerio). `en` is the mainline English name, for reference only.
const DEFAULT_MAP = [
  // Kanto
  { region: 'kanto', order: 1, role: 'gym', en: 'Brock', files: ['kanto_brock.json'] },
  { region: 'kanto', order: 2, role: 'gym', en: 'Misty', files: ['kanto_misty.json'] },
  { region: 'kanto', order: 3, role: 'gym', en: 'Lt. Surge', files: ['kanto_ltsurge.json'] },
  { region: 'kanto', order: 4, role: 'gym', en: 'Erika', files: ['kanto_erika.json'] },
  { region: 'kanto', order: 5, role: 'gym', en: 'Koga', files: ['kanto_koga.json'] },
  { region: 'kanto', order: 6, role: 'gym', en: 'Sabrina', files: ['kanto_sabrina.json'] },
  { region: 'kanto', order: 7, role: 'gym', en: 'Blaine', files: ['kanto_blaine.json'] },
  { region: 'kanto', order: 8, role: 'gym', en: 'Giovanni', files: ['kanto_giovanni.json'] },
  { region: 'kanto', order: 9, role: 'elite-four', en: 'Lorelei', files: ['kanto_league_lorelei.json'] },
  { region: 'kanto', order: 10, role: 'elite-four', en: 'Bruno', files: ['kanto_league_bruno.json'] },
  { region: 'kanto', order: 11, role: 'elite-four', en: 'Agatha', files: ['kanto_league_agatha.json'] },
  { region: 'kanto', order: 12, role: 'elite-four', en: 'Lance', files: ['kanto_league_lance.json'] },
  { region: 'kanto', order: 13, role: 'champion', en: 'Blue', files: ['kanto_champion_blue.json'] },

  // Johto
  { region: 'johto', order: 1, role: 'gym', en: 'Falkner', files: ['johto_valerio.json'] },
  { region: 'johto', order: 2, role: 'gym', en: 'Bugsy', files: ['johto_raffaello.json'] },
  { region: 'johto', order: 3, role: 'gym', en: 'Whitney', files: ['johto_chiara.json'] },
  { region: 'johto', order: 4, role: 'gym', en: 'Morty', files: ['johto_angelo.json'] },
  { region: 'johto', order: 5, role: 'gym', en: 'Chuck', files: ['johto_furio.json'] },
  { region: 'johto', order: 6, role: 'gym', en: 'Jasmine', files: ['johto_jasmine.json'] },
  { region: 'johto', order: 7, role: 'gym', en: 'Pryce', files: ['johto_alfredo.json'] },
  { region: 'johto', order: 8, role: 'gym', en: 'Clair', files: ['johto_sandra.json'] },
  { region: 'johto', order: 9, role: 'elite-four', en: 'Will', files: ['johto_league_pino.json'] },
  { region: 'johto', order: 10, role: 'elite-four', en: 'Koga', files: ['johto_league_koga.json'] },
  { region: 'johto', order: 11, role: 'elite-four', en: 'Bruno', files: ['johto_league_bruno.json'] },
  { region: 'johto', order: 12, role: 'elite-four', en: 'Karen', files: ['johto_league_karen.json'] },
  { region: 'johto', order: 13, role: 'champion', en: 'Lance', files: ['johto_champion_lance.json'] },

  // Hoenn
  { region: 'hoenn', order: 1, role: 'gym', en: 'Roxanne', files: ['hoenn_petra.json'] },
  { region: 'hoenn', order: 2, role: 'gym', en: 'Brawly', files: ['hoenn_rudi.json'] },
  { region: 'hoenn', order: 3, role: 'gym', en: 'Wattson', files: ['hoenn_walter.json'] },
  { region: 'hoenn', order: 4, role: 'gym', en: 'Flannery', files: ['hoenn_fiammetta.json'] },
  { region: 'hoenn', order: 5, role: 'gym', en: 'Norman', files: ['hoenn_norman.json'] },
  { region: 'hoenn', order: 6, role: 'gym', en: 'Winona', files: ['hoenn_alice.json'] },
  { region: 'hoenn', order: 7, role: 'gym', en: 'Tate & Liza', files: ['hoenn_tell.json'] },
  { region: 'hoenn', order: 8, role: 'gym', en: 'Wallace', files: ['hoenn_adriano.json'] },
  { region: 'hoenn', order: 9, role: 'elite-four', en: 'Sidney', files: ['hoenn_league_fosco.json'] },
  { region: 'hoenn', order: 10, role: 'elite-four', en: 'Phoebe', files: ['hoenn_league_ester.json'] },
  { region: 'hoenn', order: 11, role: 'elite-four', en: 'Glacia', files: ['hoenn_league_frida.json'] },
  { region: 'hoenn', order: 12, role: 'elite-four', en: 'Drake', files: ['hoenn_league_drake.json'] },
  { region: 'hoenn', order: 13, role: 'champion', en: 'Steven', files: ['hoenn_champion_rocco.json'] },

  // Sinnoh
  { region: 'sinnoh', order: 1, role: 'gym', en: 'Roark', files: ['sinnoh_pedro.json'] },
  { region: 'sinnoh', order: 2, role: 'gym', en: 'Gardenia', files: ['sinnoh_gardenia.json'] },
  { region: 'sinnoh', order: 3, role: 'gym', en: 'Maylene', files: ['sinnoh_marzia.json'] },
  { region: 'sinnoh', order: 4, role: 'gym', en: 'Crasher Wake', files: ['sinnoh_omar.json'] },
  { region: 'sinnoh', order: 5, role: 'gym', en: 'Fantina', files: ['sinnoh_fannie.json'] },
  { region: 'sinnoh', order: 6, role: 'gym', en: 'Byron', files: ['sinnoh_ferruccio.json'] },
  { region: 'sinnoh', order: 7, role: 'gym', en: 'Candice', files: ['sinnoh_bianca.json'] },
  { region: 'sinnoh', order: 8, role: 'gym', en: 'Volkner', files: ['sinnoh_corrado.json'] },
  { region: 'sinnoh', order: 9, role: 'elite-four', en: 'Aaron', files: ['sinnoh_league_aaron.json'] },
  { region: 'sinnoh', order: 10, role: 'elite-four', en: 'Bertha', files: ['sinnoh_league_terrie.json'] },
  { region: 'sinnoh', order: 11, role: 'elite-four', en: 'Flint', files: ['sinnoh_league_vulcano.json'] },
  { region: 'sinnoh', order: 12, role: 'elite-four', en: 'Lucian', files: ['sinnoh_league_luciano.json'] },
  { region: 'sinnoh', order: 13, role: 'champion', en: 'Cynthia', files: ['sinnoh_champion_camilla.json'] },
];

// Species ids the datapack writes without separators.
const SPECIES_NAMES = {
  fluttermane: 'Flutter Mane',
  mrmime: 'Mr. Mime',
  porygonz: 'Porygon-Z',
};

function titleCase(str) {
  if (!str) return '';
  return str
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function formatMoveOrAbility(raw) {
  if (!raw) return '';
  // Cobblemon JSONs use lowercase glued strings like "lowsweep", "closecombat", "thickfat"
  // We'll format them nicely when enriching with PokéAPI/readable map, or title case here
  return raw.includes('_') || raw.includes('-') || raw.includes(' ')
    ? titleCase(raw)
    : raw;
}

const trainers = [];

for (const entry of DEFAULT_MAP) {
  const team = [];
  let name = '';
  for (const file of entry.files) {
    const filePath = path.join(TRAINERS_DIR, file);
    if (!fs.existsSync(filePath)) {
      console.warn(`Missing file: ${filePath}`);
      continue;
    }
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    name ||= data.name?.literal || '';
    for (const mon of data.team || []) {
      const heldItem = Array.isArray(mon.heldItem) ? mon.heldItem[0] || '' : mon.heldItem || '';
      const cleanItem = heldItem.replace(/^cobblemon:/, '').replace(/^minecraft:/, '');
      const cleanSpecies = String(mon.species || '').replace(/^cobblemon:/, '');
      team.push({
        species: SPECIES_NAMES[cleanSpecies] || titleCase(cleanSpecies),
        rawSpecies: cleanSpecies,
        item: titleCase(cleanItem),
        ability: formatMoveOrAbility(mon.ability || ''),
        level: mon.level || 50,
        nature: titleCase(mon.nature || ''),
        teraType: mon.teraType ? titleCase(mon.teraType) : '',
        shiny: Boolean(mon.shiny),
        gigantamax: false,
        evs: mon.evs || null,
        ivs: mon.ivs || null,
        moves: (mon.moveset || []).slice(0, 4).map(formatMoveOrAbility),
      });
    }
  }

  if (!name) throw new Error(`No name.literal found for ${entry.region} ${entry.en}`);

  trainers.push({
    id: `default-${entry.region}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    mode: 'default',
    region: entry.region,
    name,
    order: entry.order,
    role: entry.role,
    pasteUrl: '',
    team,
  });
}

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, JSON.stringify(trainers, null, 2), 'utf8');
console.log(`Parsed ${trainers.length} default trainers to ${OUT_PATH}`);
