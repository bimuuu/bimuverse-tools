import { createContext, useEffect, useRef, useSyncExternalStore } from 'react';
import type { PageTab } from '../types';
import { readAddress } from './address';

/**
 * Keeps the address and the Back button in step with the page.
 * A new page or details window gets an entry of its own; filters only change the address of the current one.
 */
interface EntryState {
  /** Entries since the page was opened, so closing a window can step back over them. */
  depth: number;
  /** Open windows that are not in the address. */
  overlay?: number;
  /** Scroll position when the entry was left. */
  y?: number;
  /** Cards its list showed. */
  shown?: { tab: string; count: number };
  /** Page whose link led here; left out for the menu, the search and shared links. */
  from?: string;
}

const WRITE_DELAY_MS = 250;

let latest = '';
let lastY = 0;
let timer: number | undefined;
/** Set while a step back that we asked for is on its way. */
let steppingBack = false;
/** Set while a page is chosen from the menu or the search. */
let chosen = false;
const shownCounts = new Map<string, number>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const overlays: { close: () => void }[] = [];

const entry = (): EntryState => ({ depth: 0, ...(window.history.state as Partial<EntryState> | null) });
const address = () => window.location.pathname + window.location.search;

/** What to keep about a page that is left. */
function leaving(tab: string, y: number): EntryState {
  const count = shownCounts.get(tab);
  return { ...entry(), y, shown: count === undefined ? undefined : { tab, count } };
}

/** Pages where these are filters, not a window. */
const NO_DETAIL = ['builds', 'money', 'upgrade'];

/** The page, and what is open on it. Everything else in the address is a filter. */
function placeOf(url: string) {
  const params = readAddress(new URL(url, window.location.origin));
  const tab = params.get('tab')!;
  const detail = NO_DETAIL.includes(tab) ? '' : (['pokemon', 'item', 'move', 'ability', 'site', 'biome'].map((name) => params.get(name)).find(Boolean) ?? '');
  return { tab, detail };
}

function write(kind: 'push' | 'replace', state: EntryState, url: string) {
  window.clearTimeout(timer);
  timer = undefined;
  try {
    if (kind === 'push') window.history.pushState(state, '', url);
    else window.history.replaceState(state, '', url);
  } catch {
    // Browsers refuse too many changes in a short time; the next one catches up.
  }
  notify();
}

const flush = () => {
  if (timer !== undefined) write('replace', entry(), latest);
};

function stepBack(count: number) {
  steppingBack = true;
  window.history.go(-count);
}

export function syncAddress(url: string): void {
  if (steppingBack) {
    latest = url;
    return;
  }
  flush();
  latest = url;
  const from = placeOf(address());
  const to = placeOf(url);
  const { depth, overlay, from: origin } = entry();
  const sameTab = from.tab === to.tab;
  const cameFrom = sameTab ? origin : chosen ? undefined : from.tab;
  if (sameTab && from.detail === to.detail) {
    // Typing changes the address often, so wait for a pause.
    if (url !== address()) timer = window.setTimeout(flush, WRITE_DELAY_MS);
  } else if (overlay) {
    write('replace', { depth: sameTab && to.detail ? depth + 1 : 0, from: cameFrom }, url);
  } else if (sameTab && !to.detail) {
    if (depth) stepBack(depth);
    else write('replace', { depth: 0, from: cameFrom }, url);
  } else {
    write('replace', leaving(from.tab, lastY), address());
    write('push', { depth: sameTab ? depth + 1 : 0, from: cameFrom }, url);
  }
}

/** Scrolls once the page is long enough, unless the user scrolls first. */
function restoreScroll(y: number) {
  const until = Date.now() + 2000;
  let stopped = false;
  const stop = () => (stopped = true);
  window.addEventListener('wheel', stop, { once: true, passive: true });
  window.addEventListener('touchstart', stop, { once: true, passive: true });
  const attempt = () => {
    if (stopped) return;
    if (document.documentElement.scrollHeight >= y + window.innerHeight || Date.now() > until) window.scrollTo({ top: y });
    else window.setTimeout(attempt, 50);
  };
  window.setTimeout(attempt);
}

