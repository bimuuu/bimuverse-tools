import React, { useContext, useState } from 'react';
import { Combine, Map as MapIcon, ChevronDown, ChevronRight, Gem, PawPrint, Route, ShieldAlert, ShieldCheck, Star, Target, Utensils, Wand2, type LucideIcon } from 'lucide-react';
import { getAlphaKey } from '../../utils/alphaKeys';
import { OpenAbilityContext, OpenAlphasContext, OpenCatchingContext, OpenCountersContext, OpenRaidContext, HuntContext } from '../../utils/openItem';
import type {
  BaseStats,
  BattleData,
  Language,
  PokemonDetailForm,
  PokemonType,
  SpawnEntry,
  SpecialFormEntry,
} from '../../types';
import type { Translations } from '../../i18n/translations';
import { formatBattleTermName, getThaiEffect } from '../../utils/battleTerms';
import { getDropTables, getJobsFor } from '../../utils/drops';
import { useBattleData, useDrops, usePokemonDetails } from '../../utils/pokemonDetails';
import { getFormPower, getSoup } from '../../utils/powers';
import { getFormWay } from '../../utils/formWays';
import { getFusedOrigins } from '../../utils/fusions';
import { getTransforms } from '../../utils/specialForms';
import { getDefensiveMatchupTiers } from '../../utils/typeEffectiveness';
import { hasLegendaryGuide } from '../../utils/legendary';
import { isRaidBoss } from '../../utils/raid';
import { getPokemonCategories } from '../../utils/pokemonCategories';
import { BigSprite } from '../BigSprite';
import { Choice } from '../Choices';
import { FormPicker, getFormText, ONE_PER_TYPE } from './FormPicker';
import { TYPE_LOOKS } from '../cardLooks';
import { CategoryPill } from '../category/CategoryPill';
import { getCategoryCard } from '../category/categoryLooks';
import { CaughtButton } from '../dex/CaughtButton';
import { StarButton } from '../StarButton';
import { TypeBadge } from '../TypeBadge';
import { DropTables, PastureNotes } from '../drops/DropTables';
import { PastureJobCard } from '../drops/PastureJobCard';
import { PokemonMoves } from './PokemonMoves';
import { PokemonStats, type StatLevel } from './PokemonStats';
import { ZMoveRow } from './ZMoveRow';
import { LoadError } from '../LoadError';
import { HowToButton } from '../powers/HowToButton';
import { HintButton } from '../HintButton';
import { FormWayGuide } from '../forms/FormWayGuide';
import { FusionGuide } from '../forms/FusionGuide';
import { FormPlace } from '../spawn/SpawnConditions';

const TABS = ['stats', 'moves', 'drops'] as const;
export type DetailTab = (typeof TABS)[number];

