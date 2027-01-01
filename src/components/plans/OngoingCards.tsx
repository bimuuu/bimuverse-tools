import React from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import type { PageTab } from '../../types';
import type { Translations } from '../../i18n/translations';
import { useBasket } from '../../utils/basket';
import { DEX_SIZE, useCaught, useShinies } from '../../utils/caught';
import { HUNT_SIZE, wishKey, type HuntSelection } from '../../utils/hunt';
import type { JourneySelection } from '../../utils/journey';
import { getMenuPage } from '../../utils/menu';
import { useJourney } from '../../utils/pokemonDetails';
import { getResume, REGION_TRAINERS } from '../../utils/resume';
import { readSteps, START_STEPS } from '../../utils/start';
import { TEAM_SIZE, type TeamMember } from '../../utils/team';
import { BigSprite } from '../BigSprite';
import { ItemIcon } from '../items/ItemIcon';
import { TrainerEmblem } from '../trainer/TrainerEmblem';

interface OngoingCardsProps {
  journey: JourneySelection;
  hunt: HuntSelection;
  /** The one on the Builds page. */
  team: TeamMember[];
  spriteOf: (mon: { dexId: number; form?: string }) => string;
  onOpenJourney: (region: JourneySelection['region']) => void;
  onOpenSteps: () => void;
  onOpenBuilds: () => void;
  onOpenHunt: () => void;
  onOpenDex: () => void;
  onOpenBasket: () => void;
  t: Translations;
}

const PICTURES = 4;

/** What the player is in the middle of on other pages, each with a way back to it. */
export const OngoingCards: React.FC<OngoingCardsProps> = ({ journey, hunt, team, spriteOf, onOpenJourney, onOpenSteps, onOpenBuilds, onOpenHunt, onOpenDex, onOpenBasket, t }) => {
  const p = t.plans;
  const r = t.resume;
  const basket = useBasket();
  const caught = useCaught().length;
  const shinies = useShinies().length;
  const stops = useJourney().data?.regions;
  const resume = getResume(journey, readSteps());
  const finished = !resume && Object.values(journey.beaten).some(Boolean);
  const wanted = hunt.list.filter((wish) => !hunt.got.includes(wishKey(wish)));

  const progress = (): Omit<CardProps, 'icon' | 'tile' | 'label'> => {
    if (resume?.kind === 'step')
      return { title: r.nextStep(t.start.steps[resume.step][0]), text: t.start.stepsDone(resume.done, START_STEPS.length), onClick: onOpenSteps };
    if (!resume) return { title: finished ? p.journeyDone : p.noJourney, text: finished ? '' : p.noJourneyHint, idle: !finished, onClick: () => onOpenJourney(journey.region) };
    const { region, done } = resume;
    const stop = stops?.find((x) => x.id === region)?.stops[done];
    return {
      title: !stop ? t.journey.regions[region] : stop.role === 'gym' ? r.nextGym(stop.name) : r.nextTrainer(stop.name, t.journey.roles[stop.role]),
      text: `${t.journey.regions[region]} · ${t.journey.progress(done, REGION_TRAINERS)}`,
      pictures: [<TrainerEmblem key="emblem" spot={{ region, order: done + 1 }} className="h-11 w-11" />],
      onClick: () => onOpenJourney(region),
    };
  };
  const look = (tab: PageTab) => {
    const { icon, activeClass } = getMenuPage(tab);
    return { icon, tile: activeClass };
  };
  return (
    <ul className="grid grid-cols-2 gap-2 max-xl:[&>:last-child]:col-span-2 sm:gap-3 xl:grid-cols-5">
      <Card {...look('journey')} label={t.navJourney} {...progress()} />
      <Card
        {...look('builds')}
        label={t.navBuilds}
        title={team.length ? p.team : p.noTeam}
        text={team.length ? p.teamCount(team.length, TEAM_SIZE) : p.noTeamHint}
        idle={!team.length}
        pictures={team.slice(0, PICTURES).map((mon, i) => (
          <BigSprite key={i} src={spriteOf(mon)} className="h-11 w-11" />
        ))}
        more={team.length - PICTURES}
        onClick={onOpenBuilds}
      />
      <Card
        {...look('hunt')}
        label={t.navHunt}
        title={!hunt.list.length ? p.noHunt : wanted.length ? p.huntLeft(wanted.length) : p.huntDone}
        text={hunt.list.length ? p.huntCount(hunt.got.length, hunt.list.length) : p.noHuntHint(HUNT_SIZE)}
        idle={!hunt.list.length}
        pictures={wanted.slice(0, PICTURES).map((wish) => (
          <BigSprite key={wishKey(wish)} src={spriteOf(wish)} className="h-11 w-11" />
        ))}
        more={wanted.length - PICTURES}
        onClick={onOpenHunt}
      />
      <Card
        {...look('dex')}
        label={t.navDex}
        title={caught ? p.dexCount(caught) : p.noDex}
        text={!caught ? p.noDexHint : shinies ? `${t.dex.sets.shiny} ${shinies}` : caught < DEX_SIZE ? p.dexLeft(DEX_SIZE - caught) : t.dex.complete}
        idle={!caught}
        onClick={onOpenDex}
      />
      <Card
        {...look('money')}
        label={t.basket.title}
        title={basket.length ? p.basketKinds(basket.length) : p.noBasket}
        text={basket.length ? p.basketPieces(basket.reduce((sum, [, count]) => sum + count, 0)) : p.noBasketHint}
        idle={!basket.length}
        pictures={basket.slice(0, PICTURES).map(([id]) => (
          <ItemIcon key={id} id={id} className="h-9 w-9" />
        ))}
        more={basket.length - PICTURES}
        onClick={onOpenBasket}
      />
    </ul>
  );
};

