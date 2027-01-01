import type { BattleData, BuildsData, MoveInfo, PokemonDetails, PokemonType, RaidBoss } from '../types';
import { perTurn } from './buildAdvisor';
import { getAttackType, getDamage, getDefenceMultiplier, type Fighter } from './damage';
import type { Evaluated } from './evaluateMember';
import { getSpecialForms, getTransforms } from './specialForms';

export interface RaidAnswer {
  member: Evaluated;
  move: MoveInfo;
  /** After the user's ability. */
  moveType: PokemonType;
  effectiveness: number;
  value: number;
  /** The known attack of the boss that hits it hardest. Left out while the boss is not known. */
  danger?: { move: MoveInfo; multiplier: number };
}

/** What the crystal tells, and the boss itself once it is known. */
export interface RaidFoe {
  types: PokemonType[];
  /** Only where it can have no other. */
  ability?: string;
  moves?: string[];
}

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The ability of a boss, if there is only one it can have. */
export function getBossAbility(boss: RaidBoss, details: PokemonDetails): string | undefined {
  const own = getTransforms(getSpecialForms(boss.dexId)).find((f) => f.label === boss.form)?.ability;
  const form = details.forms.find((f) => f.label === boss.build) ?? details.forms[0];
  const all = own ? [own] : boss.kind === 'mega' || boss.battleOnly ? [] : [...new Set([...form.abilities, ...form.hidden])];
  return all.length === 1 ? compact(all[0]) : undefined;
}

/** Resisting more than this does not make up for a weaker attack. */
const LEAST_DANGER = 0.5;

const PLAIN_STAT = 150;

/** Those whose set has an attack that hits the boss hard. The strongest attack comes first; known attacks of the boss count against those they hit hard. */
export function rankRaidTeam(team: Evaluated[], foe: RaidFoe, level: number, battle: BattleData, builds: BuildsData): RaidAnswer[] {
  const stats = { hp: PLAIN_STAT, atk: PLAIN_STAT, def: PLAIN_STAT, spa: PLAIN_STAT, spd: PLAIN_STAT, spe: PLAIN_STAT };
  const boss: Fighter = { level, types: foe.types, stats, ability: foe.ability ?? '', item: '' };
  return team
    .flatMap((member): RaidAnswer[] => {
      const build = member.chosen?.build;
      if (!build) return [];
      const user: Fighter = { level, types: member.form.types, stats: build.stats, ability: build.ability?.id ?? '', item: build.items[0] ?? '' };
      const danger = (foe.moves ?? [])
        .flatMap((id) => {
          const move = battle.moves[id];
          if (!move || move.category === 'status') return [];
          const multiplier = getDefenceMultiplier(move.type, user.types, user.ability);
          // Fixed damage is the same for every type that is not immune.
          return [{ move, multiplier: builds.traits[id]?.fixed ? Math.min(1, multiplier) : multiplier }];
        })
        .sort((a, b) => b.multiplier - a.multiplier)[0];
      const attacks = build.moves.flatMap(({ id }): RaidAnswer[] => {
        const move = battle.moves[id];
        const traits = builds.traits[id];
        const damage = move && !traits?.faints && !traits?.situational ? getDamage(id, move, traits, user, boss) : null;
        return damage && damage.effectiveness > 1 ? [{ member, move, moveType: getAttackType(move, user.ability), effectiveness: damage.effectiveness, value: perTurn(damage, move, traits) / Math.max(LEAST_DANGER, danger?.multiplier ?? 1), danger }] : [];
      });
      return attacks.sort((a, b) => b.value - a.value).slice(0, 1);
    })
    .sort((a, b) => b.value - a.value);
}