interface PokemonDetailProps {
  pokemon: SpawnEntry;
  special: SpecialFormEntry | null;
  /** Open on the first special form instead of the normal one. */
  startOnSpecial?: boolean;
  startTab?: DetailTab;
  /** Form to open on, by label. */
  startForm?: string;
  onTypeClick: (type: PokemonType) => void;
  onOpenBuilds: (dexId: number, form?: string) => void;
  onOpenFood: (dexId: number, form?: string) => void;
  onOpenLegendary: (dexId: number) => void;
  onOpenShiny: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const BOX = 'rounded-xl border border-slate-700/70 bg-slate-950/50 p-3';
const TITLE = 'text-base font-bold text-white';
const SUMMARY = 'flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-slate-200 hover:text-white [&::-webkit-details-marker]:hidden';

const Requirement: React.FC<{ label: string; link?: React.ReactNode; children: React.ReactNode }> = ({ label, link, children }) => (
  <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2">
    <div className="text-[12px] text-slate-400">{label}</div>
    <div className="mt-0.5 text-sm font-semibold text-amber-200">{children}</div>
    {link}
  </div>
);

const AbilityRow: React.FC<{
  id: string;
  hidden?: boolean;
  battleData: BattleData | null;
  lang: Language;
  t: Translations;
}> = ({ id, hidden, battleData, lang, t }) => {
  const info = battleData?.abilities[id];
  const openAbility = useContext(OpenAbilityContext);
  return (
    <button type="button" onClick={() => openAbility(id)} className="rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-2 text-left hover:border-orange-300/70 hover:bg-slate-800/60 cursor-pointer">
      <div className="flex flex-wrap items-center gap-2 text-base font-bold text-sky-200">
        {info?.name ?? formatBattleTermName('ability', id)}
        {hidden && (
          <span className="rounded border border-slate-600 px-1.5 text-[12px] font-semibold text-slate-300">
            {t.hiddenAbility}
          </span>
        )}
        <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-400" />
      </div>
      <p className="mt-0.5 text-[13px] leading-relaxed text-slate-300">
        {(lang === 'th' && getThaiEffect('ability', id)) || info?.desc}
      </p>
    </button>
  );
};

/**
 * One Pokémon, one form at a time, with stats and moves on separate tabs. Mount with a `key`
 * per Pokémon so the selection resets. Shows what the page already knows while details load.
 */
export const PokemonDetail: React.FC<PokemonDetailProps> = ({
  pokemon,
  special,
  startOnSpecial = false,
  startTab = 'stats',
  startForm,
  onTypeClick,
  onOpenBuilds,
  onOpenFood,
  onOpenLegendary,
  onOpenShiny,
  lang,
  t,
}) => {
  const { data: details, failed, retry } = usePokemonDetails(pokemon.dexId ?? 0);
  const openCatching = useContext(OpenCatchingContext);
  const openCounters = useContext(OpenCountersContext);
  const openRaid = useContext(OpenRaidContext);
  const openAlphas = useContext(OpenAlphasContext);
  const hunt = useContext(HuntContext);
  const battle = useBattleData();
  const specialForms = special?.forms ?? [];
  const zMoves = special?.zMoves ?? [];
  const [tab, setTab] = useState<DetailTab>(startTab);
  const drops = useDrops(tab === 'drops');
  const [level, setLevel] = useState<StatLevel>('base');
  // "v0" = normal form, "v1"… = other variants, "s0"… = special forms, "z" = signature Z-Move
  const [chosen, setSelected] = useState<string | null>(null);
  const fusions = special?.fusions ?? [];
  const getFormId = (label: string) => {
    const at = specialForms.findIndex((f) => f.label === label);
    return at >= 0 ? `s${at}` : `v${Math.max(0, details?.forms.findIndex((f) => f.label === label) ?? 0)}`;
  };
  const getSpecialId = () => (specialForms.length ? 's0' : zMoves.length ? 'z' : fusions.length ? getFormId(fusions[0].label) : 'v0');
  const selected = chosen ?? (startForm ? getFormId(startForm) : startOnSpecial ? getSpecialId() : 'v0');

  const variants: PokemonDetailForm[] = details?.forms ?? [
    { types: pokemon.types, baseStats: pokemon.baseStats ?? null, abilities: [], hidden: [], learnset: 0 },
  ];
  const form = selected.startsWith('s') ? specialForms[Number(selected.slice(1))] : undefined;
  const showZ = selected === 'z';
  const origins = form ? getFusedOrigins(pokemon.dexId, form.base?.label) : [];
  // The variant being shown, or the one a special form transforms from, e.g. "Gigantamax (Rapid Strike)".
  const originLabel = form?.base?.label ?? form?.label.match(/\((.+)\)/)?.[1];
  const variantIndex = selected.startsWith('v')
    ? Number(selected.slice(1))
    : Math.max(0, variants.findIndex((v) => v.label && v.label.replace(/-/g, ' ') === originLabel?.replace(/-/g, ' ')));
  const variant = variants[variantIndex] ?? variants[0];

  const way = selected.startsWith('v') ? getFormWay(pokemon.dexId, variant.label) : undefined;
  const fusion = selected.startsWith('v') ? fusions.find((f) => f.label === variant.label) : undefined;

  const stats = form?.baseStats ?? variant.baseStats;
  const compareStats = form ? form.base?.baseStats ?? variant.baseStats : variants[0].baseStats;
  const types = form?.types ?? variant.types;
  const changed = Boolean(stats && compareStats && (Object.keys(stats) as (keyof BaseStats)[]).some((key) => stats[key] !== compareStats[key]));
  const sprite = form?.sprite ?? variant.sprite ?? pokemon.sprite;
  const learnset = details?.learnsets[variant.learnset];
  const moveCount = learnset
    ? new Set([...learnset.level.map(([, id]) => id), ...Object.entries(learnset).flatMap(([k, v]) => (k === 'level' ? [] : (v as string[])))]).size
    : null;

  const tiers = getDefensiveMatchupTiers(types);
  const matchups = [
    {
      title: t.matchupWeak,
      icon: ShieldAlert,
      box: 'border-rose-500/50 bg-rose-500/10',
      color: 'text-rose-200',
      rows: [
        { times: '4', list: tiers.quadWeak },
        { times: '2', list: tiers.weak },
      ].filter((r) => r.list.length),
    },
    {
      title: t.matchupResist,
      icon: ShieldCheck,
      box: 'border-emerald-500/50 bg-emerald-500/10',
      color: 'text-emerald-200',
      rows: [
        { times: '0', list: tiers.immune },
        { times: '0.25', list: tiers.quadResist },
        { times: '0.5', list: tiers.resist },
      ].filter((r) => r.list.length),
    },
  ];

  const specialOptions = [
    ...specialForms.map((f, idx) => ({ id: `s${idx}`, text: f.label, types })),
    ...(zMoves.length ? [{ id: 'z', text: 'Z-Move', types }] : []),
  ];
  const variantOptions = variants.map((v, idx) => ({ id: `v${idx}`, text: getFormText(v.label, t), types: v.types }));
  const onePerType = variants.length > ONE_PER_TYPE;
  const loadError = (onRetry: () => void) => (
    <LoadError onRetry={onRetry} t={t} />
  );

  const categories = getPokemonCategories(pokemon.name, pokemon.dexId);
  const rare = getCategoryCard(categories);
  const look = TYPE_LOOKS[types[0] ?? 'normal'];
  const Mark = rare?.icon ?? look.icon;
  const dexId = pokemon.dexId ?? 0;
  const alphaKey = getAlphaKey(dexId, variant.label);
  const links: { label: string; icon: LucideIcon; color: string; open: () => void }[] = [
    { label: t.builds.open, icon: Wand2, color: 'text-teal-300', open: () => onOpenBuilds(dexId, form && getTransforms(special).includes(form) ? form.label : variant.label) },
    { label: t.hunt.addAndOpen, icon: MapIcon, color: 'text-lime-300', open: () => hunt.open([{ dexId, form: variant.label }]) },
    { label: t.counters.open, icon: ShieldCheck, color: 'text-pink-300', open: () => openCounters({ dexId, form: form && getTransforms(special).includes(form) ? form.label : variant.label }) },
    ...(isRaidBoss(dexId) ? [{ label: t.raid.open, icon: Gem, color: 'text-rose-300', open: () => openRaid({ dexId }) }] : []),
    { label: t.catching.open, icon: Target, color: 'text-red-300', open: () => openCatching(dexId, variant.label) },
    ...(alphaKey ? [{ label: t.alphas.open, icon: PawPrint, color: 'text-violet-300', open: () => openAlphas({ key: alphaKey }) }] : []),
    { label: t.food.open, icon: Utensils, color: 'text-pink-300', open: () => onOpenFood(dexId, variant.label) },
    { label: t.shiny.open, icon: Star, color: 'text-yellow-300', open: () => onOpenShiny(dexId) },
    ...(hasLegendaryGuide(pokemon) ? [{ label: t.legendary.open, icon: Route, color: 'text-fuchsia-300', open: () => onOpenLegendary(dexId) }] : []),
  ];

  return (
    <article className="flex flex-col gap-4">
      {/* Same colours as the card: the first type, or a rare kind. */}
      <header className={`relative -mx-4 -mt-4 overflow-hidden bg-gradient-to-r px-4 pb-4 pt-5 sm:-mx-5 sm:-mt-5 sm:px-5 ${rare ? rare.card.band : look.band}`}>
        {dexId > 0 && <StarButton star={dexId} name={pokemon.name} t={t} />}
        <Mark aria-hidden className={`absolute -bottom-10 right-2 h-44 w-44 ${rare ? `opacity-25 ${rare.card.mark}` : `opacity-15 ${look.mark}`}`} />
        <div className="relative flex items-center gap-4 pr-12">
          <div className={`shrink-0 rounded-2xl p-2 ${rare ? rare.card.ring : 'bg-slate-950/50'}`}>
            <BigSprite key={sprite} src={sprite} className="h-24 w-24 sm:h-32 sm:w-32" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-bold text-slate-100">#{String(pokemon.dexId).padStart(4, '0')}</span>
              {categories.map((c) => (
                <CategoryPill key={c} category={c} t={t} />
              ))}
            </div>
            <h2 className="mt-1 break-words text-2xl font-extrabold leading-tight text-white sm:text-3xl">{special?.name ?? pokemon.name}</h2>
            <div className="mt-2 flex w-fit flex-wrap gap-1.5">
              {types.map((type) => (
                <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                  <TypeBadge type={type} label={t.typeNames[type]} size="md" />
                </span>
              ))}
            </div>
            {dexId > 0 && <CaughtButton dexId={dexId} name={pokemon.name} className="mt-3 rounded-xl px-3" t={t} />}
          </div>
        </div>
      </header>

      <FormPicker options={onePerType ? variantOptions : [...variantOptions, ...specialOptions]} value={selected} onChange={setSelected} accent="violet" t={t} />
      {onePerType && specialOptions.length > 0 && (
        <div className="-mt-2 flex flex-wrap gap-1.5">
          {specialOptions.map((o) => (
            <Choice key={o.id} active={selected === o.id} accent="violet" onClick={() => setSelected(o.id)}>
              {o.text}
            </Choice>
          ))}
        </div>
      )}

      <div role="tablist" className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-10 rounded-lg text-sm font-bold cursor-pointer ${
              tab === id ? 'bg-violet-500 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            {id === 'stats' ? t.detailTabStats : id === 'moves' ? t.detailTabMoves : t.navDrops}
            {id === 'moves' && moveCount !== null && <span className="font-normal text-slate-300"> ({moveCount})</span>}
          </button>
        ))}
      </div>

