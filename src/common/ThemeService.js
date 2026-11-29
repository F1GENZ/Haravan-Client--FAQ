import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { message } from "antd";
import httpClient from "../config/AxiosConfig";
import { hasCredentials } from "../lib/session";
import { toResult, toResultError } from "./apiResult";

const SNIPPET_QUERY_KEY = ["theme-snippet"];
const TEMPLATES_QUERY_KEY = ["theme-templates"];

function invalidateThemeWriteQueries(queryClient) {
  queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
  queryClient.invalidateQueries({ queryKey: SNIPPET_QUERY_KEY });
}

function useThemeWriteErrorHandler(fallback) {
  const queryClient = useQueryClient();
  return (error) => {
    // A write can fail after some templates were already modified; refetch the real state.
    invalidateThemeWriteQueries(queryClient);
    const result = toResultError(error);
    if (result.status === 402) {
      queryClient.invalidateQueries({ queryKey: ["trial"] });
    }
    message.error(result.errorMessage || fallback);
  };
}

export function useSnippetStatus(themeId) {
  return useQuery({
    queryKey: [...SNIPPET_QUERY_KEY, themeId ?? null],
    queryFn: async () => {
      const response = await httpClient.get("/api/theme/snippet" + (themeId ? `?theme_id=${themeId}` : ""));
      return toResult(response).data;
    },
    enabled: hasCredentials(),
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useInstallSnippet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ themeId } = {}) => {
      const response = await httpClient.post("/api/theme/snippet", themeId ? { theme_id: themeId } : {});
      return toResult(response).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SNIPPET_QUERY_KEY });
      message.success("Đã cài snippet vào theme đang xuất bản.");
    },
    onError: (error) => {
      const result = toResultError(error);
      if (result.status === 402) {
        queryClient.invalidateQueries({ queryKey: ["trial"] });
      }
      message.error(result.errorMessage || "Không cài được snippet vào theme.");
    },
  });
}

export function useThemeTemplates(themeId) {
  return useQuery({
    queryKey: [...TEMPLATES_QUERY_KEY, themeId ?? null],
    queryFn: async () => {
      const response = await httpClient.get("/api/theme/templates" + (themeId ? `?theme_id=${themeId}` : ""));
      return toResult(response).data;
    },
    enabled: hasCredentials(),
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useInsertTemplates() {
  const queryClient = useQueryClient();
  const handleError = useThemeWriteErrorHandler("Không chèn được FAQ vào template.");
  return useMutation({
    mutationFn: async ({ keys, title, themeId }) => {
      const response = await httpClient.post("/api/theme/templates/insert", {
        keys,
        ...(title ? { title } : {}),
        ...(themeId ? { theme_id: themeId } : {}),
      });
      return toResult(response).data;
    },
    onSuccess: () => invalidateThemeWriteQueries(queryClient),
    onError: handleError,
  });
}

export function useRemoveTemplates() {
  const queryClient = useQueryClient();
  const handleError = useThemeWriteErrorHandler("Không gỡ được FAQ khỏi template.");
  return useMutation({
    mutationFn: async ({ keys, themeId }) => {
      const response = await httpClient.post("/api/theme/templates/remove", { keys, ...(themeId ? { theme_id: themeId } : {}) });
      return toResult(response).data;
    },
    onSuccess: () => invalidateThemeWriteQueries(queryClient),
    onError: handleError,
  });
}

export function useRestoreTemplate() {
  const queryClient = useQueryClient();
  const handleError = useThemeWriteErrorHandler("Không khôi phục được template.");
  return useMutation({
    mutationFn: async ({ key, themeId }) => {
      const response = await httpClient.post("/api/theme/templates/restore", { key, ...(themeId ? { theme_id: themeId } : {}) });
      return toResult(response).data;
    },
    onSuccess: () => invalidateThemeWriteQueries(queryClient),
    onError: handleError,
  });
}

export function useThemeList() {
  return useQuery({
    queryKey: ["theme-list"],
    queryFn: async () => {
      const response = await httpClient.get("/api/theme/list");
      return toResult(response).data;
    },
    enabled: hasCredentials(),
    retry: false,
    refetchOnWindowFocus: false,
  });
}
