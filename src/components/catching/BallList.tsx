import React, { useContext } from 'react';
import { ChevronDown } from 'lucide-react';
import type { CatchBall, CatchingData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BallResult } from '../../utils/catching';
import { formatMoney } from '../../utils/money';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare } from '../../utils/spawnFood';
import { Panel } from '../Panel';

interface BallListProps {
  data: CatchingData;
  ranked: BallResult[];
  lang: Language;
  t: Translations;
}

/** Every ball that does something, with what it needs. Plain ones are only named. */
export const BallList: React.FC<BallListProps> = ({ data, ranked, lang, t }) => {
  const c = t.catching;
  const openItem = useContext(OpenItemContext);
  const sure = data.balls.filter((b) => b.needs === 'always');
  // Of balls that always work the same, the first in the ranking costs least. The others are only named.
  const same = ranked.filter(({ ball }) => !ball.needs && ranked.find((o) => !o.ball.needs && o.ball.x === ball.x)?.ball !== ball);
  const rows = ranked.filter((r) => !same.includes(r) && (r.ball.needs || r.ball.x > 1 || r.ball.id === 'cobblemon:poke_ball'));
  const plain = same.filter((r) => r.ball.x === 1);
  const names = (list: { name: string; th?: string }[]) => list.map((b) => (lang === 'th' && b.th ? `${b.name} (${b.th})` : b.name)).join(', ');
  const tile = ({ id, name, price }: CatchBall, about: string, chance: string, dim: boolean) => (
    <li key={id}>
      <button
        type="button"
        onClick={() => openItem(id)}
        className="flex h-full w-full items-center gap-3 rounded-xl border-2 border-slate-700 bg-slate-800/60 p-2.5 text-left hover:border-red-300 cursor-pointer"
      >
        <ItemIcon id={id} className="h-12 w-12" />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="min-w-0 break-words text-base font-bold leading-tight text-white">{name}</span>
            <span className={`shrink-0 text-lg font-extrabold tabular-nums ${dim ? 'text-slate-300' : 'text-red-200'}`}>{chance}</span>
          </span>
          <span className="mt-0.5 block text-[13px] leading-snug text-slate-200">{about}</span>
          <span className="mt-0.5 block text-[13px] font-semibold tabular-nums text-slate-300">{price ? c.each(formatMoney(price)) : c.noShop}</span>
        </span>
      </button>
    </li>
  );

  return (
    <Panel as="details" padding="" className="group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-4 text-base font-bold text-white [&::-webkit-details-marker]:hidden">
        <span>
          {c.allBalls} <span className="font-semibold text-slate-300">({sure.length + rows.length})</span>
        </span>
        <ChevronDown aria-hidden className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">
        <ul className="grid gap-2 sm:grid-cols-2">
          {sure.map((b) => tile(b, c.needs.always, '100%', false))}
          {rows.map(({ ball, chance, plain: dim }) => tile(ball, ball.needs ? c.needs[ball.needs] : c.flat(ball.x), formatShare(chance), dim))}
        </ul>
        <p className="mt-3 text-[13px] leading-relaxed text-slate-300">{c.sameAs(names(plain.map((r) => r.ball)))}</p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">{c.sameStrong(names(same.filter((r) => r.ball.x > 1).map((r) => r.ball)))}</p>
      </div>
    </Panel>
  );
};
