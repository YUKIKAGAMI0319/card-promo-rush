const memoryFallback = new Map<string, string>();

export const kvStorage = {
  getItem(key: string): string | null {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        return globalThis.localStorage.getItem(key);
      }
      return memoryFallback.get(key) ?? null;
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.setItem(key, value);
        return;
      }
      memoryFallback.set(key, value);
    } catch {
      memoryFallback.set(key, value);
    }
  },
  removeItem(key: string): void {
    try {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.removeItem(key);
        return;
      }
      memoryFallback.delete(key);
    } catch {
      memoryFallback.delete(key);
    }
  },
};
