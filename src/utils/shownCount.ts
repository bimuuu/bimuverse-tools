import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { PageTab } from '../types';
import { getShown, noteShown } from './pageHistory';

/** How many cards of a list are shown. Coming back to the page shows as many as before; a change of `filters` starts over. */
export function useShownCount(tab: PageTab, size: number, filters: readonly unknown[] = []): [number, Dispatch<SetStateAction<number>>] {
  const [count, setCount] = useState(() => getShown(tab) ?? size);
  const key = JSON.stringify(filters);
  const lastKey = useRef(key);
  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    setCount(size);
  }, [key, size]);
  useEffect(() => noteShown(tab, count), [tab, count]);
  return [count, setCount];
}