interface CardProps {
  icon: LucideIcon;
  tile: string;
  label: string;
  title: string;
  text: string;
  /** Nothing started yet. */
  idle?: boolean;
  pictures?: React.ReactNode[];
  more?: number;
  onClick: () => void;
}

const Card: React.FC<CardProps> = ({ icon: Icon, tile, label, title, text, idle, pictures = [], more = 0, onClick }) => (
  <li>
    <button
      type="button"
      onClick={onClick}
      className={`flex h-full w-full flex-col gap-2 rounded-2xl border-2 p-3 text-left transition-colors cursor-pointer sm:p-4 ${
        idle ? 'border-dashed border-slate-700 bg-slate-900/50 hover:border-slate-500' : 'border-slate-700 bg-slate-900 hover:border-violet-300'
      }`}
    >
      <span className="flex w-full items-center gap-2 text-sm font-bold text-slate-200">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-950 ${tile}`}>
          <Icon className="h-4.5 w-4.5" />
        </span>
        <span className="min-w-0 flex-1">{label}</span>
        <ArrowRight className="h-4 w-4 shrink-0 max-[359px]:hidden text-slate-400" />
      </span>
      <span className="w-full">
        <span className="block text-base font-extrabold leading-tight text-white [overflow-wrap:anywhere]">{title}</span>
        {text && <span className="mt-0.5 block text-sm leading-snug text-slate-300">{text}</span>}
      </span>
      {pictures.length > 0 && (
        <span aria-hidden className="mt-auto flex items-center gap-1.5 overflow-hidden pt-1 sm:gap-2.5">
          {pictures.slice(0, 2)}
          {pictures.length > 2 && <span className="hidden gap-2.5 sm:flex">{pictures.slice(2)}</span>}
          {pictures.length + more > 2 && <span className="text-sm font-bold text-slate-300 sm:hidden">+{pictures.length + Math.max(0, more) - 2}</span>}
          {more > 0 && <span className="hidden text-sm font-bold text-slate-300 sm:inline">+{more}</span>}
        </span>
      )}
    </button>
  </li>
);
