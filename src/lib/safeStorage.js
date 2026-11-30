const memoryBuckets = {
  local: new Map(),
  session: new Map(),
};

function resolveNativeStorage(kind) {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage || null : window.sessionStorage || null;
  } catch {
    return null;
  }
}

function isWritableStorage(kind) {
  const storage = resolveNativeStorage(kind);
  if (!storage || typeof storage.setItem !== "function") return false;
  const probeKey = "__f1genz_storage_probe__";
  try {
    storage.setItem(probeKey, "1");
    if (typeof storage.removeItem === "function") storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function makeSafeStorage(kind) {
  const memory = memoryBuckets[kind];
  return {
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      const storage = resolveNativeStorage(kind);
      if (storage) {
        try {
          return storage.getItem(key);
        } catch {
          // Blocked by Safari ITP / third-party storage partition; read from memory fallback.
        }
      }
      return null;
    },
    setItem(key, value) {
      const text = String(value);
      const storage = resolveNativeStorage(kind);
      if (storage) {
        try {
          storage.setItem(key, text);
          memory.delete(key);
          return;
        } catch {
          // Blocked or quota exceeded; fall back to in-memory map for the current session.
        }
      }
      memory.set(key, text);
    },
    removeItem(key) {
      const storage = resolveNativeStorage(kind);
      if (storage) {
        try {
          storage.removeItem(key);
        } catch {
          // Ignore blocked storage on cleanup.
        }
      }
      memory.delete(key);
    },
  };
}

export const safeLocalStorage = makeSafeStorage("local");
export const safeSessionStorage = makeSafeStorage("session");

/** Picks writable localStorage when available, else writable sessionStorage, else in-memory fallback. */
export function getPreferredSafeStorage() {
  if (isWritableStorage("local")) return safeLocalStorage;
  if (isWritableStorage("session")) return safeSessionStorage;
  return safeLocalStorage;
}

export function resetMemoryStorage() {
  memoryBuckets.local.clear();
  memoryBuckets.session.clear();
}
