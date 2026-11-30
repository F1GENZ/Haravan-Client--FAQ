import { afterEach, describe, expect, it } from 'vitest';
import {
  getPreferredSafeStorage,
  resetMemoryStorage,
  safeLocalStorage,
  safeSessionStorage,
} from '../safeStorage';

afterEach(() => {
  delete globalThis.window;
  resetMemoryStorage();
});

describe('safeStorage', () => {
  it('falls back to in-memory storage when window is undefined', () => {
    expect(safeLocalStorage.getItem('missing')).toBeNull();
    safeLocalStorage.setItem('k1', 42);
    expect(safeLocalStorage.getItem('k1')).toBe('42');
    safeLocalStorage.removeItem('k1');
    expect(safeLocalStorage.getItem('k1')).toBeNull();

    safeSessionStorage.setItem('s1', 'ok');
    expect(safeSessionStorage.getItem('s1')).toBe('ok');
    expect(getPreferredSafeStorage()).toBe(safeLocalStorage);
  });

  it('survives SecurityError when accessing native window.localStorage getter', () => {
    const win = {};
    Object.defineProperty(win, 'localStorage', {
      get() {
        throw new Error('SecurityError');
      },
    });
    Object.defineProperty(win, 'sessionStorage', {
      get() {
        throw new Error('SecurityError');
      },
    });
    globalThis.window = win;

    safeSessionStorage.setItem('token', 'abc');
    expect(safeSessionStorage.getItem('token')).toBe('abc');
    expect(() => getPreferredSafeStorage()).not.toThrow();
  });

  it('prevents split-brain reads when setItem throws QuotaExceededError while getItem returns null', () => {
    globalThis.window = {
      localStorage: {
        getItem() {
          return null;
        },
        setItem() {
          throw new Error('QuotaExceededError');
        },
        removeItem() {},
      },
    };

    expect(() => safeLocalStorage.setItem('key', 'val')).not.toThrow();
    expect(safeLocalStorage.getItem('key')).toBe('val');
    safeLocalStorage.removeItem('key');
    expect(safeLocalStorage.getItem('key')).toBeNull();
  });

  it('evicts the memory shadow entry once native setItem recovers', () => {
    let quotaBlocked = true;
    const disk = new Map();
    globalThis.window = {
      localStorage: {
        getItem: (k) => disk.get(k) ?? null,
        setItem: (k, v) => {
          if (quotaBlocked) throw new Error('QuotaExceededError');
          disk.set(k, v);
        },
        removeItem: (k) => disk.delete(k),
      },
    };
    safeLocalStorage.setItem('k', 'mem');
    expect(safeLocalStorage.getItem('k')).toBe('mem');
    quotaBlocked = false;
    safeLocalStorage.setItem('k', 'native');
    expect(safeLocalStorage.getItem('k')).toBe('native');
    expect(disk.get('k')).toBe('native');
  });

  it('probes storage writability and picks sessionStorage when localStorage rejects writes', () => {
    const sessionData = new Map();
    globalThis.window = {
      localStorage: {
        getItem: () => null,
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
        removeItem: () => {},
      },
      sessionStorage: {
        getItem: (k) => sessionData.get(k) ?? null,
        setItem: (k, v) => sessionData.set(k, v),
        removeItem: (k) => sessionData.delete(k),
      },
    };

    expect(getPreferredSafeStorage()).toBe(safeSessionStorage);
  });
});
