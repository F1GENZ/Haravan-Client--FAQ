import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import httpClient, { resetLoginRedirectLock } from "../../config/AxiosConfig";
import { resetMemoryStorage } from "../../lib/safeStorage";
import { storeSession } from "../../lib/session";
import { compactFaqs, deleteFaq, fetchFaqs, registerCreatedFaq } from "../MetafieldsServices";

const originalAdapter = httpClient.defaults.adapter;

afterEach(() => {
  httpClient.defaults.adapter = originalAdapter;
  resetLoginRedirectLock();
  delete globalThis.window;
  resetMemoryStorage();
});

describe("MetafieldsServices", () => {
  it("normalizes empty objectid to '0' in fetchFaqs, deleteFaq and compactFaqs", async () => {
    const seen = [];
    httpClient.defaults.adapter = async (config) => {
      seen.push({ url: config.url, method: config.method, params: config.params, data: config.data });
      return { status: 200, statusText: "OK", headers: {}, config, data: { success: true, data: [] } };
    };

    await fetchFaqs({ type: "shop", objectid: "" });
    await deleteFaq({ type: "shop", objectid: "", metafieldid: 15, compact: false });
    await compactFaqs({ type: "shop", objectid: "" });

    expect(seen[0].params).toEqual({ type: "shop", objectid: "0" });
    expect(seen[1].params).toEqual({ type: "shop", objectid: "0", metafieldid: 15, compact: 0 });
    expect(JSON.parse(seen[2].data)).toEqual({ type: "shop", objectid: "0" });
  });

  it("keeps uncached target query undefined when registerCreatedFaq runs outside Metafields page", () => {
    const queryClient = new QueryClient();
    registerCreatedFaq(
      queryClient,
      { type: "products", objectid: "501", question: "Hỏi mới?", answer: "<p>Đáp</p>", categories: "", position: 1 },
      { id: 901, namespace: "store.faqs.data", key: "faq_q_1" }
    );
    expect(queryClient.getQueryData(["faqs", "products", "501"])).toBeUndefined();

    queryClient.setQueryData(["faqs", "collections", "77"], []);
    registerCreatedFaq(
      queryClient,
      { type: "collections", objectid: "77", question: "Hỏi đã cache?", answer: "<p>Đáp</p>", categories: "", position: 1 },
      { id: 902, namespace: "store.faqs.data", key: "faq_q_2" }
    );
    const cached = queryClient.getQueryData(["faqs", "collections", "77"]);
    expect(cached).toHaveLength(1);
    expect(cached[0]).toMatchObject({ id: 902, pending: true });
  });
});

describe("AxiosConfig interceptors", () => {
  it("coalesces 401 redirect once and sends Bearer token from storage outside iframe", async () => {
    const redirects = [];
    const storage = new Map();
    globalThis.window = {
      location: {
        pathname: "/products",
        search: "?id=501&orgid=200000971532",
        replace(url) {
          redirects.push(url);
        },
      },
      localStorage: {
        getItem: (k) => storage.get(k) ?? null,
        setItem: (k, v) => storage.set(k, v),
        removeItem: (k) => storage.delete(k),
      },
      sessionStorage: {
        getItem: (k) => storage.get(k) ?? null,
        setItem: (k, v) => storage.set(k, v),
        removeItem: (k) => storage.delete(k),
      },
    };
    globalThis.window.self = globalThis.window;
    globalThis.window.top = globalThis.window;
    storeSession({ session: "expired.jwt", orgid: "200000971532" });

    httpClient.defaults.adapter = async (config) => {
      expect(config.headers.Authorization).toBe("Bearer expired.jwt");
      const err = new Error("Unauthorized");
      err.config = config;
      err.response = { status: 401, data: { statusCode: 401, message: "Unauthorized" }, headers: {}, config };
      throw err;
    };

    await Promise.allSettled([httpClient.get("/api/questions"), httpClient.get("/api/ai/answer-stats")]);
    expect(redirects).toEqual(["/install/login?orgid=200000971532"]);
    expect(storage.has("faq_session")).toBe(false);
  });
});
