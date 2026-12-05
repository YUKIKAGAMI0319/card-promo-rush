import 'expo-sqlite/localStorage/install';

export const kvStorage = {
  getItem(key: string): string | null {
    try {
      return globalThis.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    try {
      globalThis.localStorage.setItem(key, value);
    } catch {
      // Ignore storage write errors
    }
  },
  removeItem(key: string): void {
    try {
      globalThis.localStorage.removeItem(key);
    } catch {
      // Ignore storage remove errors
    }
  },
};
