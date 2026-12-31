import React, { useEffect, useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import type { Language, SpawnEntry, TrainersDataset } from '../types';
import type { Translations } from '../i18n/translations';
import { applyForm, NORMAL_FORM } from '../utils/battleForms';
import { countWins, findCounters, getAceSlot, getSetFoes, getTrainerFoe, rankCounters, sortCounters, summarizeFoe, type Counter } from '../utils/counters';
import { DEFAULT_LEVEL, evaluateMember } from '../utils/evaluateMember';
import type { JourneySelection } from '../utils/journey';
import { useFilter } from '../utils/pageFilters';
import { useBattleData, useBuilds, useCandidates, useTeamDetails } from '../utils/pokemonDetails';
import type { TeamMember } from '../utils/team';
import type { Candidate, RarityLimit } from '../utils/teamAdvisor';
import { getTrainers } from '../utils/trainers';
import { BigSprite } from '../components/BigSprite';
import { FormButtons, FormSelect } from '../components/builds/SetChoices';
import { PokemonPicker } from '../components/builds/PokemonPicker';
import { TYPE_LOOKS } from '../components/cardLooks';
import { ClearButton } from '../components/ClearButton';
import { CounterCard } from '../components/counters/CounterCard';
import { CounterDetail } from '../components/counters/CounterDetail';
import { FoeCard } from '../components/counters/FoeCard';
import { LoadError } from '../components/LoadError';
import { Modal } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PageNotes } from '../components/PageNotes';
import { Panel } from '../components/Panel';
import { ExampleCards } from '../components/pokemon/ExampleCards';
import { FormSwitcher } from '../components/trainer/FormSwitcher';
import { RegionModeBar } from '../components/trainer/RegionModeBar';

interface CountersPageProps {
  spawns: SpawnEntry[];
  trainersData: TrainersDataset;
  /** The visitor's own team. */
  team: TeamMember[];
  journey: Pick<JourneySelection, 'region' | 'mode'>;
  onOpenBuilds: (dexId: number, form?: string, foe?: { trainerId: string; slot: number; form: number }) => void;
  onOpenTeam: () => void;
  lang: Language;
  t: Translations;
}

const EXAMPLES = [445, 149, 248, 130, 94, 143];
const LIMITS = ['Uncommon', 'Ultra-Rare', 'special'] as const satisfies readonly RarityLimit[];
const SHOWN = 6;
const MOST = 18;

const keyOf = ({ dexId, form }: { dexId: number; form?: string }) => (form ? `${dexId}.${form}` : String(dexId));
const nameForm = (name: string, form?: string) => (form ? `${name} (${form.replace(/-/g, ' ')})` : name);

