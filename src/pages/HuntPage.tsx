import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, MapPinOff, PartyPopper, Users, X } from 'lucide-react';
import type { Language, SpawnEntry } from '../types';
import type { Translations } from '../i18n/translations';
import { setCaught } from '../utils/caught';
import { addWishes, getPlan, getPrey, getRegionalForms, HUNT_SIZE, loadHunt, wishKey, type HuntSelection, type HuntSpot, type HuntWish, type Prey } from '../utils/hunt';
import { hasLegendaryGuide } from '../utils/legendary';
import { getHuntLink } from '../utils/shareLink';
import { useEvolution, useSpawnFood } from '../utils/pokemonDetails';
import { BigSprite } from '../components/BigSprite';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { ClearButton } from '../components/ClearButton';
import { CopyLinkButton } from '../components/CopyLinkButton';
import { HuntList } from '../components/hunt/HuntList';
import { StopCard, type Describe } from '../components/hunt/StopCard';
import { StopDetail } from '../components/hunt/StopDetail';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { useByDex } from '../utils/byDex';

interface HuntPageProps {
  spawns: SpawnEntry[];
  selection: HuntSelection;
  onChange: (change: (current: HuntSelection) => HuntSelection) => void;
  /** Of the Builds page. */
  team: HuntWish[];
  onOpenLegendary: (dexId: number) => void;
  onOpenFossil: (dexId: number) => void;
  onOpenSpawn: (name: string) => void;
  onOpenFood: (prey: Prey, spot: HuntSpot) => void;
  onOpenEvolution: (dexId: number) => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [445, 6, 143, 25, 448, 131, 94, 149, 130, 59, 248, 133];
/** The list is long enough to do without examples. */
const ENOUGH = 3;
/** Only revived, never wild. */
const FOSSILS = [880, 881, 882, 883];

const button = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold cursor-pointer';
const plain = 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-slate-500 hover:text-white';

/** Several Pokémon at once: which biomes have them all? */
export const HuntPage: React.FC<HuntPageProps> = ({ spawns, selection, onChange, team, onOpenLegendary, onOpenFossil, onOpenSpawn, onOpenFood, onOpenEvolution, lang, t }) => {
  const h = t.hunt;
  const { list, got, skip } = selection;
  const food = useSpawnFood();
  const evolution = useEvolution();
  const byDex = useByDex(spawns);

  const [prey, setPrey] = useState<ReadonlyMap<string, Prey | null>>(new Map());
  useEffect(() => {
    if (!food.data || !evolution.data) return;
    const { data } = food;
    const evolutions = evolution.data;
    let stopped = false;
    void (async () => {
      for (const wish of list) {
        if (stopped) return;
        const key = wishKey(wish);
        if (prey.has(key)) continue;
        const result = await getPrey(data, evolutions, wish);
        if (!stopped) setPrey((all) => new Map(all).set(key, result));
        return; // the change of `prey` starts the next one
      }
    })();
    return () => {
      stopped = true;
    };
  }, [food.data, evolution.data, list, prey]);

  const ready = Boolean(food.data) && list.every((w) => prey.has(wishKey(w)));
  const plan = useMemo(() => {
    if (!ready || !food.data) return null;
    const planFor = (wishes: HuntWish[]) => getPlan(food.data!, wishes.map((w) => prey.get(wishKey(w)) ?? null), wishes, skip);
    const open = (wish: HuntWish) => !got.includes(wishKey(wish));
    // A tick only takes the Pokémon out, so the places stay the same, unless one trip can be saved.
    const whole = planFor(list);
    const stops = whole.stops.map((s) => ({ ...s, prey: s.prey.filter((x) => open(x.prey.wish)) })).filter((s) => s.prey.length);
    const fresh = planFor(list.filter(open));
    return fresh.stops.length < stops.length ? fresh : { ...fresh, stops };
  }, [ready, food.data, prey, list, got, skip]);

  const describe: Describe = (dexId, form) => {
    const entry = byDex.get(dexId);
    return {
      name: `${entry?.name ?? ''}${form ? ` (${form.replace(/-/g, ' ')})` : ''}`,
      sprite: (form && evolution.data?.forms[`${dexId}/${form}`]?.sprite) || (entry?.sprite ?? ''),
    };
  };

  const [added, setAdded] = useState<HuntWish | null>(null);
  const [cleared, setCleared] = useState<HuntSelection | null>(null);
  const [openBiome, setOpenBiome] = useState<number | null>(null);
  const change = (next: Partial<HuntSelection>) => onChange((current) => ({ ...current, ...next }));
  const add = (dexId: number) => {
    if (list.length >= HUNT_SIZE) return;
    setAdded({ dexId });
    setCleared(null);
    if (!list.some((w) => w.dexId === dexId && !w.form)) change({ list: [...list, { dexId }] });
  };
  const remove = (key: string) => change({ list: list.filter((w) => wishKey(w) !== key), got: got.filter((k) => k !== key) });
  /** What a tick here added to the Pokédex, to take back with it. */
  const addedToDex = useRef(new Map<string, number[]>());
  const toggleCaught = (key: string) => {
    const on = !got.includes(key);
    change({ got: on ? [...got, key] : got.filter((k) => k !== key) });
    // The plan may have sent the player after an earlier stage: that is the one they have now.
    const dexId = prey.get(key)?.dexId ?? list.find((w) => wishKey(w) === key)!.dexId;
    if (on) addedToDex.current.set(key, setCaught([dexId], true));
    else setCaught(addedToDex.current.get(key) ?? [], false);
  };
  const toggleSkip = (id: string) => change({ skip: skip.includes(id) ? skip.filter((x) => x !== id) : [...skip, id] });

  const forms = added && food.data && evolution.data ? getRegionalForms(food.data, evolution.data, added.dexId) : [];
  const pickForm = (form?: string) => {
    if (!added) return;
    const next = { dexId: added.dexId, form };
    const taken = list.some((w) => wishKey(w) === wishKey(next));
    if (!taken) change({ list: list.map((w) => (wishKey(w) === wishKey(added) ? next : w)), got: got.filter((k) => k !== wishKey(added)) });
    setAdded(next);
  };

  const newInTeam = team.filter((m) => !list.some((w) => wishKey(w) === wishKey(m)));
  const useTeam = () => {
    setCleared(null);
    onChange((current) => addWishes(current, team));
  };
  const done = list.length > 0 && list.every((w) => got.includes(wishKey(w)));
  const selected = plan?.stops.find((s) => s.biome === openBiome);
  const missing = plan?.stops.reduce((sum, s) => sum + s.prey.length, 0) ?? 0;

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={h.title} subtitle={h.subtitle} />

      <Panel raised className="flex flex-col gap-3">
        {selection.shared && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
            <span className="min-w-0 flex-1 basis-48">{h.sharedList}</span>
            <button type="button" onClick={() => onChange(() => loadHunt())} className={`${button} ${plain}`}>
              {h.backToMine}
            </button>
            <button type="button" onClick={() => change({ shared: false })} className={`${button} ${plain}`}>
              {h.keepShared}
            </button>
          </div>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="w-full sm:w-80">
            <PokemonPicker spawns={spawns} label={h.pick(list.length, HUNT_SIZE)} selected={undefined} onSelect={add} t={t} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {newInTeam.length > 0 && (
              <button type="button" onClick={useTeam} className={`${button} border-teal-300 bg-teal-300 text-slate-950 hover:bg-teal-200`}>
                <Users className="h-4 w-4" />
                {h.useTeam}
              </button>
            )}
            {list.length > 0 && <CopyLinkButton link={getHuntLink(list)} label={h.copyLink} t={t} />}
            {(list.length > 0 || skip.length > 0) && (
              <ClearButton
                onClick={() => {
                  setCleared(selection);
                  setAdded(null);
                  change({ list: [], got: [], skip: [] });
                }}
              >
                {h.clear}
              </ClearButton>
            )}
          </div>
        </div>
        {list.length >= HUNT_SIZE && <p className="text-sm text-amber-200">{h.full(HUNT_SIZE)}</p>}
        {cleared && list.length === 0 && (
          <div role="status" className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-3 pr-1.5 text-sm text-slate-200">
            {h.cleared}
            <button
              type="button"
              onClick={() => {
                onChange(() => cleared);
                setCleared(null);
              }}
              className={`${button} ${plain}`}
            >
              {t.builds.undo}
            </button>
          </div>
        )}
        {added && forms.length > 1 && list.some((w) => wishKey(w) === wishKey(added)) && (
          <div role="group" aria-label={t.food.form} className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-sm font-semibold text-slate-200">{byDex.get(added.dexId)?.name}:</span>
            {forms.map((form) => (
              <button
                key={form ?? ''}
                type="button"
                aria-pressed={form === added.form}
                onClick={() => pickForm(form)}
                className={`${button} ${form === added.form ? 'border-lime-300 bg-lime-300 text-slate-950' : plain}`}
              >
                {form?.replace(/-/g, ' ') ?? t.normalForm}
              </button>
            ))}
          </div>
        )}
        {list.length > 0 && (
          <HuntList
            tiles={list.map((w) => ({ key: wishKey(w), ...describe(w.dexId, w.form), type: (evolution.data?.forms[`${w.dexId}/${w.form}`]?.types ?? byDex.get(w.dexId)?.types)?.[0], caught: got.includes(wishKey(w)) }))}
            onCaught={toggleCaught}
            onRemove={remove}
            t={t}
          />
        )}
      </Panel>

      {list.length > 0 &&
        (food.failed || evolution.failed ? (
          <LoadError onRetry={() => [food, evolution].forEach((x) => x.retry())} className="mt-4" t={t} />
        ) : done ? (
          <div role="status" className="mt-4 rounded-2xl border-2 border-emerald-400/60 bg-emerald-400/10 px-6 py-10 text-center">
            <PartyPopper aria-hidden className="mx-auto h-10 w-10 text-emerald-300" />
            <p className="mt-2 text-xl font-extrabold text-white">{h.done}</p>
          </div>
        ) : !plan || !food.data ? (
          <div role="status" aria-label={t.detailsLoading} className="mt-6 animate-pulse">
            <div className="h-8 w-64 max-w-full rounded-lg bg-slate-800/60" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-60 rounded-2xl bg-slate-800/60" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {plan.stops.length > 0 && (
              <section className="mt-6">
                <h2 role="status" className="text-xl font-extrabold text-white sm:text-2xl">
                  {h.summary(plan.stops.length, missing)}
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {plan.stops.map((stop) => (
                    <StopCard key={stop.biome} data={food.data!} stop={stop} describe={describe} onOpen={() => setOpenBiome(stop.biome)} lang={lang} t={t} />
                  ))}
                </div>
              </section>
            )}

            {skip.length > 0 && (
              <section className="mt-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <MapPinOff aria-hidden className="h-4 w-4 text-amber-300" />
                  {h.skipped}
                </h2>
                {plan.left.length > 0 && (
                  <p className="mt-1 text-sm text-amber-200">{h.onlyThere(plan.left.map((p) => describe(p.wish.dexId, p.wish.form).name).join(', '))}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {skip.map((id) => {
                    const name = food.data!.biomes.find((b) => b.id === id)?.name;
                    if (!name) return null;
                    return (
                      <button key={id} type="button" aria-label={h.putBack(name)} title={h.putBack(name)} onClick={() => toggleSkip(id)} className={`${button} ${plain}`}>
                        {name}
                        <X className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {plan.elsewhere.length > 0 && (
              <section className="mt-6">
                <h2 className="text-lg font-bold text-white">{h.elsewhere}</h2>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {plan.elsewhere.map((wish) => {
                    const entry = byDex.get(wish.dexId)!;
                    const { name, sprite } = describe(wish.dexId, wish.form);
                    const legendary = hasLegendaryGuide(entry);
                    const fossil = FOSSILS.includes(wish.dexId);
                    return (
                      <li key={wishKey(wish)}>
                        <button
                          type="button"
                          onClick={() => (legendary ? onOpenLegendary(wish.dexId) : fossil ? onOpenFossil(wish.dexId) : onOpenSpawn(entry.name))}
                          className="flex h-full w-full items-center gap-3 rounded-2xl border-2 border-fuchsia-400/50 bg-slate-900 p-3 text-left hover:border-fuchsia-300 cursor-pointer"
                        >
                          <BigSprite src={sprite} className="h-16 w-16 shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block break-words text-base font-extrabold leading-tight text-white">{name}</span>
                            <span className="mt-1 block text-sm font-semibold text-fuchsia-200">{legendary ? t.legendary.open : fossil ? h.fossil : h.otherWay}</span>
                          </span>
                          <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-fuchsia-200" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </>
        ))}

      {list.length < ENOUGH && (
        <ExampleCards title={list.length ? h.addMore : h.empty} hint={h.emptyHint} ids={EXAMPLES.filter((id) => !list.some((w) => w.dexId === id))} byDex={byDex} onSelect={add} t={t} />
      )}
      <PageNotes notes={h.notes} className="mt-6" t={t} />

      {selected && food.data && (
        <Modal key={selected.biome} label={food.data.biomes[selected.biome].name} closeLabel={t.closeModal} onClose={() => setOpenBiome(null)}>
          <StopDetail
            data={food.data}
            stop={selected}
            describe={describe}
            onCaught={toggleCaught}
            onSkip={() => {
              toggleSkip(food.data!.biomes[selected.biome].id);
              setOpenBiome(null);
            }}
            onOpenFood={onOpenFood}
            onOpenEvolution={onOpenEvolution}
            lang={lang}
            t={t}
          />
        </Modal>
      )}
    </section>
  );
};
