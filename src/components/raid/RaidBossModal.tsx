import React, { useContext, useState } from 'react';
import { BarChart3, ChevronDown, ChevronRight, Coins, Crown, Gem, Wand2 } from 'lucide-react';
import type { Language, PokemonType, RaidBoss, RaidData, RaidSelection, SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import { hasLegendaryGuide } from '../../utils/legendary';
import { useBattleData, useTeamDetails } from '../../utils/pokemonDetails';
import { OpenMoveContext } from '../../utils/openItem';
import { getBossAbility } from '../../utils/raidTeam';
import { canBeTera, fits, formatPercent, getOneIn, getSafeTypes } from '../../utils/raid';
import type { TeamMember } from '../../utils/team';
import { ALL_TYPES } from '../../utils/typeEffectiveness';
import { TYPE_LOOKS } from '../cardLooks';
import { HuntButton } from '../hunt/HuntButton';
import { LoadError } from '../LoadError';
import { Modal } from '../Modal';
import { TypeButtons } from '../TypeButtons';
import { TypeRow } from '../TypeRow';
import { Fold } from '../WindowParts';
import { AttackAdvice } from './AttackAdvice';
import { LootList } from './LootList';
import { LootTile } from './LootTile';
import { RaidTeam } from './RaidTeam';
import { PokemonWindowHeader } from '../pokemon/PokemonWindowHeader';

interface RaidBossModalProps {
  data: RaidData;
  pokemon: SpawnEntry;
  /** All bosses of this Pokémon. */
  bosses: RaidBoss[];
  /** What was chosen on the page: decides what is shown first. */
  selection: RaidSelection;
  /** The visitor's own team, and the level it can be at. */
  team: TeamMember[];
  level: number;
  byDex: ReadonlyMap<number, SpawnEntry>;
  onClose: () => void;
  onOpenStats: () => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 px-2 text-sm font-bold leading-tight cursor-pointer';

const Section: React.FC<{ title: string; color: string; children: React.ReactNode }> = ({ title, color, children }) => (
  <section className="rounded-2xl border border-slate-700 bg-slate-950/50 p-3.5 sm:p-4">
    <h3 className={`mb-2.5 text-lg font-extrabold ${color}`}>{title}</h3>
    {children}
  </section>
);

/** One boss: how to beat it, what it gives, then how likely it is to turn up. */
export const RaidBossModal: React.FC<RaidBossModalProps> = ({ data, pokemon, bosses, selection, team, level, byDex, onClose, onOpenStats, onOpenBuilds, onOpenLegendary, lang, t }) => {
  const r = t.raid;
  const battle = useBattleData();
  const [index, setIndex] = useState(() => Math.max(0, bosses.findIndex((b) => fits(b, selection))));
  const boss = bosses[index];
  const [crystal, setCrystal] = useState<PokemonType | ''>(selection.type ?? '');
  const [picking, setPicking] = useState(false);
  const tera = crystal && canBeTera(boss, crystal) ? crystal : '';
  const tier = data.tiers[boss.tier - 1];
  const TeraIcon = tera ? TYPE_LOOKS[tera].icon : Gem;
  // Mega, Gigantamax and forms only the boss has cannot be looked for in the wild.
  const wish = { dexId: boss.dexId, form: boss.build };

  const openMove = useContext(OpenMoveContext);
  const moves = battle.data ? boss.moves.map((id) => ({ id, ...battle.data!.moves[id] })) : [];
  const safe = getSafeTypes(moves.filter((m) => m.category !== 'status').map((m) => m.type));
  const details = useTeamDetails([boss.dexId]).found.get(boss.dexId);
  const abilityId = details && getBossAbility(boss, details);
  const ability = abilityId ? { id: abilityId, name: battle.data?.abilities[abilityId]?.name ?? abilityId } : undefined;
  const title = (b: RaidBoss) => [`${b.tier}★`, b.kind === 'gmax' && r.kinds.gmax, b.form].filter(Boolean).join(' ');
  const item = (id: string) => (lang === 'th' && data.items[id].th) || data.items[id].en;
  const receives =
    boss.kind === 'mega' || boss.battleOnly ? r.getsNormal : boss.kind === 'gmax' ? r.getsGmax : boss.tera ? r.getsTera : '';

  return (
    <Modal label={`${r.open}: ${pokemon.name}`} closeLabel={t.closeModal} onClose={onClose}>
      <article className="flex flex-col gap-4">
        <PokemonWindowHeader
          name={pokemon.name}
          sprite={boss.sprite ?? pokemon.sprite}
          types={boss.types}
          starId={pokemon.dexId}
          colorType={tera || undefined}
          note={`${title(boss)} · Lv. ${tier.level}`}
          t={t}
        />

        {bosses.length > 1 && (
          <div role="group" aria-label={r.versions} className="flex flex-wrap gap-2">
            {bosses.map((b, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={`min-h-11 rounded-xl border-2 px-3.5 text-sm font-bold cursor-pointer ${
                  i === index ? 'border-rose-300 bg-rose-300 text-slate-950' : 'border-slate-700 bg-slate-800 text-white hover:border-rose-300/70'
                }`}
              >
                {title(b)}
              </button>
            ))}
          </div>
        )}

        <Section title={r.fight} color="text-white">
          {boss.tera && (
            <div className="mb-4">
              <button
                type="button"
                aria-expanded={picking}
                onClick={() => setPicking(!picking)}
                className={`flex min-h-12 w-full items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left cursor-pointer ${
                  tera ? 'border-slate-600 bg-slate-800 hover:border-slate-400' : 'border-amber-300/70 bg-amber-300/10 hover:bg-amber-300/20'
                }`}
              >
                <TeraIcon aria-hidden className={`h-6 w-6 shrink-0 ${tera ? TYPE_LOOKS[tera].mark : 'text-amber-300'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white">{tera ? r.crystalOf(t.typeNames[tera]) : r.pickCrystal}</span>
                  {!tera && <span className="block text-sm leading-snug text-amber-100">{r.chooseTera(formatPercent(boss.tera))}</span>}
                </span>
                <ChevronDown aria-hidden className={`h-5 w-5 shrink-0 text-slate-300 transition-transform ${picking ? 'rotate-180' : ''}`} />
              </button>
              {picking && (
                <div className="mt-2">
                  <TypeButtons
                    types={ALL_TYPES.filter((x) => canBeTera(boss, x))}
                    selected={tera ? [tera] : []}
                    onToggle={(x) => {
                      setCrystal(x === tera ? '' : x);
                      setPicking(false);
                    }}
                    label={r.crystal}
                    t={t}
                  />
                </div>
              )}
            </div>
          )}
          <AttackAdvice types={tera ? [tera] : boss.types} ability={ability} t={t} />
          {team.length > 0 &&
            (boss.tera && !tera ? (
              <p className="mt-4 rounded-xl bg-slate-800/80 px-3 py-2.5 text-sm font-semibold leading-snug text-slate-100">{r.teamPick}</p>
            ) : (
              <RaidTeam team={team} types={tera ? [tera] : boss.types} boss={boss} level={level} byDex={byDex} onOpenBuilds={onOpenBuilds} t={t} />
            ))}
          <div className="mt-4 border-t border-slate-800 pt-3.5">
            <p className="mb-2 text-base font-bold text-rose-300">{r.moves}</p>
            {battle.failed ? (
              <LoadError onRetry={battle.retry} t={t} />
            ) : !battle.data ? (
              <div role="status" aria-label={t.detailsLoading} className="h-16 animate-pulse rounded-lg bg-slate-800/60" />
            ) : (
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {moves.map((m) => {
                  const { icon: Icon, tile } = TYPE_LOOKS[m.type];
                  return (
                    <li key={m.id}>
                      <button
                        type="button"
                        title={t.movesPage.open}
                        onClick={() => openMove(m.id)}
                        className="flex h-full w-full items-center gap-2.5 rounded-xl bg-slate-800/70 px-2.5 py-2 text-left hover:bg-slate-700 cursor-pointer"
                      >
                      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
                        <Icon aria-hidden className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block break-words text-sm font-bold leading-tight text-white">{m.name}</span>
                        <span className="block text-xs font-semibold text-slate-300">{t.typeNames[m.type]}</span>
                      </span>
                      {m.power && <span className="shrink-0 text-base font-extrabold tabular-nums text-white">{m.power}</span>}
                        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {boss.extra && <p className="mt-2 text-sm text-slate-300">{r.extraMoves(boss.extra)}</p>}
          </div>
          {safe.length > 0 && (
            <div className="mt-3.5">
              <TypeRow title={boss.extra ? r.safeTypesKnown : r.safeTypes} types={safe} t={t} />
            </div>
          )}
          {details && !ability && <p className="mt-3 text-xs text-slate-400">{r.source}</p>}
        </Section>

        <Section title={r.reward} color="text-amber-200">
          <p className="text-base font-bold text-white">{r.rewardLine(pokemon.name, tier.level, tier.ivs)}</p>
          {receives && <p className="mt-0.5 text-sm text-slate-300">{receives}</p>}
          <p className="mt-2 flex items-center gap-2 text-base font-bold tabular-nums text-white">
            <Coins aria-hidden className="h-5 w-5 shrink-0 text-yellow-300" />
            {tier.money.toLocaleString('en')} CobbleDollars
          </p>
          {boss.loot && (
            <>
              <p className="mb-1.5 mt-3 text-sm font-semibold text-slate-300">{r.ownLoot}</p>
              <ul className="grid gap-2 sm:grid-cols-2">
                {boss.loot.map(([id, chance, count]) => (
                  <LootTile key={id} icon={id} name={`${item(id)}${count ? ` ×${count}` : ''}`} note={r.lootChance(formatPercent(chance))} />
                ))}
              </ul>
            </>
          )}
          <div className="mt-3">
            <Fold label={r.allLoot}>
              <p className="mb-1 px-1 text-sm text-slate-300">{r.lootHint}</p>
              <LootList data={data} tier={boss.tier} lang={lang} t={t} />
            </Fold>
          </div>
        </Section>

        <Section title={r.meet} color="text-white">
          <p className="text-base font-bold text-white">{r.chance(boss.tier, formatPercent(boss.chance))}</p>
          <p className="mt-0.5 text-sm text-slate-300">{r.oneIn(getOneIn(data, boss).toLocaleString('en'))}</p>
        </Section>

        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-3">
          <button type="button" onClick={() => onOpenBuilds(boss.dexId, boss.build)} className={`${ACTION} border-teal-300/60 bg-teal-300/10 text-teal-100 hover:bg-teal-300/25`}>
            <Wand2 aria-hidden className="h-4 w-4 shrink-0" />
            {r.buildIt}
          </button>
          <button type="button" onClick={onOpenStats} className={`${ACTION} border-violet-300/60 bg-violet-300/10 text-violet-100 hover:bg-violet-300/25`}>
            <BarChart3 aria-hidden className="h-4 w-4 shrink-0" />
            {t.detailOpen}
          </button>
          {hasLegendaryGuide(pokemon) ? (
            <button type="button" onClick={() => onOpenLegendary(boss.dexId)} className={`${ACTION} border-fuchsia-300/60 bg-fuchsia-300/10 text-fuchsia-100 hover:bg-fuchsia-300/25`}>
              <Crown aria-hidden className="h-4 w-4 shrink-0" />
              {r.otherWay}
            </button>
          ) : (
            <HuntButton wish={wish} name={pokemon.name} label={r.huntIt} t={t} />
          )}
        </div>
      </article>
    </Modal>
  );
};
