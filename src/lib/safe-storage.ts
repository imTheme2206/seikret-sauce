/**
 * `window.localStorage` that never throws. Storage can be blocked (reading the
 * property itself raises SecurityError) or full; what cannot be persisted is
 * held in memory, so it lasts for the visit, until another tab replaces it.
 */

/** Keys the browser failed to persist; `null` marks a failed removal. */
const unsaved = new Map<string, string | null>();

export const safeStorage = {
  getItem: (key: string): string | null => {
    if (unsaved.has(key)) return unsaved.get(key)!;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  setItem: (key: string, value: string): void => {
    try {
      window.localStorage.setItem(key, value);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, value);
    }
  },

  removeItem: (key: string): void => {
    try {
      window.localStorage.removeItem(key);
      unsaved.delete(key);
    } catch {
      unsaved.set(key, null);
    }
  },

  /** Whether this tab cannot read storage at all, so shares nothing with other tabs. */
  isBlocked: (): boolean => {
    try {
      window.localStorage.getItem("");
      return false;
    } catch {
      return true;
    }
  },

  /** Drops a value held in memory so the stored one is read; a failed removal stays. */
  release: (key: string): void => {
    if (unsaved.get(key) != null) unsaved.delete(key);
  },
};

// Fired for other tabs' writes only; a null key means storage was cleared.
globalThis.addEventListener?.("storage", (event) => {
  const { key } = event as StorageEvent;
  if (key === null) unsaved.clear();
  else unsaved.delete(key);
});
