import type { BattleData, BuildsData, MoveInfo, PokemonType } from '../types';
import { perTurn } from './buildAdvisor';
import { getAttackType, getDamage, type Fighter } from './damage';
import type { Evaluated } from './evaluateMember';

export interface RaidAnswer {
  member: Evaluated;
  move: MoveInfo;
  /** After the user's ability. */
  moveType: PokemonType;
  effectiveness: number;
  value: number;
}

const PLAIN_STAT = 150;

/** Those whose set has an attack that hits a crystal of this type hard, strongest attack first. Attacks of the boss are not known yet, so they do not count. */
export function rankRaidTeam(team: Evaluated[], type: PokemonType, level: number, battle: BattleData, builds: BuildsData): RaidAnswer[] {
  const stats = { hp: PLAIN_STAT, atk: PLAIN_STAT, def: PLAIN_STAT, spa: PLAIN_STAT, spd: PLAIN_STAT, spe: PLAIN_STAT };
  const boss: Fighter = { level, types: [type], stats, ability: '', item: '' };
  return team
    .flatMap((member): RaidAnswer[] => {
      const build = member.chosen?.build;
      if (!build) return [];
      const user: Fighter = { level, types: member.form.types, stats: build.stats, ability: build.ability?.id ?? '', item: build.items[0] ?? '' };
      const attacks = build.moves.flatMap(({ id }): RaidAnswer[] => {
        const move = battle.moves[id];
        const traits = builds.traits[id];
        const damage = move && !traits?.faints && !traits?.situational ? getDamage(id, move, traits, user, boss) : null;
        return damage && damage.effectiveness > 1 ? [{ member, move, moveType: getAttackType(move, user.ability), effectiveness: damage.effectiveness, value: perTurn(damage, move, traits) }] : [];
      });
      return attacks.sort((a, b) => b.value - a.value).slice(0, 1);
    })
    .sort((a, b) => b.value - a.value);
}
