import fs from 'node:fs';
import path from 'node:path';

const FORMS_PATH = path.join(process.cwd(), 'client-data', 'battle-forms.json');

export function trainerKey(trainer) {
  return `${trainer.mode}|${trainer.region}|${trainer.order}`;
}

/**
 * Adds `forms` (Mega / Dynamax / Gigantamax / Tera) to every trainer Pokémon.
 * Data comes from client-data/battle-forms.json, written by extract-battle-forms.mjs.
 */
export function attachBattleForms(allTrainers) {
  const data = JSON.parse(fs.readFileSync(FORMS_PATH, 'utf8'));
  const result = {};
  for (const [mode, trainers] of Object.entries(allTrainers)) {
    result[mode] = trainers.map((trainer) => {
      const slots = data[trainerKey(trainer)] || {};
      return {
        ...trainer,
        team: trainer.team.map((mon, idx) => {
          const { forms: _previous, ...rest } = mon;
          const slot = slots[idx];
          if (!slot) return rest;
          if (slot.species !== mon.species) {
            throw new Error(
              `battle-forms.json is out of date: ${trainer.id} slot ${idx} is ${mon.species}, expected ${slot.species}`
            );
          }
          return { ...rest, forms: slot.forms };
        }),
      };
    });
  }
  return result;
}
