import { afterEach, describe, expect, it } from 'vitest';
import { resetMemoryStorage } from '../safeStorage';
import {
  ORGID_KEY,
  SESSION_KEY,
  clearSessionToken,
  consumeReturnTo,
  getOrgid,
  getSessionToken,
  hasCredentials,
  hasSession,
  isSafeReturnPath,
  parseSessionFragment,
  saveReturnTo,
  storeSession,
} from '../session';

describe('parseSessionFragment', () => {
  it('reads the session and orgid from the hash fragment', () => {
    expect(parseSessionFragment('#session=abc.def&orgid=123456')).toEqual({
      session: 'abc.def',
      orgid: '123456',
    });
  });

  it('accepts a fragment without the leading #', () => {
    expect(parseSessionFragment('session=abc.def&orgid=1')).toEqual({
      session: 'abc.def',
      orgid: '1',
    });
  });

  it('ignores unrelated parameters and decodes values', () => {
    expect(parseSessionFragment('#foo=bar&session=a%2Eb%2Ec&orgid=9&x=1')).toEqual({
      session: 'a.b.c',
      orgid: '9',
    });
  });

  it('returns null when the session is missing or blank', () => {
    expect(parseSessionFragment('')).toBeNull();
    expect(parseSessionFragment('#')).toBeNull();
    expect(parseSessionFragment('#orgid=123')).toBeNull();
    expect(parseSessionFragment('#session=&orgid=123')).toBeNull();
    expect(parseSessionFragment('#session=null&orgid=123')).toBeNull();
    expect(parseSessionFragment('#session=undefined&orgid=123')).toBeNull();
  });

  it('keeps the session when the orgid is absent or blank', () => {
    expect(parseSessionFragment('#session=abc.def')).toEqual({
      session: 'abc.def',
      orgid: null,
    });
    expect(parseSessionFragment('#session=abc.def&orgid=')).toEqual({
      session: 'abc.def',
      orgid: null,
    });
  });

  it('returns null for a non-string input', () => {
    expect(parseSessionFragment(null)).toBeNull();
    expect(parseSessionFragment(undefined)).toBeNull();
  });
});

function installStorage() {
  const data = new Map();
  const make = () => ({
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  });
  globalThis.window = {
    localStorage: make(),
    sessionStorage: make(),
  };
  return data;
}

function installOnlySessionStorage() {
  const data = new Map();
  globalThis.window = {
    localStorage: null,
    sessionStorage: {
      getItem: (key) => (data.has(key) ? data.get(key) : null),
      setItem: (key, value) => data.set(key, String(value)),
      removeItem: (key) => data.delete(key),
    },
  };
  return data;
}

afterEach(() => {
  delete globalThis.window;
  resetMemoryStorage();
});

describe('session storage', () => {
  it('stores both the token and the org id', () => {
    const data = installStorage();
    storeSession({ session: 'abc.def', orgid: '123' });
    expect(data.get(SESSION_KEY)).toBe('abc.def');
    expect(data.get(ORGID_KEY)).toBe('123');
    expect(getOrgid()).toBe('123');
  });

  it('clears only the token so the login redirect still targets the shop', () => {
    const data = installStorage();
    storeSession({ session: 'abc.def', orgid: '123' });
    clearSessionToken();
    expect(data.has(SESSION_KEY)).toBe(false);
    expect(data.get(ORGID_KEY)).toBe('123');
    expect(getOrgid()).toBe('123');
  });

  it('persists across tabs through localStorage, falling back to sessionStorage', () => {
    installStorage();
    storeSession({ session: 'abc.def', orgid: '123' });
    expect(globalThis.window.localStorage.getItem(SESSION_KEY)).toBe('abc.def');

    const legacy = installOnlySessionStorage();
    storeSession({ session: 'xyz', orgid: '9' });
    expect(legacy.get(SESSION_KEY)).toBe('xyz');
  });

  it('validates internal return paths and consumes them once', () => {
    const legacy = installOnlySessionStorage();
    expect(isSafeReturnPath('/questions')).toBe(true);
    expect(isSafeReturnPath('/products?id=123')).toBe(true);
    expect(isSafeReturnPath('//evil.example')).toBe(false);
    expect(isSafeReturnPath('/\\evil.example')).toBe(false);
    expect(isSafeReturnPath('/\t/evil.example')).toBe(false);
    expect(isSafeReturnPath('/\n/evil.example')).toBe(false);
    expect(isSafeReturnPath('https://evil.example')).toBe(false);
    expect(isSafeReturnPath('/install')).toBe(false);
    expect(isSafeReturnPath('/install/login')).toBe(false);

    saveReturnTo('//evil.example');
    expect(consumeReturnTo()).toBeNull();

    // Even if sessionStorage is tampered directly, consumeReturnTo filters and wipes it.
    legacy.set('faq_return_to', '/\t/evil.example');
    expect(consumeReturnTo()).toBeNull();
    expect(legacy.has('faq_return_to')).toBe(false);

    saveReturnTo('/questions?tab=pending');
    expect(consumeReturnTo()).toBe('/questions?tab=pending');
    expect(consumeReturnTo()).toBeNull();
  });

  it('tracks session presence, clears orgid when omitted, and detects embedded credentials safely', () => {
    installStorage();
    expect(hasSession()).toBe(false);
    expect(getSessionToken()).toBeNull();
    expect(hasCredentials()).toBe(false);

    storeSession({ session: 'tok.1', orgid: '99' });
    expect(hasSession()).toBe(true);
    expect(getSessionToken()).toBe('tok.1');
    expect(hasCredentials()).toBe(true);

    storeSession({ session: 'tok.2', orgid: '' });
    expect(getOrgid()).toBeNull();
    clearSessionToken();
    expect(hasSession()).toBe(false);

    // Embedded iframe without local token still reports valid credentials (cross-origin top throws SecurityError).
    Object.defineProperty(globalThis.window, 'self', { value: {} });
    Object.defineProperty(globalThis.window, 'top', {
      get() {
        throw new Error('SecurityError');
      },
    });
    expect(hasCredentials()).toBe(true);
  });
});