/** Starts listening to Back and Forward. `restore` shows what an address describes. */
export function listenToHistory(restore: (params: URLSearchParams) => void): () => void {
  window.history.scrollRestoration = 'manual';
  const { y } = entry();
  if (y) restoreScroll(y); // after a reload

  let scrollTimer: number | undefined;
  const onScroll = () => {
    lastY = window.scrollY;
    // Saved after a pause, for a reload.
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      if (steppingBack) return;
      flush();
      write('replace', leaving(placeOf(address()).tab, window.scrollY), address());
    }, WRITE_DELAY_MS);
  };
  const onPop = () => {
    if (steppingBack) {
      steppingBack = false;
      syncAddress(latest);
      notify();
      return;
    }
    window.clearTimeout(timer);
    timer = undefined;
    window.clearTimeout(scrollTimer);
    const { overlay = 0, y: savedY } = entry();
    const before = placeOf(latest);
    const now = placeOf(address());
    const closing = overlays.length > overlay;
    while (overlays.length > overlay) overlays.pop()!.close();
    if (closing && before.tab === now.tab && before.detail === now.detail) {
      write('replace', entry(), latest);
      return;
    }
    latest = address();
    restore(readAddress());
    notify();
    if (before.tab !== now.tab || savedY !== undefined) restoreScroll(savedY ?? 0);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // Before the click moves the page; scroll events can come too late.
  window.addEventListener('click', onScroll, true);
  window.addEventListener('popstate', onPop);
  return () => {
    window.clearTimeout(scrollTimer);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('click', onScroll, true);
    window.removeEventListener('popstate', onPop);
  };
}

/** Call before opening a page from the menu or the search: it gets no way back of its own. */
export function chooseFreely(): void {
  chosen = true;
  window.setTimeout(() => (chosen = false));
}

/** Cards the list of this page showed when it was left, on the way back to it. */
export function getShown(tab: PageTab): number | undefined {
  const { shown } = entry();
  return shown?.tab === tab ? shown.count : undefined;
}

export function noteShown(tab: PageTab, count: number): void {
  shownCounts.set(tab, count);
}

/** The page a link was followed from, and its name in the words of the button. */
export const OriginContext = createContext<{ label: string; page: string } | null>(null);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useOrigin = () => useSyncExternalStore(subscribe, () => entry().from) as PageTab | undefined;

/** Pages whose address names the window that is open. */
const WINDOW_PAGES = ['spawns', 'forms', 'legendary', 'raid', 'drops', 'items', 'places', 'biomes', 'berries', 'moves', 'abilities', 'held', 'ride', 'fossils', 'alphas', 'start'];

/** Whether the window on top is the one in the address of a page that a link opened. */
export const useWindowFromLink = () =>
  useSyncExternalStore(subscribe, () => {
    const { tab, detail } = placeOf(address());
    return Boolean(entry().from && detail && WINDOW_PAGES.includes(tab) && !entry().overlay);
  });

/** Back to where the link was, over everything opened since. */
export function goToOrigin(): void {
  const { depth, overlay = 0 } = entry();
  window.history.go(-(depth + 1 + overlay));
}

/** Render this inside a window that is not in the address, so Back closes it. */
export function BackToClose({ onClose }: { onClose: () => void }): null {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const own = { close: () => close.current() };
    overlays.push(own);
    if ((entry().overlay ?? 0) < overlays.length) {
      flush();
      write('push', { ...entry(), overlay: overlays.length }, address());
    }
    return () => {
      const at = overlays.indexOf(own);
      if (at >= 0) overlays.splice(at, 1);
      // Closed without Back: drop its entry, unless a new page has already taken it.
      window.setTimeout(() => {
        const extra = (entry().overlay ?? 0) - overlays.length;
        if (extra > 0 && !steppingBack) stepBack(extra);
      });
    };
  }, []);
  return null;
}