      {failed && loadError(retry)}

      {tab === 'drops' ? (
        drops.failed ? (
          loadError(drops.retry)
        ) : drops.data && details ? (
          <>
            <DropTables tables={getDropTables(drops.data, pokemon.dexId ?? 0, variant.label, details.forms)} data={drops.data} lang={lang} t={t} />
            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-200">{t.drops.jobsOf}</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {getJobsFor(drops.data, pokemon.name, variant, learnset).map((g) => (
                  <PastureJobCard key={g.text.ids[0]} group={g} data={drops.data!} onTypeClick={onTypeClick} lang={lang} t={t} />
                ))}
              </div>
              {getJobsFor(drops.data, pokemon.name, variant, learnset).length === 0 && <p className="text-sm text-slate-400">{t.drops.noJobs}</p>}
            </section>
            <PastureNotes data={drops.data} t={t} />
          </>
        ) : (
          !failed && <div role="status" aria-label={t.detailsLoading} className="h-40 animate-pulse rounded-xl bg-slate-800/60" />
        )
      ) : tab === 'moves' ? (
        battle.failed ? (
          loadError(battle.retry)
        ) : learnset && battle.data ? (
          <PokemonMoves learnset={learnset} battleData={battle.data} types={types} lang={lang} t={t} />
        ) : (
          !failed && (
            <div role="status" aria-label={t.detailsLoading} className="flex animate-pulse flex-col gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="h-14 rounded-lg bg-slate-800/60" />
              ))}
            </div>
          )
        )
      ) : (
        <>
          {selected.startsWith('v') && variant.label && <FormPlace entry={pokemon} label={variant.label} t={t} />}
          {way && <FormWayGuide way={way} name={pokemon.name} label={variant.label!} t={t} />}
          {fusion && <FusionGuide fusion={fusion} pokemon={{ name: pokemon.name, dexId }} t={t} />}
          {form && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Requirement
                label={t.requiresLabel}
                link={(form.item || form.move || form.kind === 'gmax') && <HowToButton power={getFormPower(form)} t={t} />}
              >
                {form.item ?? (form.move ? t.requiresMove(form.move) : form.kind === 'gmax' ? getSoup(pokemon.name) : t.formNoTrigger)}
              </Requirement>
              {origins.length > 0 && (
                <Requirement
                  label={t.fusion.from}
                  link={
                    <div className="flex flex-col items-start">
                      {origins.map(({ label }) => (
                        <HintButton key={label} icon={Combine} text={t.fusion.title(getFormText(label, t))} onClick={() => setSelected(getFormId(label))} />
                      ))}
                    </div>
                  }
                >
                  {t.fusion.either(origins.map(({ label }) => getFormText(label, t)))}
                  <span className="mt-0.5 block text-[13px] font-normal text-slate-300">{t.fusion.battleOnly}</span>
                </Requirement>
              )}
              {form.gmaxMove && (
                <Requirement label={t.gmaxMoveLabel}>
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {form.gmaxMove.name}
                    <TypeBadge type={form.gmaxMove.type} label={t.typeNames[form.gmaxMove.type]} />
                  </span>
                </Requirement>
              )}
            </div>
          )}

          {showZ && (
            <div className="flex flex-col gap-2">
              {zMoves.map((z) => (
                <ZMoveRow key={z.item} z={z} t={t} />
              ))}
              <HowToButton power="zmove" className="self-start" t={t} />
            </div>
          )}

          {stats && (
            <PokemonStats stats={stats} before={changed ? compareStats : null} beforeLabel={form?.base && getFormText(form.base.label, t)} level={level} onLevel={setLevel} t={t}>
              {form?.kind === 'gmax' && <p className="mt-2 text-xs text-emerald-300">{t.gmaxHpNote}</p>}
              {showZ && <p className="mt-2 text-xs text-slate-300">{t.zMoveNote}</p>}
            </PokemonStats>
          )}

          <section className="grid gap-3 sm:grid-cols-2" aria-label={t.matchupTitle}>
            {matchups.map(({ title, icon: Icon, box, color, rows }) => (
              <div key={title} className={`rounded-xl border p-3 ${box}`}>
                <h3 className={`mb-2.5 flex items-center gap-2 text-base font-bold ${color}`}>
                  <Icon aria-hidden className="h-5 w-5 shrink-0" />
                  {title}
                </h3>
                {rows.length ? (
                  <ul className="flex flex-col gap-2.5">
                    {rows.map(({ times, list }) => (
                      <li key={times} className="flex items-start gap-2.5">
                        <strong className="w-11 shrink-0 pt-px text-base leading-6 tabular-nums text-white">×{times}</strong>
                        <span className="flex flex-wrap gap-1.5">
                          {list.map((type) => (
                            <TypeBadge key={type} type={type} label={t.typeNames[type]} size="md" onClick={onTypeClick} title={t.clickTypeHint} />
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-300">{t.matchupNone}</p>
                )}
              </div>
            ))}
          </section>

          <section>
            <h3 className={`${TITLE} mb-2`}>{t.abilityLabel}</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {form?.ability ? (
                <AbilityRow id={form.ability} battleData={battle.data} lang={lang} t={t} />
              ) : details ? (
                <>
                  {variant.abilities.map((id) => (
                    <AbilityRow key={id} id={id} battleData={battle.data} lang={lang} t={t} />
                  ))}
                  {variant.hidden.map((id) => (
                    <AbilityRow key={id} id={id} hidden battleData={battle.data} lang={lang} t={t} />
                  ))}
                </>
              ) : (
                !failed && <div role="status" aria-label={t.detailsLoading} className="h-16 animate-pulse rounded-xl bg-slate-800/60" />
              )}
            </div>
          </section>

          {pokemon.dexId && (
            <section>
              <h3 className={`${TITLE} mb-2`}>{t.detailNext}</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {links.map(({ label, icon: Icon, color, open }) => (
                  <button key={label} type="button" onClick={open} className="flex min-h-12 items-center gap-2.5 rounded-xl border border-slate-700 bg-slate-800/60 px-3 py-2 text-left text-sm font-semibold text-white hover:border-slate-500 hover:bg-slate-800 cursor-pointer">
                    <Icon aria-hidden className={`h-5 w-5 shrink-0 ${color}`} />
                    {label}
                  </button>
                ))}
              </div>
            </section>
          )}

          {details && (
            <details className={`${BOX} group`}>
              <summary className={SUMMARY}>
                {t.moreInfoTitle}
                <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {[
                  [t.evYieldLabel, Object.entries(details.ev).map(([k, v]) => `${t.statLabels[k as keyof BaseStats]} +${v}`).join(', ') || '–'],
                  [t.catchRateLabel, String(details.catchRate)],
                  [t.sizeLabel, `${details.height} m · ${details.weight} kg`],
                  [t.eggGroupLabel, details.eggGroups.map((g) => formatBattleTermName('item', g)).join(', ')],
                  [t.genderLabel, details.maleRatio < 0 ? t.genderless : `♂ ${details.maleRatio * 100}% · ♀ ${100 - details.maleRatio * 100}%`],
                ].map(([label, value]) => (
                  <React.Fragment key={label}>
                    <dt className="text-slate-400">{label}</dt>
                    <dd className="text-slate-200">{value}</dd>
                  </React.Fragment>
                ))}
              </dl>
            </details>
          )}

          <details className={`${BOX} group`}>
            <summary className={SUMMARY}>
              {t.formsGeneralTitle}
              <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm leading-relaxed text-slate-300">
              {t.formsGeneralItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
        </>
      )}
    </article>
  );
};
