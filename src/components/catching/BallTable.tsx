import React, { useContext } from 'react';
import type { CatchingData, Language } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { BallResult } from '../../utils/catching';
import { formatMoney } from '../../utils/money';
import { ItemIcon } from '../items/ItemIcon';
import { OpenItemContext } from '../../utils/openItem';
import { formatShare } from '../../utils/spawnFood';

interface BallTableProps {
  data: CatchingData;
  ranked: BallResult[];
  lang: Language;
  t: Translations;
}

/** Every ball that does something, with what it needs. Plain ones are only named. */
export const BallTable: React.FC<BallTableProps> = ({ data, ranked, lang, t }) => {
  const c = t.catching;
  const openItem = useContext(OpenItemContext);
  const sure = data.balls.filter((b) => b.needs === 'always');
  // Of balls that always work the same, the first in the ranking costs least. The others are only named.
  const same = ranked.filter(({ ball }) => !ball.needs && ranked.find((o) => !o.ball.needs && o.ball.x === ball.x)?.ball !== ball);
  const rows = ranked.filter((r) => !same.includes(r) && (r.ball.needs || r.ball.x > 1 || r.ball.id === 'cobblemon:poke_ball'));
  const plain = same.filter((r) => r.ball.x === 1);
  const names = (list: { name: string; th?: string }[]) => list.map((b) => (lang === 'th' && b.th ? `${b.name} (${b.th})` : b.name)).join(', ');
  const row = (id: string, name: string, about: string, chance: string, price: number | undefined, dim: boolean) => (
    <li key={id}>
      <button
        type="button"
        onClick={() => openItem(id)}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-slate-800 cursor-pointer"
      >
        <ItemIcon id={id} />
        <span className="min-w-0 flex-1">
          <span className={`block text-sm font-semibold ${dim ? 'text-slate-300' : 'text-white'}`}>{name}</span>
          <span className="block text-xs text-slate-400">{about}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className={`block text-sm font-bold tabular-nums ${dim ? 'text-slate-400' : 'text-red-200'}`}>{chance}</span>
          <span className="block text-xs tabular-nums text-slate-400">{price ? c.each(formatMoney(price)) : c.noShop}</span>
        </span>
      </button>
    </li>
  );

  return (
    <details className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-slate-200">{c.allBalls}</summary>
      <ul className="-mx-2 mt-2 divide-y divide-slate-800/70">
        {sure.map((b) => row(b.id, b.name, c.needs.always, '100%', b.price, false))}
        {rows.map(({ ball, chance, plain: dim }) => row(ball.id, ball.name, ball.needs ? c.needs[ball.needs] : c.flat(ball.x), formatShare(chance), ball.price, dim))}
      </ul>
      <p className="mt-3 text-xs text-slate-400">{c.sameAs(names(plain.map((r) => r.ball)))}</p>
      <p className="mt-1.5 text-xs text-slate-400">{c.sameStrong(names(same.filter((r) => r.ball.x > 1).map((r) => r.ball)))}</p>
    </details>
  );
};
