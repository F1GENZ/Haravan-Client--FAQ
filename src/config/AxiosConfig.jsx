import axios from "axios";
import { clearSessionToken, getOrgid, getSessionToken, saveReturnTo } from "../lib/session";
import {
  fetchHaravanSessionToken,
  getOrgidFromUrl,
  getShopFromUrl,
  invalidateCachedSessionToken,
  isEmbedded,
} from "../lib/haravanApp";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_APP_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Pages that must stay reachable without a session; a 401 there must not bounce us in a loop.
const PUBLIC_ROUTES = ["/install/login", "/install/grandservice"];
const PUBLIC_API_PREFIXES = ["/api/oauth/install/login"];

function isPublicApiRequest(url) {
  if (typeof url !== "string") return false;
  return PUBLIC_API_PREFIXES.some((prefix) => url.startsWith(prefix) || url.includes(prefix));
}

function buildLoginRedirectUrl() {
  const params = new URLSearchParams();
  if (isEmbedded()) params.set("force", "oauth");
  const currentParams = new URLSearchParams(window.location.search);
  const shop = currentParams.get("shop") || getShopFromUrl();
  const orgid = currentParams.get("orgid") || getOrgid() || getOrgidFromUrl();
  if (shop) params.set("shop", shop);
  if (orgid) params.set("orgid", orgid);
  const query = params.toString();
  return query ? `/install/login?${query}` : "/install/login";
}

// Inside the Haravan admin iframe the App SDK session token is the credential: it is minted
// straight from the merchant's admin session, so the app opens without any OAuth round trip.
// Outside the iframe the OAuth faq_session token stays the only credential.
httpClient.interceptors.request.use(
  async (config) => {
    if (isEmbedded() && !isPublicApiRequest(config.url)) {
      try {
        const bridgeToken = await fetchHaravanSessionToken();
        if (bridgeToken) {
          config.headers.Authorization = `Bearer ${bridgeToken}`;
          return config;
        }
      } catch {
        // Token acquisition failed; fall through to whatever credential is stored.
      }
    }
    const token = getSessionToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

let isRedirectingToLogin = false;

export function resetLoginRedirectLock() {
  isRedirectingToLogin = false;
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401) {
      const config = error.config;
      // In embedded mode a 401 can come from a stale bridge token: clear only matching cached tokens
      // while keeping in-flight coalescing so concurrent 401s share one fresh bridge token request.
      if (isEmbedded() && config && !config._bridgeRetryDone && !isPublicApiRequest(config.url)) {
        config._bridgeRetryDone = true;
        invalidateCachedSessionToken(config.headers?.Authorization);
        try {
          const freshToken = await fetchHaravanSessionToken();
          if (freshToken) {
            config.headers.Authorization = `Bearer ${freshToken}`;
            return httpClient.request(config);
          }
        } catch {
          // No fresh token either; the install is genuinely missing or revoked.
        }
      }
      // The token is the credential; the org id stays so the login redirect can target the same shop.
      clearSessionToken();
      const path = window.location.pathname;
      if (!PUBLIC_ROUTES.some((route) => path.startsWith(route)) && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        saveReturnTo(`${window.location.pathname}${window.location.search}`);
        // Embedded shops that have never installed the app get a 401 no matter how fresh the
        // bridge token is; force=oauth tells the login page not to bounce straight back here.
        window.location.replace(buildLoginRedirectUrl());
      }
    }
    return Promise.reject(error);
  }
);

export default httpClient;
