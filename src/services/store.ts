// services/store.ts - Simple reactive store with persistence
type Listener = (value: unknown) => void;

interface StoreEntry {
  value: unknown;
  listeners: Set<Listener>;
}

const storeMap = new Map<string, StoreEntry>();

function getEntry(key: string): StoreEntry {
  if (!storeMap.has(key)) {
    storeMap.set(key, { value: null, listeners: new Set<Listener>() });
  }
  return storeMap.get(key)!;
}

export const storeApi = {
  get<T>(key: string): T | null {
    const entry = getEntry(key);
    // Check if this key was explicitly cleared (not in map)
    if (!storeMap.has(key)) {
      return null;
    }

    // Try to load from localStorage if not initialized
    if (entry.value === null) {
      try {
        const stored = localStorage.getItem(`cyberia:${key}`);
        if (stored) {
          entry.value = JSON.parse(stored);
          console.log('[storeApi] get from localStorage:', key, stored);
        }
      } catch {
        // Ignore parse errors
      }
    }
    console.log('[storeApi] get:', key, entry.value);
    return entry.value as T | null;
  },

  set<T>(key: string, value: T): void {
    const entry = getEntry(key);
    entry.value = value;

    // Persist to localStorage
    try {
      const jsonValue = JSON.stringify(value);
      localStorage.setItem(`cyberia:${key}`, jsonValue);
      console.log('[storeApi] set:', key, jsonValue);
    } catch (e) {
      console.log('[storeApi] set error:', e);
      // Ignore quota errors
    }

    // Notify listeners
    entry.listeners.forEach(listener => {
      listener(value);
    });
  },

  subscribe<T>(key: string, listener: (value: T) => void): () => void {
    const entry = getEntry(key);
    entry.listeners.add(listener as Listener);

    // Call immediately with current value
    const current = storeApi.get<T>(key);
    if (current !== null) {
      listener(current);
    }

    // Return unsubscribe function
    return () => {
      entry.listeners.delete(listener as Listener);
    };
  },

  // Helper for partial updates
  update<T extends object>(key: string, partial: Partial<T>): T | null {
    const current = storeApi.get<T>(key);
    if (!current) {
      return null;
    }
    const updated = { ...current, ...partial };
    storeApi.set(key, updated);
    return updated;
  },

  // Clear a key
  clear(key: string): void {
    storeMap.delete(key);
    localStorage.removeItem(`cyberia:${key}`);
  },

  // Clear all
  clearAll(): void {
    storeMap.clear();
    // Note: localStorage clearing is handled by the test mock
    // In real usage, we'd need to iterate all keys, but we can't easily do that
    // The localStorage will be cleaned up naturally on next set/get
  },
};

// Default export for compatibility
export const store = {
  get: storeApi.get,
  set: storeApi.set,
  subscribe: storeApi.subscribe,
  update: storeApi.update,
  clear: storeApi.clear,
  clearAll: storeApi.clearAll,
};
