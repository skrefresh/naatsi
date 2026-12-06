type Entry<T> = { value: T; expires: number };

/** Small in-process LRU. Oldest entries fall off; expired entries miss. */
export function createMemoryCache<T>(options: { max: number; ttlMs: number }) {
  const store = new Map<string, Entry<T>>();

  function dropExpired(key: string, now: number) {
    const entry = store.get(key);
    if (!entry) return undefined;
    if (entry.expires <= now) {
      store.delete(key);
      return undefined;
    }
    return entry;
  }

  return {
    get(key: string, now = Date.now()) {
      const entry = dropExpired(key, now);
      if (!entry) return undefined;
      store.delete(key);
      store.set(key, entry);
      return entry.value;
    },
    set(key: string, value: T, now = Date.now()) {
      store.delete(key);
      store.set(key, { value, expires: now + options.ttlMs });
      while (store.size > options.max) {
        const oldest = store.keys().next().value;
        if (oldest === undefined) break;
        store.delete(oldest);
      }
    },
    size() {
      return store.size;
    },
    clear() {
      store.clear();
    },
  };
}
