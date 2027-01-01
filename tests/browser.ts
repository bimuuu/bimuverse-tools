import { vi } from 'vitest';

/** What the site uses of a browser, so that the tests need none. Tabs of one browser share what is saved. */
export class Browser {
  readonly saved = new Map<string, string>();
  /** Like private windows that keep nothing, or a full disk. */
  blocked = false;
  private tabs: Tab[] = [];

  private storageOf(tab: Tab) {
    const tell = (key: string | null) => this.tabs.filter((t) => t !== tab).forEach((t) => t.run(() => t.fire('storage', { key })));
    const check = () => {
      if (this.blocked) throw new Error('storage is blocked');
    };
    return {
      getItem: (key: string) => (check(), this.saved.get(key) ?? null),
      setItem: (key: string, value: string) => {
        check();
        if (this.saved.get(key) === value) return;
        this.saved.set(key, value);
        tell(key);
      },
    };
  }

  open(address = ''): Tab {
    const tab = new Tab(address, (t) => this.storageOf(t));
    this.tabs.push(tab);
    return tab;
  }
}

export const BASE = import.meta.env.BASE_URL;
const SITE = `https://example.test${BASE}`;

export class Tab {
  private listeners = new Map<string, Set<(e: unknown) => void>>();
  private readonly storage: unknown;
  private url: URL;

  constructor(address: string, storageOf: (tab: Tab) => unknown) {
    this.url = new URL(address, SITE);
    this.storage = storageOf(this);
  }

  get address() {
    return this.url.pathname + this.url.search + this.url.hash;
  }

  fire(type: string, event: unknown) {
    this.listeners.get(type)?.forEach((listener) => listener(event));
  }

  /** Runs something as this tab. */
  run<T>(work: () => T): T {
    const before = [globalThis.window, globalThis.localStorage];
    const use = (window: unknown, localStorage: unknown) => Object.assign(globalThis, { window, localStorage });
    use(
      {
        location: this.url,
        history: { state: null, replaceState: (_: unknown, __: string, to: string) => (this.url = new URL(to, this.url)) },
        addEventListener: (type: string, listener: (e: unknown) => void) => this.listeners.set(type, (this.listeners.get(type) ?? new Set()).add(listener)),
        removeEventListener: (type: string, listener: (e: unknown) => void) => this.listeners.get(type)?.delete(listener),
      },
      this.storage,
    );
    const leave = () => use(before[0], before[1]);
    try {
      const result = work();
      if (result instanceof Promise) return result.finally(leave) as T;
      leave();
      return result;
    } catch (error) {
      leave();
      throw error;
    }
  }

  /** The site's own code, loaded anew as each tab does. */
  async load<T>(file: () => Promise<T>): Promise<T> {
    vi.resetModules();
    return file();
  }
}