export const CountersPage: React.FC<CountersPageProps> = ({ spawns, trainersData, team, journey, onOpenBuilds, onOpenTeam, lang, t }) => {
  const x = t.counters;
  const [pokemon, setPokemon] = useFilter('counters', 'pokemon');
  const [form, setForm] = useFilter('counters', 'form');
  const [levelText, setLevelText] = useFilter('counters', 'level');
  const [trainerId, setTrainerId] = useFilter('counters', 'trainer');
  const [slot, setSlot] = useFilter('counters', 'slot');
  const [limitChoice, setLimit] = useFilter('counters', 'limit', LIMITS);
  const [show, setShow] = useFilter('counters', 'show');
  const [typed, setTyped] = useState<string | null>(null);
  const [region, setRegion] = useState(journey.region);
  const [mode, setMode] = useState(journey.mode);
  const [count, setCount] = useState(SHOWN);
  const limit = limitChoice || 'Ultra-Rare';

  const byDex = useMemo(() => new Map(spawns.map((s) => [s.dexId, s])), [spawns]);
  const trainer = useMemo(() => (trainerId ? Object.values(trainersData).flat().find((tr) => tr.id === trainerId) : undefined), [trainersData, trainerId]);
  const wild = trainer ? undefined : byDex.get(Number(pokemon) || null);
  const chosen = Boolean(trainer || wild);

  const linked = Math.round(Number(levelText));
  const wildLevel = linked >= 1 && linked <= 100 ? linked : DEFAULT_LEVEL;

  const ids = useMemo(() => (chosen ? [...team.map((m) => m.dexId), ...(wild ? [wild.dexId!] : [])] : []), [chosen, team, wild]);
  const details = useTeamDetails(ids);
  const battle = useBattleData(chosen);
  const builds = useBuilds(chosen);
  const candidates = useCandidates(chosen);

  const wildDetails = wild && details.found.get(wild.dexId!);
  const evaluatedFoe = useMemo(
    () =>
      wild && wildDetails && battle.data && builds.data
        ? evaluateMember({ dexId: wild.dexId!, form: form || undefined }, wild, wildDetails, { level: wildLevel, battle: battle.data, builds: builds.data })
        : null,
    [wild, wildDetails, form, wildLevel, battle.data, builds.data],
  );
  const foes = useMemo(() => {
    if (trainer) return getTrainerFoe(trainer, slot && trainer.team[Number(slot)] ? Number(slot) : getAceSlot(trainer), form ? Number(form) : undefined);
    return evaluatedFoe && battle.data && builds.data ? getSetFoes(evaluatedFoe, wildLevel, battle.data, builds.data) : null;
  }, [trainer, slot, form, evaluatedFoe, wildLevel, battle.data, builds.data]);
  const mon = foes?.[0] && applyForm(foes[0].mon, foes[0].form);
  const level = mon?.level ?? wildLevel;
  const foeName = trainer ? (mon?.species ?? '') : wild ? nameForm(wild.name, evaluatedFoe?.form.label ?? evaluatedFoe?.transform?.label) : '';
  const summary = useMemo(() => {
    if (!mon || !foes || !battle.data) return null;
    const abilities = trainer ? [mon.ability] : [...(evaluatedFoe?.form.abilities ?? []), ...(evaluatedFoe?.form.hidden ?? [])];
    return summarizeFoe(foes, abilities, battle.data);
    // `mon` follows from `foes`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foes, trainer, evaluatedFoe, battle.data]);

  const own = useMemo(() => {
    if (!foes?.length || !battle.data || !builds.data) return null;
    const list: Counter[] = [];
    for (const member of team) {
      const data = details.found.get(member.dexId);
      const entry = byDex.get(member.dexId);
      if (!entry) continue;
      if (!data) return null;
      const e = evaluateMember(member, entry, data, { level, foes, balloonPops: true, battle: battle.data, builds: builds.data });
      if (e.chosen) list.push({ dexId: member.dexId, form: member.form, types: e.form.types, sprite: e.form.sprite ?? entry.sprite, build: e.chosen.build, matchups: e.chosen.matchups });
    }
    return sortCounters(list);
  }, [foes, team, details.found, byDex, level, battle.data, builds.data]);

  // Everything the answers depend on.
  const key = foes?.length ? (trainer ? `${trainer.id}/${foes[0].slot}/${foes[0].form?.kind ?? ''}` : `${pokemon}.${form}/${wildLevel}`) : '';
  const [answers, setAnswers] = useState<{ key: string; list: Candidate[] } | null>(null);
  useEffect(() => {
    if (!key || !foes || !candidates.data || !battle.data || !builds.data) return;
    const abort = new AbortController();
    findCounters(key, candidates.data, foes, level, spawns, battle.data, builds.data, abort.signal).then((list) => {
      if (list && !abort.signal.aborted) setAnswers({ key, list });
    });
    return () => abort.abort();
  }, [key, foes, level, spawns, candidates.data, battle.data, builds.data]);
  const list = answers?.key === key ? answers.list : null;
  const counters = useMemo(() => (list ? rankCounters(list, limit, MOST) : null), [list, limit]);

  /** A new foe starts from its usual form, with nothing open. */
  const choose = (next: { pokemon?: number; trainer?: string }) => {
    setPokemon(next.pokemon ? String(next.pokemon) : '');
    setTrainerId(next.trainer ?? '');
    setForm('');
    setSlot('');
    setShow('');
    setCount(SHOWN);
    window.scrollTo({ top: 0 });
  };

  const ownOpened = show ? own?.find((c) => keyOf(c) === show) : undefined;
  const opened = ownOpened ?? (show && list ? rankedOrAny(list, show) : undefined);
  const nameOf = (c: Counter) => nameForm(byDex.get(c.dexId)?.name ?? '', c.form);
  const spriteOf = (c: Counter) => c.sprite ?? byDex.get(c.dexId)?.sprite ?? '';

  const failed = chosen && (battle.failed || builds.failed || candidates.failed || details.failed.size > 0);
  const retry = () => [battle, builds, candidates, details].forEach((d) => d.retry());
  const trainers = getTrainers(trainersData, mode, region);

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <PageHeader title={x.title} subtitle={x.subtitle} className="mb-4 sm:mb-6" />

      <Panel raised>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-60">
            <PokemonPicker spawns={spawns} label={x.pick} selected={wild} onSelect={(dexId) => choose({ pokemon: dexId })} t={t} />
          </div>
          {wild && (
            <label htmlFor="counters-level" className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              {t.builds.level}
              <input
                id="counters-level"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={typed ?? wildLevel}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setTyped(e.target.value);
                  const value = Math.round(Number(e.target.value));
                  if (e.target.value && value >= 1 && value <= 100) setLevelText(String(value));
                }}
                onBlur={() => setTyped(null)}
                className="h-11 w-20 rounded-xl border border-slate-700/80 bg-slate-950/90 px-3 text-center text-base font-extrabold text-white outline-none focus:border-pink-300"
              />
            </label>
          )}
          {chosen && <ClearButton onClick={() => choose({})}>{x.clear}</ClearButton>}
        </div>
        {trainer && (
          <div className="mt-4">
            <h2 id="counters-team" className="mb-2 text-sm font-semibold text-slate-200">
              {t.teamOf(trainer.name)}
            </h2>
            <div role="group" aria-labelledby="counters-team" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {trainer.team.map((member, i) => {
                const active = foes?.[0]?.slot === i;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSlot(String(i));
                      setForm('');
                      setShow('');
                      setCount(SHOWN);
                    }}
                    className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 text-center text-xs font-bold leading-tight cursor-pointer ${
                      active ? 'border-pink-300 bg-pink-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-pink-300/70'
                    }`}
                  >
                    <BigSprite src={member.sprite} className="h-14 w-14" />
                    <span className="w-full break-words">{member.species}</span>
                  </button>
                );
              })}
            </div>
            {foes?.[0]?.mon.forms && (
              <div className="mt-3">
                <FormSwitcher
                  forms={foes[0].mon.forms}
                  selected={foes[0].form ? foes[0].mon.forms.indexOf(foes[0].form) : NORMAL_FORM}
                  onSelect={(next) => {
                    setForm(String(next));
                    setShow('');
                  }}
                  owner={foes[0].mon.species}
                  t={t}
                />
              </div>
            )}
          </div>
        )}
        {evaluatedFoe && (
          <div className="mt-4 [&>div:last-child]:mb-0">
            <FormSelect evaluated={evaluatedFoe} onChange={(next) => (setForm(next ?? ''), setShow(''))} t={t} />
            <FormButtons evaluated={evaluatedFoe} onChange={(next) => (setForm(next ?? ''), setShow(''))} t={t} />
          </div>
        )}
      </Panel>

      {!chosen ? (
        <>
          <section className="mt-6">
            <h2 className="text-lg font-bold text-white">{x.acesTitle}</h2>
            <p className="mb-3 mt-0.5 text-sm text-slate-300">{x.acesHint}</p>
            <RegionModeBar id="counters-mode" region={region} mode={mode} onRegion={setRegion} onMode={setMode} accent="amber" t={t} />
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
              {trainers.filter((tr) => tr.team.length).map((tr) => {
                const ace = tr.team[getAceSlot(tr)];
                const look = TYPE_LOOKS[ace.types[0] ?? 'normal'];
                const Mark = look.icon;
                return (
                  <li key={tr.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => choose({ trainer: tr.id })}
                      className={`relative flex h-full w-full flex-col items-center overflow-hidden rounded-2xl border-2 bg-slate-900 bg-gradient-to-b px-2 pb-3 pt-3 text-center shadow-lg card-lift cursor-pointer ${look.band} ${look.frame}`}
                    >
                      <Mark aria-hidden className={`absolute -right-5 -top-5 h-28 w-28 opacity-15 ${look.mark}`} />
                      <span className="relative text-sm font-bold leading-tight text-slate-100">{tr.name}</span>
                      <BigSprite src={ace.sprite} className="card-picture relative mt-2 h-24 w-24" />
                      <span className="relative mt-2 block w-full break-words text-base font-extrabold leading-tight text-white">{ace.species}</span>
                      <span className="relative mt-0.5 text-sm font-semibold text-slate-200">Lv. {ace.level}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          <ExampleCards title={x.examples} ids={EXAMPLES} byDex={byDex} className="mt-8" onSelect={(dexId) => choose({ pokemon: dexId })} t={t} />
        </>
      ) : failed ? (
        <LoadError onRetry={retry} className="mt-4" t={t} />
      ) : !foes || !battle.data || !builds.data ? (
        <div role="status" aria-label={t.detailsLoading} className="mt-4 h-96 animate-pulse rounded-2xl bg-slate-800/60" />
      ) : !foes.length || !summary ? (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-700 px-6 py-12 text-center font-bold text-slate-200">{x.noSets}</p>
      ) : (
        <>
          <div className="mt-4">
            <FoeCard foe={foes[0]} name={foeName} owner={trainer?.name} summary={summary} battle={battle.data} lang={lang} t={t} />
          </div>

          <section className="mt-8">
            <h2 className="text-lg font-bold text-white">{x.teamTitle}</h2>
            {team.length === 0 ? (
              <button type="button" onClick={onOpenTeam} className="mt-3 flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-dashed border-slate-600 px-4 text-left text-sm font-semibold text-slate-200 hover:border-pink-300 hover:text-white cursor-pointer">
                <Users aria-hidden className="h-5 w-5 shrink-0 text-pink-300" />
                {x.noTeam}
              </button>
            ) : !own ? (
              <div role="status" aria-label={t.detailsLoading} className="mt-3 h-40 animate-pulse rounded-2xl bg-slate-800/60" />
            ) : (
              <>
                {own.every((c) => !countWins(c.matchups)) && <p className="mt-0.5 text-sm text-slate-300">{x.noneWins}</p>}
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {own.slice(0, 3).map((c) => (
                    <li key={keyOf(c)}>
                      <CounterCard counter={c} name={nameOf(c)} sprite={spriteOf(c)} onOpen={() => setShow(keyOf(c))} battle={battle.data!} t={t} />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-lg font-bold text-white">{x.bestTitle}</h2>
            <div role="group" aria-label={x.bestTitle} className="mt-3 grid grid-cols-3 gap-2 sm:max-w-xl">
              {LIMITS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={limit === id}
                  onClick={() => {
                    setLimit(id === 'Ultra-Rare' ? '' : id);
                    setCount(SHOWN);
                  }}
                  className={`min-h-12 rounded-xl border-2 px-2 text-sm font-semibold leading-tight cursor-pointer ${
                    limit === id ? 'border-pink-300 bg-pink-300 text-slate-950' : 'border-slate-700 bg-slate-800/80 text-white hover:border-pink-300/70'
                  }`}
                >
                  {x.limits[id]}
                </button>
              ))}
            </div>
            {!counters ? (
              <div role="status" className="mt-4">
                <p className="mb-2 text-sm text-slate-300">{t.builds.suggestLoading}</p>
                <div className="h-72 animate-pulse rounded-2xl bg-slate-800/60" />
              </div>
            ) : counters.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-slate-700 px-6 py-10 text-center font-semibold text-slate-200">{x.noneFound}</p>
            ) : (
              <>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                  {counters.slice(0, count).map((c) => {
                    const { rarity, source, dex } = c.entry;
                    const from = source !== dex && byDex.get(source);
                    return (
                      <li key={keyOf(c)}>
                        <CounterCard
                          counter={c}
                          name={nameOf(c)}
                          sprite={spriteOf(c)}
                          note={from ? t.builds.foundAs(from.name, t.rarityLabel(rarity)) : `${t.filterRarity}: ${t.rarityLabel(rarity)}`}
                          onOpen={() => setShow(keyOf(c))}
                          battle={battle.data!}
                          t={t}
                        />
                      </li>
                    );
                  })}
                </ul>
                {counters.length > count && (
                  <button type="button" onClick={() => setCount(count + SHOWN)} className="mt-4 min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 text-sm font-semibold text-slate-200 hover:border-pink-300/60 hover:text-white cursor-pointer">
                    {t.loadMore} ({counters.length - count})
                  </button>
                )}
              </>
            )}
          </section>
          <PageNotes notes={x.notes} className="mt-6" t={t} />

          {opened && (
            <Modal key={show} label={nameOf(opened)} closeLabel={t.closeModal} onClose={() => setShow('')}>
              <CounterDetail
                counter={opened}
                name={nameOf(opened)}
                sprite={spriteOf(opened)}
                foeName={trainer ? x.ofTrainer(trainer.name, foeName) : foeName}
                level={level}
                owned={Boolean(ownOpened)}
                onOpenBuilds={() => onOpenBuilds(opened.dexId, opened.form, trainer && { trainerId: trainer.id, slot: foes[0].slot, form: foes[0].form ? foes[0].mon.forms!.indexOf(foes[0].form) : NORMAL_FORM })}
                battle={battle.data}
                builds={builds.data}
                lang={lang}
                t={t}
              />
            </Modal>
          )}
        </>
      )}
    </section>
  );
};

/** For a link: the Pokémon itself, whatever the rarity chosen. */
function rankedOrAny(list: Candidate[], key: string): Counter | undefined {
  const found = list.find((c) => keyOf({ dexId: c.entry.dex, form: c.entry.form.label }) === key);
  return found && { dexId: found.entry.dex, form: found.entry.form.label, types: found.types, sprite: found.entry.form.sprite, build: found.build, matchups: found.matchups };
}
