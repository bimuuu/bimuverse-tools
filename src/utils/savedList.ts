import { useSyncExternalStore } from 'react';

/** A list kept in this browser and shared by every part of the page, also with other open tabs. */
export function createSavedList<T>(key: string, isValid: (x: unknown) => x is T, size: number) {
  let list: readonly T[] | null = null;
  const listeners = new Set<() => void>();
  const read = (): readonly T[] => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      return Array.isArray(saved) ? saved.filter(isValid).slice(0, size) : [];
    } catch {
      return []; // unreadable: start over
    }
  };
  const get = () => (list ??= read());
  const set = (next: readonly T[]): void => {
    list = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // storage is unavailable: the list lasts for this visit
    }
    listeners.forEach((tell) => tell());
  };
  const subscribe = (tell: () => void) => {
    // Another tab changed it.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key && e.key !== null) return;
      list = null;
      tell();
    };
    listeners.add(tell);
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(tell);
      window.removeEventListener('storage', onStorage);
    };
  };
  return { get, set, use: () => useSyncExternalStore(subscribe, get) };
}
