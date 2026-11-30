import { getPreferredSafeStorage, safeSessionStorage } from "./safeStorage";

export const SESSION_KEY = "faq_session";
export const ORGID_KEY = "orgid";
const RETURN_TO_KEY = "faq_return_to";

function isStoredValue(value) {
  return (
    typeof value === "string" &&
    value !== "null" &&
    value !== "undefined" &&
    value.trim() !== ""
  );
}

/** Validates an internal app path before persisting/navigating after OAuth to block open redirects. */
export function isSafeReturnPath(path) {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
    return false;
  }
  for (let i = 0; i < path.length; i += 1) {
    const code = path.charCodeAt(i);
    if (code <= 0x20 || code === 0x7f) return false;
  }
  return !/^\/install(?:$|\/|\?|#)/.test(path);
}

export function saveReturnTo(path) {
  if (!isSafeReturnPath(path)) return;
  safeSessionStorage.setItem(RETURN_TO_KEY, path);
}

export function consumeReturnTo() {
  const saved = safeSessionStorage.getItem(RETURN_TO_KEY);
  safeSessionStorage.removeItem(RETURN_TO_KEY);
  return isSafeReturnPath(saved) ? saved : null;
}

export function parseSessionFragment(hash) {
  if (typeof hash !== "string") return null;
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;

  const params = new URLSearchParams(raw);
  const session = params.get("session");
  if (!isStoredValue(session)) return null;

  const orgid = params.get("orgid");
  return {
    session: session.trim(),
    orgid: isStoredValue(orgid) ? orgid.trim() : null,
  };
}

export function getSessionToken() {
  const token = getPreferredSafeStorage().getItem(SESSION_KEY);
  return isStoredValue(token) ? token : null;
}

export function getOrgid() {
  const orgid = getPreferredSafeStorage().getItem(ORGID_KEY);
  return isStoredValue(orgid) ? orgid : null;
}

export function hasSession() {
  return Boolean(getSessionToken());
}

export function storeSession({ session, orgid }) {
  const storage = getPreferredSafeStorage();
  storage.setItem(SESSION_KEY, session);
  if (isStoredValue(orgid)) {
    storage.setItem(ORGID_KEY, orgid);
  } else {
    storage.removeItem(ORGID_KEY);
  }
}

/**
 * Inside the Haravan admin iframe the credential is the App Bridge session token the SDK mints
 * per request from the merchant's live admin session — there is no faq_session at all (the
 * iframe's storage is partitioned), so a gate on hasSession() alone would lock embedded
 * merchants out of their own installed app.
 */
export function hasCredentials() {
  if (hasSession()) return true;
  try {
    return typeof window !== "undefined" && window.self !== window.top;
  } catch {
    return true;
  }
}

export function clearSessionToken() {
  getPreferredSafeStorage().removeItem(SESSION_KEY);
}
